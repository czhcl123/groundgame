#!/usr/bin/env node
// Fetch Wikipedia evidence for the GroundGame fact-check queue.
//
// What it does:
//   1. Selects questions that have no verified source (or --all / --ids).
//   2. Turns each question into a small set of Wikipedia search queries:
//        - the declared source (search term or article title)
//        - quoted phrases and proper nouns from the prompt/story
//        - "<answer> <sport>" and the prompt as fallbacks
//   3. Resolves those queries with the MediaWiki search API.
//   4. Downloads the current wikitext + revision id for every hit.
//   5. Caches everything under scripts/evidence/cache/.
//
// The cache is the point: re-checks only need the revid comparison, and the
// evidence cards can be regenerated without touching the network.
//
// Usage:
//   node scripts/fetch-evidence.cjs                 # 50 unverified questions
//   node scripts/fetch-evidence.cjs --dry-run       # print the query plan only
//   node scripts/fetch-evidence.cjs --all           # every question
//   node scripts/fetch-evidence.cjs --ids=a,b,c     # selected questions
//   node scripts/fetch-evidence.cjs --limit=10      # first N targets
//   node scripts/fetch-evidence.cjs --refresh       # ignore cached searches/articles
//   node scripts/fetch-evidence.cjs --offline       # use cache only, no network
//   node scripts/fetch-evidence.cjs --diagnose      # test one API call
//
// Env:
//   WIKI_API   override the API endpoint (default en.wikipedia.org/w/api.php)
//   WIKI_UA    override the User-Agent (Wikipedia asks for a real contact)
//   WIKI_PROXY HTTP(S)/SOCKS proxy, e.g. http://127.0.0.1:7890
//              (when set, requests go through curl instead of Node fetch)
//
// No dependencies. Node 18+.

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "src", "data", "questions.json");

const API = process.env.WIKI_API || "https://en.wikipedia.org/w/api.php";
const UA =
  process.env.WIKI_UA ||
  "GroundGameFactCheck/1.0 (https://groundquiz.com; fact-check script)";

const BATCH = 20; // MediaWiki allows 50 titles; 20 keeps responses small
const DELAY_MS = 250;
const MAX_QUERIES = 6;
const MAX_TITLES = 10;
const SEARCH_LIMIT = 2;

const args = parseArgs(process.argv.slice(2));

// Filled in by main(); the API helpers below read these directly.
let articles = {};
let aliases = {};
let searches = {};

const OUT_DIR = path.resolve(args.outDir);
const CACHE_DIR = path.join(OUT_DIR, "cache");
const ARTICLES_FILE = path.join(CACHE_DIR, "articles.json");
const SEARCHES_FILE = path.join(CACHE_DIR, "searches.json");
const INDEX_FILE = path.join(OUT_DIR, "index.json");
const PLAN_MD = path.join(OUT_DIR, "query-plan.md");
const PLAN_JSON = path.join(OUT_DIR, "query-plan.json");

async function main() {
  const raw = loadJson(DATA, null);
  if (!raw || !Array.isArray(raw.questions)) {
    throw new Error(`cannot read questions from ${DATA}`);
  }

  const targets = selectTargets(raw.questions);
  if (!targets.length) {
    console.log("nothing to do: no matching questions");
    return;
  }

  const cache = loadArticles();
  articles = cache.articles;
  aliases = cache.aliases;
  searches = loadJson(SEARCHES_FILE, {});

  if (args.diagnose) {
    await diagnose();
    return;
  }

  console.log("GroundGame evidence fetch");
  console.log(`targets: ${targets.length}${args.dryRun ? " (dry-run)" : ""}`);

  // ---- 1. Plan queries -------------------------------------------------
  const plans = targets.map((q) => ({ q, ...planQueries(q) }));
  const allQueries = [...new Set(plans.flatMap((p) => p.queries))];
  const directTitles = [...new Set(plans.flatMap((p) => p.directTitles))];
  console.log(`queries: ${allQueries.length} (${plans.reduce((n, p) => n + p.queries.length, 0)} per-question slots)`);
  console.log(`direct article titles: ${directTitles.length}`);

  if (args.dryRun) {
    writePlan(plans);
    console.log(`\nwrote ${rel(PLAN_MD)}`);
    console.log(`wrote ${rel(PLAN_JSON)}`);
    return;
  }

  // ---- 2. Resolve searches --------------------------------------------
  const hitsByTarget = new Map();
  let searchCount = 0;
  let searchFailures = 0;
  let consecutiveFailures = 0;
  for (const [i, plan] of plans.entries()) {
    const titles = new Set(plan.directTitles);
    for (const query of plan.queries) {
      searchCount++;
      try {
        const hits = await searchTitles(query, SEARCH_LIMIT);
        for (const t of hits) titles.add(t);
        consecutiveFailures = 0;
      } catch (err) {
        searchFailures++;
        consecutiveFailures++;
        console.warn(`  ! search failed for ${plan.q.id}: ${query} — ${err.message}`);
        if (consecutiveFailures >= 3) {
          throw new Error(
            `3 consecutive Wikipedia searches failed (last: ${err.message}). ` +
              `Run "node scripts/fetch-evidence.cjs --diagnose", then set WIKI_PROXY ` +
              `(e.g. http://127.0.0.1:7890) and retry.`
          );
        }
      }
    }
    hitsByTarget.set(plan.q.id, [...titles].slice(0, MAX_TITLES));
    if ((i + 1) % 10 === 0 || i + 1 === plans.length) {
      console.log(`  searched ${i + 1}/${plans.length}`);
    }
  }

  if (searchCount > 0 && searchFailures === searchCount) {
    throw new Error(
      `all ${searchCount} Wikipedia searches failed — the API is unreachable. ` +
        `Run "node scripts/fetch-evidence.cjs --diagnose", then set WIKI_PROXY ` +
        `(e.g. http://127.0.0.1:7890) and retry.`
    );
  }
  if (searchFailures) console.warn(`search failures: ${searchFailures}/${searchCount}`);

  // ---- 3. Fetch article text ------------------------------------------
  const allTitles = [...new Set([...hitsByTarget.values()].flat())];
  console.log(`unique titles: ${allTitles.length}`);
  let fetchResult = { fetched: 0, missing: [] };
  if (!args.offline) {
    fetchResult = await fetchArticles(allTitles);
    console.log(`fetched: ${fetchResult.fetched}, missing: ${fetchResult.missing.length}`);
    if (allTitles.length > 0 && Object.keys(articles).length === 0) {
      throw new Error(
        `searches returned ${allTitles.length} titles but no article text was fetched — ` +
          `run "node scripts/fetch-evidence.cjs --diagnose" and check WIKI_PROXY/WIKI_API`
      );
    }
  } else {
    console.log("offline: using cache only");
  }

  // ---- 4. Write index --------------------------------------------------
  const missingSet = new Set(fetchResult.missing);
  const index = {
    generatedAt: new Date().toISOString(),
    api: API,
    mode: args.offline ? "offline" : "fetch",
    targets: plans.map((plan) => {
      const titles = hitsByTarget.get(plan.q.id) || [];
      const resolved = titles.map((t) => resolveTitle(t, aliases)).filter((t) => articles[t]);
      return {
        id: plan.q.id,
        answer: plan.q.answer,
        sport: plan.q.sport,
        scope: plan.q.scope,
        queries: plan.queries,
        directTitles: plan.directTitles,
        external: plan.external,
        titles: [...new Set(resolved)],
        missing: titles.filter((t) => missingSet.has(t) || (!articles[t] && !articles[resolveTitle(t, aliases)])),
        fetchedAt: new Date().toISOString(),
      };
    }),
  };

  saveJson(ARTICLES_FILE, { articles, aliases });
  saveJson(SEARCHES_FILE, searches);
  saveJson(INDEX_FILE, index);

  const withEvidence = index.targets.filter((t) => t.titles.length > 0).length;
  console.log(`\nquestions with evidence: ${withEvidence}/${index.targets.length}`);
  console.log(`articles cached: ${Object.keys(articles).length}`);
  console.log(`cache size: ${(fs.statSync(ARTICLES_FILE).size / 1024 / 1024).toFixed(1)} MB`);
  console.log(`wrote ${rel(INDEX_FILE)}`);
  console.log(`\nnext: node scripts/build-evidence-cards.cjs`);
}

// ---------------------------------------------------------------------------
// Selection / planning
// ---------------------------------------------------------------------------

function selectTargets(questions) {
  let out = questions;
  if (args.ids) {
    out = out.filter((q) => args.ids.has(q.id));
  } else if (!args.all) {
    out = out.filter((q) => !(q.sources || []).some((s) => s.status === "verified"));
  }
  if (args.limit > 0) out = out.slice(0, args.limit);
  return out;
}

function planQueries(q) {
  const sources = (q.sources || []).map((s) => parseSource(s.url));
  const queries = [];
  const directTitles = [];
  const external = [];

  const addQuery = (value) => {
    const v = cleanPhrase(String(value || "").replace(/[“”]/g, '"').replace(/[‘’]/g, "'"));
    if (v && v.length >= 3 && !queries.includes(v)) queries.push(v);
  };

  for (const src of sources) {
    if (src.kind === "search") addQuery(src.query);
    else if (src.kind === "article") {
      if (!directTitles.includes(src.title)) directTitles.push(src.title);
    } else {
      external.push(src.url);
    }
  }

  const text = `${q.prompt || ""} ${q.story || ""}`;
  for (const p of quotedPhrases(text)) addQuery(p);
  for (const p of rankPhrases(properNouns(text), q).slice(0, 3)) addQuery(p);

  const head = String(q.answer || "").split(",")[0].trim();
  if (head) addQuery(`${head} ${q.sport || ""}`.trim());

  const fallback = String(q.prompt || "")
    .replace(/[“”"']/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(/\s+/)
    .slice(0, 14)
    .join(" ");
  if (fallback) addQuery(fallback);

  return { queries: queries.slice(0, MAX_QUERIES), directTitles, external };
}

function parseSource(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return { kind: "external", url };
  }
  if (!/(^|\.)wikipedia\.org$/.test(u.hostname)) return { kind: "external", url };

  if (u.pathname === "/w/index.php") {
    const q = u.searchParams.get("search");
    if (q) return { kind: "search", query: q, url };
  }
  if (u.pathname.startsWith("/wiki/")) {
    const title = decodeURIComponent(u.pathname.slice(6))
      .replace(/#.*$/, "")
      .replace(/_/g, " ")
      .trim();
    if (title && !/^(Special|File|Category|Help|Portal|Talk|Template):/i.test(title)) {
      return { kind: "article", title, url };
    }
  }
  return { kind: "external", url };
}

// ---------------------------------------------------------------------------
// Query phrase extraction (no NLP dependency)
// ---------------------------------------------------------------------------

const TOKEN_RE = /[A-Za-zÀ-ÖØ-öø-ÿ0-9][A-Za-zÀ-ÖØ-öø-ÿ0-9'’.-]*/g;

const STOP = new Set(
  `
  a an the this that these those it he she they we you i his her its their our your
  in on at of to from by with for and but or as is was were are be been being has have had do does did
  not no all every each both other another such some any only also now then here there
  when where which who whom whose after before during since between over under
  one two three four five six seven eight nine ten first second third last most more than
  city town capital country state island course club team school university college stadium arena park
  league championship championships season year years game games match matches hosted hosts home born grew won win wins played plays known famous located situated point
  `
    .split(/\s+/)
    .filter(Boolean)
);

const CONNECTORS = new Set([
  "of", "the", "de", "del", "la", "le", "van", "von", "der", "and", "&", "da", "di", "du", "el", "al",
]);

// Single words that make bad search queries on their own. Multi-word phrases
// containing them ("Total Football", "Running of the Bulls") are still kept.
const GENERIC = new Set([
  "baseball", "basketball", "football", "soccer", "hockey", "tennis", "golf",
  "major", "bulls", "dutch", "south", "north", "american", "european",
  "july", "january", "june", "april", "march", "august", "september", "october", "november", "december",
  "total", "world", "cup", "open", "final", "finals", "championship", "championships",
  "south american", "north american", "running",
]);

function isNameToken(token) {
  if (!token) return false;
  const low = token.toLowerCase().replace(/[’']s$/, "");
  if (STOP.has(low)) return false;
  if (/^(1[5-9]\d{2}|20\d{2}|21\d{2})$/.test(token)) return true;
  if (/^[A-Z]{2,6}$/.test(token)) return true;
  return /^[A-ZÀ-ÖØ-Þ]/.test(token);
}

function properNouns(text) {
  const tokens = String(text || "").match(TOKEN_RE) || [];
  const runs = [];
  let i = 0;

  while (i < tokens.length) {
    if (!isNameToken(tokens[i])) {
      i++;
      continue;
    }
    const parts = [];
    while (i < tokens.length) {
      const token = tokens[i];
      if (isNameToken(token)) {
        parts.push(token);
        i++;
        if (parts.length >= 5) break;
        continue;
      }
      if (CONNECTORS.has(token.toLowerCase()) && parts.length < 4) {
        // Allow short connector chains: "Running of the Bulls", "Goal of the Century".
        let j = i;
        while (j < tokens.length && CONNECTORS.has(tokens[j].toLowerCase())) j++;
        if (j < tokens.length && isNameToken(tokens[j]) && j - i <= 2) {
          for (; i < j; i++) parts.push(tokens[i]);
          continue;
        }
      }
      break;
    }
    while (parts.length && CONNECTORS.has(parts[parts.length - 1].toLowerCase())) parts.pop();
    if (parts.length) runs.push(cleanPhrase(parts.join(" ")));
  }
  return runs.filter(Boolean);
}

function rankPhrases(phrases, q) {
  const answer = String(q.answer || "").toLowerCase();
  const prompt = String(q.prompt || "");
  const story = String(q.story || "");
  const best = new Map();

  for (const raw of phrases) {
    const p = cleanPhrase(raw);
    if (!p || p.length < 3) continue;
    if (answer.includes(p.toLowerCase())) continue;
    if (GENERIC.has(p.toLowerCase())) continue;
    if (/^\d{4}$/.test(p)) continue;
    if (/^[\d\s]+$/.test(p)) continue;

    let score = p.split(/\s+/).length;
    if (prompt.includes(p)) score += 2;
    if (story.includes(p)) score += 2;
    if (/^[A-Z]{2,6}$/.test(p)) score += 2;
    if (/\b(1[5-9]\d{2}|20\d{2})\b/.test(p)) score += 2;
    if (p.split(/\s+/).length >= 2) score += 1;

    best.set(p, Math.max(best.get(p) || 0, score));
  }

  return [...best.entries()]
    .sort(
      (a, b) =>
        b[1] - a[1] ||
        b[0].split(/\s+/).length - a[0].split(/\s+/).length ||
        a[0].localeCompare(b[0])
    )
    .map(([p]) => p);
}

function quotedPhrases(text) {
  const out = [];
  // Only treat a quote as a delimiter when it sits on a word boundary.
  // Otherwise "Martha's ... Club's" looks like a quoted phrase.
  const re =
    /(?:^|[\s(])"([^"]{2,60})"(?=[\s.,;:!?)]|$)|(?:^|[\s(])'([^']{2,60})'(?=[\s.,;:!?)]|$)|(?:^|[\s(])“([^”]{2,60})”(?=[\s.,;:!?)]|$)|(?:^|[\s(])‘([^’]{2,60})’(?=[\s.,;:!?)]|$)/g;
  let m;
  while ((m = re.exec(String(text || "")))) {
    const p = (m[1] || m[2] || m[3] || m[4] || "").trim();
    if (!p) continue;
    if (/^[a-z]+$/i.test(p) && p.length < 4) continue;
    if (/'s$/.test(p)) continue;
    out.push(p);
  }
  return out;
}

function cleanPhrase(s) {
  return String(s || "")
    .replace(/^[\s"'“”‘’,;:]+|[\s"'“”‘’,;:]+$/g, "")
    .replace(/(^|\s)['’]+/g, "$1")
    .replace(/['’]+(?=\s|$)/g, "")
    .replace(/[.,;:]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// ---------------------------------------------------------------------------
// MediaWiki API
// ---------------------------------------------------------------------------

async function api(params) {
  const url = new URL(API);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  url.searchParams.set("maxlag", "5");

  // Node's fetch does not honour HTTP(S)_PROXY. If a proxy is configured we
  // shell out to curl, which does. This is the simplest reliable path on
  // Windows and behind Clash/V2Ray-style proxies.
  const useCurl = process.env.WIKI_TRANSPORT === "curl" || !!process.env.WIKI_PROXY;

  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      if (useCurl) return curlApi(url);
      const res = await fetch(url, {
        headers: { "User-Agent": UA, Accept: "application/json" },
        signal: AbortSignal.timeout(20000),
      });
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
      const json = await res.json();
      if (json.error) throw new Error(`${json.error.code}: ${json.error.info}`);
      return json;
    } catch (err) {
      lastErr = err;
      if (attempt === 3) break;
      const wait = 500 * 2 ** (attempt - 1);
      console.warn(`  ! ${err.message} — retry ${attempt}/2 in ${wait}ms`);
      await sleep(wait);
    }
  }
  if (lastErr?.cause) {
    const cause = lastErr.cause.code || lastErr.cause.message;
    if (cause && !String(lastErr.message).includes(cause)) {
      lastErr = new Error(`${lastErr.message} (${cause})`);
    }
  }
  throw lastErr;
}

function curlApi(url, timeoutSec = 20) {
  const bin = process.platform === "win32" ? "curl.exe" : "curl";
  const args = [
    "-sS",
    "--max-time",
    String(timeoutSec),
    "-A",
    UA,
    "-H",
    "Accept: application/json",
  ];
  if (process.env.WIKI_PROXY) args.push("--proxy", process.env.WIKI_PROXY);
  args.push(url.toString());

  let text;
  try {
    text = execFileSync(bin, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  } catch (err) {
    if (err.code === "ENOENT") throw new Error("curl not found; install curl or unset WIKI_PROXY");
    const detail = String(err.stderr || "").trim();
    throw new Error(`curl failed${detail ? `: ${detail}` : `: ${err.message}`}`);
  }

  const json = JSON.parse(text);
  if (json.error) throw new Error(`${json.error.code}: ${json.error.info}`);
  return json;
}

async function diagnose() {
  const url = new URL(API);
  url.searchParams.set("action", "query");
  url.searchParams.set("list", "search");
  url.searchParams.set("srsearch", "Daytona Beach");
  url.searchParams.set("srlimit", "1");
  url.searchParams.set("srnamespace", "0");
  url.searchParams.set("format", "json");
  url.searchParams.set("formatversion", "2");

  const useCurl = process.env.WIKI_TRANSPORT === "curl" || !!process.env.WIKI_PROXY;
  console.log(`node: ${process.version}`);
  console.log(`api: ${API}`);
  console.log(`transport: ${useCurl ? "curl" : "fetch"}`);
  console.log(`proxy: ${process.env.WIKI_PROXY || "(none)"}`);

  try {
    let json;
    if (useCurl) {
      json = curlApi(url, 10);
    } else {
      const res = await fetch(url, {
        headers: { "User-Agent": UA, Accept: "application/json" },
        signal: AbortSignal.timeout(15000),
      });
      console.log(`status: ${res.status}`);
      json = await res.json();
    }
    console.log(`ok: ${json.query?.search?.[0]?.title || "(no hit)"}`);
  } catch (err) {
    console.error(`FAILED: ${err.message}`);
    if (err.cause) console.error(`cause: ${err.cause.code || err.cause.message || err.cause}`);
    process.exit(1);
  }
}

async function searchTitles(query, limit) {
  const key = String(query || "").trim();
  if (!key) return [];
  if (searches[key] && !args.refresh) return searches[key].titles;
  if (args.offline) return searches[key]?.titles || [];

  const json = await api({
    action: "query",
    list: "search",
    srsearch: key,
    srlimit: String(limit),
    srnamespace: "0",
    format: "json",
    formatversion: "2",
  });
  const titles = (json.query?.search || []).map((x) => x.title);
  searches[key] = { query: key, titles, at: new Date().toISOString() };
  return titles;
}

async function fetchArticles(titles) {
  const wanted = [];
  for (const title of titles) {
    if (!title) continue;
    if (!args.refresh && (articles[title] || articles[aliases[title]])) continue;
    wanted.push(title);
  }
  const unique = [...new Set(wanted)];
  if (!unique.length) return { fetched: 0, missing: [] };

  let fetched = 0;
  const missing = [];

  for (let i = 0; i < unique.length; i += BATCH) {
    const batch = unique.slice(i, i + BATCH);
    const json = await api({
      action: "query",
      prop: "revisions",
      rvprop: "ids|timestamp|content",
      rvslots: "main",
      titles: batch.join("|"),
      redirects: "1",
      format: "json",
      formatversion: "2",
    });

    const pages = json.query?.pages || [];
    const aliasMap = new Map();
    for (const n of json.query?.normalized || []) aliasMap.set(n.from, n.to);
    for (const r of json.query?.redirects || []) aliasMap.set(r.from, r.to);

    for (const page of pages) {
      if (page.missing) {
        missing.push(page.title);
        continue;
      }
      const rev = page.revisions?.[0];
      const content = rev?.slots?.main?.content;
      if (!rev || typeof content !== "string") {
        missing.push(page.title);
        continue;
      }
      const title = page.title;
      articles[title] = {
        title,
        revid: rev.revid,
        timestamp: rev.timestamp,
        url: wikiUrl(title),
        content,
        fetchedAt: new Date().toISOString(),
      };
      fetched++;
    }

    // Remember requested -> resolved so the next run is a cache hit.
    for (const title of batch) {
      let resolved = aliasMap.get(title) || title;
      for (let hop = 0; hop < 3 && aliasMap.has(resolved); hop++) resolved = aliasMap.get(resolved);
      if (resolved !== title) aliases[title] = resolved;
    }

    if (i + BATCH < unique.length) await sleep(DELAY_MS);
  }

  return { fetched, missing };
}

function resolveTitle(title, aliasMap) {
  let out = aliasMap[title] || title;
  for (let hop = 0; hop < 3 && aliasMap[out]; hop++) out = aliasMap[out];
  return out;
}

function wikiUrl(title) {
  return `https://en.wikipedia.org/wiki/${encodeURIComponent(String(title).replace(/ /g, "_"))}`;
}

// ---------------------------------------------------------------------------
// Plan output / files
// ---------------------------------------------------------------------------

function writePlan(plans) {
  const md = [
    "# GroundGame 核对检索计划",
    "",
    `- 生成时间：${new Date().toISOString()}`,
    `- 目标：${plans.length} 题（${args.ids ? "--ids 指定" : args.all ? "--all" : "没有 verified 来源"}）`,
    `- 每题最多 ${MAX_QUERIES} 个查询，每个查询取前 ${SEARCH_LIMIT} 个条目，每篇取当前修订的 wikitext`,
    "",
  ];

  for (const [i, plan] of plans.entries()) {
    const q = plan.q;
    md.push(`## ${String(i + 1).padStart(2, "0")}. ${q.id} — ${q.answer}`);
    md.push("");
    const srcs = (q.sources || [])
      .map((s) => {
        const p = parseSource(s.url);
        return p.kind === "search"
          ? `search \`${p.query}\`（${s.status}）`
          : p.kind === "article"
            ? `article \`${p.title}\`（${s.status}）`
            : `external ${s.url}（${s.status}）`;
      })
      .join("；");
    md.push(`- 声明来源：${srcs || "—"}`);
    md.push(`- 查询：${plan.queries.map((x) => `\`${x}\``).join(" / ") || "—"}`);
    if (plan.directTitles.length) md.push(`- 直接条目：${plan.directTitles.join(" / ")}`);
    if (plan.external.length) md.push(`- 外部来源：${plan.external.join(" / ")}`);
    md.push("");
  }

  saveText(PLAN_MD, md.join("\n"));
  saveJson(PLAN_JSON, {
    generatedAt: new Date().toISOString(),
    mode: "dry-run",
    maxQueries: MAX_QUERIES,
    searchLimit: SEARCH_LIMIT,
    targets: plans.map((p) => ({
      id: p.q.id,
      answer: p.q.answer,
      queries: p.queries,
      directTitles: p.directTitles,
      external: p.external,
    })),
  });
}

function loadArticles() {
  const raw = loadJson(ARTICLES_FILE, null);
  if (!raw) return { articles: {}, aliases: {} };
  if (raw.articles && typeof raw.articles === "object") {
    return { articles: raw.articles, aliases: raw.aliases || {} };
  }
  return { articles: raw, aliases: {} };
}

function loadJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function saveJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value), "utf8");
}

function saveText(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, value, "utf8");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function rel(file) {
  return path.relative(ROOT, file).replace(/\\/g, "/");
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function parseArgs(argv) {
  const out = {
    all: false,
    refresh: false,
    offline: false,
    dryRun: false,
    diagnose: false,
    limit: 0,
    ids: null,
    outDir: path.join(__dirname, "evidence"),
  };

  for (const arg of argv) {
    if (arg === "--all") out.all = true;
    else if (arg === "--refresh") out.refresh = true;
    else if (arg === "--offline") out.offline = true;
    else if (arg === "--dry-run") out.dryRun = true;
    else if (arg === "--diagnose") out.diagnose = true;
    else if (arg.startsWith("--limit=")) out.limit = parseInt(arg.slice(8), 10) || 0;
    else if (arg.startsWith("--ids=")) {
      out.ids = new Set(
        arg
          .slice(6)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      );
    } else if (arg.startsWith("--out=")) out.outDir = arg.slice(6);
    else if (arg === "--help" || arg === "-h") {
      usage();
      process.exit(0);
    } else {
      console.error(`unknown argument: ${arg}`);
      usage();
      process.exit(2);
    }
  }
  return out;
}

function usage() {
  console.log(`Usage: node scripts/fetch-evidence.cjs [options]

  --all            every question, not just the unverified ones
  --ids=a,b,c      selected question ids
  --limit=N        first N targets
  --refresh        ignore cached searches/articles
  --offline        use the local cache only (no network)
  --dry-run        write the query plan, do not call the API
  --diagnose       test one API call and print the transport/proxy/error
  --out=DIR        evidence directory (default scripts/evidence)

Env:
  WIKI_API         override the API endpoint
  WIKI_UA          override the User-Agent
  WIKI_PROXY       HTTP(S)/SOCKS proxy, e.g. http://127.0.0.1:7890
                   (when set, requests go through curl)
  WIKI_TRANSPORT   "curl" to force curl without a proxy`);
}

main().catch((err) => {
  console.error(`\nFAILED: ${err.message}`);
  if (err.stack) console.error(err.stack.split("\n").slice(1, 4).join("\n"));
  process.exit(1);
});
