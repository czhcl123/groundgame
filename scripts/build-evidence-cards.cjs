#!/usr/bin/env node
// Build human-readable evidence cards from the cached Wikipedia articles.
//
// The cards are a review queue, not an automatic verdict. Each card shows the
// claim, the answer, the best matching paragraphs, the exact revision used, and
// a fixed-version link. A human decides verified / disputed / remove.
//
// Usage:
//   node scripts/build-evidence-cards.cjs
//   node scripts/build-evidence-cards.cjs --ids=a,b
//   node scripts/build-evidence-cards.cjs --all
//   node scripts/build-evidence-cards.cjs --dir=scripts/evidence
//   node scripts/build-evidence-cards.cjs --out=scripts/evidence/cards.md
//
// Output:
//   <dir>/cards.md    review queue, risk-first
//   <dir>/cards.json  machine-readable version
//
// No dependencies. Node 18+.

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "src", "data", "questions.json");

const args = parseArgs(process.argv.slice(2));
const DIR = path.resolve(args.dir);
const ARTICLES_FILE = path.join(DIR, "cache", "articles.json");
const INDEX_FILE = path.join(DIR, "index.json");
const OUT_MD = path.resolve(args.out || path.join(DIR, "cards.md"));
const OUT_JSON = path.resolve(args.json || path.join(DIR, "cards.json"));

function main() {
  const raw = loadJson(DATA, null);
  if (!raw || !Array.isArray(raw.questions)) throw new Error(`cannot read questions from ${DATA}`);

  const targets = selectTargets(raw.questions);
  if (!targets.length) {
    console.log("nothing to do: no matching questions");
    return;
  }

  const cache = loadArticles();
  const index = loadJson(INDEX_FILE, null);
  if (!index) {
    console.warn(`warning: ${rel(INDEX_FILE)} not found; falling back to declared article titles`);
  }

  const indexById = new Map((index?.targets || []).map((t) => [t.id, t]));
  const cards = targets.map((q) => buildCard(q, indexById.get(q.id), cache));

  // Risk first, then question id, so the worst cards are on top.
  cards.sort((a, b) => b.risk - a.risk || a.id.localeCompare(b.id));

  const md = renderMarkdown(cards, targets.length, cache);
  const json = {
    generatedAt: new Date().toISOString(),
    targets: cards.map((c) => ({
      id: c.id,
      answer: c.answer,
      flags: c.flags,
      risk: c.risk,
      riskLabel: c.riskLabel,
      coverage: c.coverage,
      articles: c.articles.map((a) => ({ title: a.title, revid: a.revid, url: a.url })),
      snippets: c.snippets.map((s) => ({
        title: s.article.title,
        revid: s.article.revid,
        score: s.score,
        text: s.text,
      })),
    })),
  };

  saveText(OUT_MD, md);
  saveJson(OUT_JSON, json);

  const counts = { 高: 0, 中: 0, 低: 0 };
  for (const c of cards) counts[c.riskLabel]++;
  console.log("GroundGame evidence cards");
  console.log(`targets: ${cards.length}`);
  console.log(`risk: 高 ${counts.高} / 中 ${counts.中} / 低 ${counts.低}`);
  console.log(`articles in cache: ${Object.keys(cache.articles).length}`);
  console.log(`wrote ${rel(OUT_MD)}`);
  console.log(`wrote ${rel(OUT_JSON)}`);
}

// ---------------------------------------------------------------------------
// Selection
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

// ---------------------------------------------------------------------------
// Card construction
// ---------------------------------------------------------------------------

function buildCard(q, indexEntry, cache) {
  const titles = new Set(indexEntry?.titles || []);
  for (const src of q.sources || []) {
    const p = parseSource(src.url);
    if (p.kind === "article") titles.add(p.title);
  }

  const articles = [];
  const seen = new Set();
  for (const title of titles) {
    const a = resolveArticle(title, cache);
    if (!a || seen.has(a.title)) continue;
    seen.add(a.title);
    articles.push(a);
  }

  const ctx = makeContext(q);
  const flags = [];

  const sourceKinds = (q.sources || []).map((s) => parseSource(s.url).kind);
  if (sourceKinds.length && sourceKinds.every((k) => k === "search")) flags.push("SEARCH_SOURCE_ONLY");
  if (sourceKinds.length && sourceKinds.every((k) => k === "external")) flags.push("EXTERNAL_SOURCE_ONLY");

  const answerInArticle = articles.some((a) => fold(getText(a)).includes(ctx.headFold));
  const subjectInArticle = articles.some((a) => {
    const text = fold(getText(a));
    return ctx.subjectToks.some((t) => text.includes(t));
  });

  const snippets = selectSnippets(articles, ctx);
  const jointSupport = snippets.some((s) => {
    const text = fold(s.text);
    const hasAnswer = ctx.headFold ? text.includes(ctx.headFold) : ctx.answerToks.some((t) => text.includes(t));
    const hasSubject = ctx.subjectToks.some((t) => text.includes(t));
    return hasAnswer && hasSubject;
  });

  if (!articles.length) flags.push("NO_ARTICLE");
  else if (!answerInArticle) flags.push("ANSWER_NOT_IN_ARTICLE");
  else if (!jointSupport) flags.push("NO_JOINT_SUPPORT");

  let risk = 0;
  if (flags.includes("NO_ARTICLE")) risk = 100;
  else if (flags.includes("ANSWER_NOT_IN_ARTICLE")) risk = 80;
  else if (flags.includes("NO_JOINT_SUPPORT")) risk = 60;
  else if (flags.includes("EXTERNAL_SOURCE_ONLY")) risk = 50;
  else if (flags.includes("SEARCH_SOURCE_ONLY")) risk = 20;

  return {
    id: q.id,
    question: q,
    answer: q.answer,
    flags,
    risk,
    riskLabel: risk >= 80 ? "高" : risk >= 50 ? "中" : "低",
    coverage: { answerInArticle, subjectInArticle, jointSupport },
    articles,
    snippets,
  };
}

function makeContext(q) {
  const head = String(q.answer || "").split(",")[0].trim();
  const text = `${q.prompt || ""} ${q.story || ""}`;
  const subjectPhrases = [...properNouns(text), ...(q.tags || []), q.sport || ""];
  const subjectToks = [
    ...new Set(
      subjectPhrases
        .flatMap((p) => words(p))
        .filter((t) => t.length >= 3 && !STOP.has(t) && !fold(head).includes(t))
    ),
  ];
  const years = [...new Set((text.match(/\b(1[5-9]\d{2}|20\d{2})\b/g) || []).map((y) => y))];
  const promptToks = [...new Set(words(q.prompt || "").filter((t) => !STOP.has(t)))];

  return {
    head,
    headFold: fold(head),
    answerToks: words(head).filter((t) => !STOP.has(t)),
    subjectToks,
    years,
    promptToks,
  };
}

function selectSnippets(articles, ctx) {
  const candidates = [];

  for (const article of articles) {
    const paras = paragraphs(getText(article));
    const scored = paras.map((p) => ({ p, score: scoreParagraph(p, ctx) }));
    scored.sort((a, b) => b.score - a.score);
    const take = scored.filter((x) => x.score >= 6).slice(0, 3);
    if (!take.length && paras.length) take.push({ p: paras[0], score: 0 });
    for (const x of take) candidates.push({ ...x, article });
  }

  candidates.sort((a, b) => b.score - a.score);

  const out = [];
  const seen = new Set();
  const perArticle = new Map();

  for (const c of candidates) {
    const key = norm(c.p).slice(0, 120);
    if (seen.has(key)) continue;
    if ((perArticle.get(c.article.title) || 0) >= 2) continue;
    seen.add(key);
    perArticle.set(c.article.title, (perArticle.get(c.article.title) || 0) + 1);
    out.push({
      article: c.article,
      score: c.score,
      text: excerpt(c.p, [ctx.head, ...ctx.answerToks, ...ctx.subjectToks.slice(0, 6)]),
    });
    if (out.length >= 4) break;
  }

  return out;
}

function scoreParagraph(paragraph, ctx) {
  const text = fold(paragraph);
  let score = 0;

  if (ctx.headFold && text.includes(ctx.headFold)) score += 12;
  for (const t of ctx.answerToks) if (text.includes(t)) score += 4;
  for (const t of ctx.subjectToks) if (text.includes(t)) score += 2;
  for (const y of ctx.years) if (text.includes(y)) score += 2;

  let overlap = 0;
  for (const t of ctx.promptToks) if (text.includes(t)) overlap++;
  score += Math.min(overlap, 8) * 0.5;

  return score;
}

// ---------------------------------------------------------------------------
// Wikitext -> readable paragraphs
// ---------------------------------------------------------------------------

const textCache = new Map();

function getText(article) {
  if (textCache.has(article.title)) return textCache.get(article.title);
  const text = wikitextToText(article.content);
  textCache.set(article.title, text);
  return text;
}

function wikitextToText(wikitext) {
  let s = String(wikitext || "");

  s = s.replace(/<!--[\s\S]*?-->/g, " ");
  s = s.replace(/<ref[^>]*\/>/gi, " ");
  s = s.replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, " ");
  s = s.replace(/<(gallery|math|score|timeline|imagemap|mapframe|maplink)[^>]*>[\s\S]*?<\/\1>/gi, " ");
  s = s.replace(/<\/?(?:br|hr|p|div|span|small|big|center|blockquote|sup|sub|u|s|b|i|em|strong|table|tr|td|th|ul|ol|li|dl|dt|dd|h[1-6])[^>]*>/gi, "\n");

  // Tables first (they can contain templates and links).
  for (let i = 0; i < 10 && s.includes("{|"); i++) s = s.replace(/\{\|[\s\S]*?\|\}/g, " ");

  // Nested templates, innermost first.
  for (let i = 0; i < 20 && s.includes("{{"); i++) s = s.replace(/\{\{[^{}]*\}\}/g, " ");

  s = s.replace(/\[\[(?:File|Image|Category|Media):[^\]]*\]\]/gi, " ");
  s = s.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2");
  s = s.replace(/\[\[([^\]]+)\]\]/g, "$1");
  s = s.replace(/\[https?:\/\/[^\s\]]+\s*([^\]]*)\]/g, "$1");
  s = s.replace(/https?:\/\/[^\s\]]+/g, " ");
  s = s.replace(/^=+\s*(.*?)\s*=+\s*$/gm, "\n$1\n");
  s = s.replace(/'{2,5}/g, "");
  s = s.replace(/<[^>]+>/g, " ");
  s = decodeEntities(s);
  s = s.replace(/[ \t\f\v]+/g, " ");
  s = s.replace(/\n{3,}/g, "\n\n");

  return s.trim();
}

function decodeEntities(s) {
  const named = {
    amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
    ndash: "–", mdash: "—", hellip: "…", lsquo: "‘", rsquo: "’",
    ldquo: "“", rdquo: "”", times: "×", deg: "°",
  };
  return String(s).replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, entity) => {
    if (entity[0] === "#") {
      const code = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return named[entity.toLowerCase()] ?? m;
  });
}

function paragraphs(text) {
  return String(text || "")
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => p.length >= 80 && p.length <= 2500);
}

function excerpt(text, needles) {
  const low = norm(text);
  let index = -1;

  for (const needle of needles) {
    const n = norm(needle);
    if (!n || n.length < 3) continue;
    const i = low.indexOf(n);
    if (i >= 0) {
      index = i;
      break;
    }
  }

  if (index < 0) return text.length > 700 ? `${text.slice(0, 700)}…` : text;

  const start = Math.max(0, index - 240);
  const end = Math.min(text.length, start + 720);
  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

// ---------------------------------------------------------------------------
// Matching helpers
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
      if (
        CONNECTORS.has(token.toLowerCase()) &&
        parts.length < 4 &&
        i + 1 < tokens.length &&
        isNameToken(tokens[i + 1])
      ) {
        parts.push(token);
        i++;
        continue;
      }
      break;
    }
    while (parts.length && CONNECTORS.has(parts[parts.length - 1].toLowerCase())) parts.pop();
    if (parts.length) runs.push(parts.join(" ").replace(/[’']s\b/g, "").replace(/\s+/g, " ").trim());
  }
  return runs.filter(Boolean);
}

function words(s) {
  return (fold(s).match(/[a-z0-9']+/g) || []).filter((w) => w.length >= 3);
}

function norm(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function fold(s) {
  return norm(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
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

function resolveArticle(title, cache) {
  let key = title;
  for (let hop = 0; hop < 3 && cache.aliases[key]; hop++) key = cache.aliases[key];
  return cache.articles[key] || cache.articles[title] || null;
}

// ---------------------------------------------------------------------------
// Markdown
// ---------------------------------------------------------------------------

function renderMarkdown(cards, targetCount, cache) {
  const counts = { 高: 0, 中: 0, 低: 0 };
  for (const c of cards) counts[c.riskLabel]++;

  const lines = [
    "# GroundGame 事实核对卡片",
    "",
    `- 生成时间：${new Date().toISOString()}`,
    `- 目标：${targetCount} 题（${args.ids ? "--ids 指定" : args.all ? "--all" : "没有 verified 来源"}）`,
    `- 风险分布：高 ${counts.高} / 中 ${counts.中} / 低 ${counts.低}`,
    `- 证据缓存：${Object.keys(cache.articles).length} 篇文章`,
    "",
    "每张卡片给出题干、声明来源、命中段落和固定版本链接。卡片只提供证据，不自动判定；确认后把 `sources[].status` 改成 `verified` 或 `disputed`，或者删题。",
    "",
    "## 总览",
    "",
    "| # | id | 答案 | 风险 | 标志 |",
    "|---|---|---|---|---|",
  ];

  cards.forEach((c, i) => {
    lines.push(`| ${i + 1} | ${c.id} | ${c.answer} | ${c.riskLabel} | ${c.flags.join(" / ") || "—"} |`);
  });

  lines.push("");

  cards.forEach((c, i) => {
    const q = c.question;
    lines.push(`## ${String(i + 1).padStart(2, "0")}. ${c.id} — ${c.answer}`);
    lines.push("");
    lines.push(
      `**风险 ${c.riskLabel}** · 答案在文中：${c.coverage.answerInArticle ? "是" : "否"} · 联合支持：${c.coverage.jointSupport ? "是" : "否"} · 文章：${c.articles.length} 篇`
    );
    lines.push("");
    lines.push(`- 题目：${q.prompt}`);
    if (q.promptZh) lines.push(`- 中文：${q.promptZh}`);
    lines.push(`- 故事：${q.story}`);
    if (q.storyZh) lines.push(`- 中文故事：${truncate(q.storyZh, 420)}`);
    lines.push(
      `- 坐标：${q.lat}, ${q.lng} · 范围：${q.scope} · 项目：${q.sport}${q.tags?.length ? ` · 标签：${q.tags.join(" / ")}` : ""}`
    );
    const sources = (q.sources || []).map((s) => `[${s.title}](${s.url})（${s.status}）`).join("；");
    lines.push(`- 声明来源：${sources || "—"}`);
    if (c.flags.length) lines.push(`- 标志：${c.flags.join(" / ")}`);
    lines.push("");
    lines.push("### 证据摘录");
    lines.push("");

    if (!c.snippets.length) {
      lines.push("_没有可用的文章摘录。_");
    } else {
      c.snippets.forEach((s, n) => {
        lines.push(
          `**${n + 1}. ${s.article.title}** · revid ${s.article.revid} · [固定版本](https://en.wikipedia.org/w/index.php?oldid=${s.article.revid})`
        );
        lines.push("");
        lines.push(`> ${s.text}`);
        lines.push("");
      });
    }

    lines.push("### 检索到的条目");
    lines.push("");
    if (!c.articles.length) lines.push("_无_");
    else lines.push(c.articles.map((a) => `[${a.title}](${a.url})（revid ${a.revid}）`).join("；"));
    lines.push("");
    lines.push("### 判定");
    lines.push("");
    lines.push("- [ ] verified  [ ] disputed  [ ] remove");
    lines.push("- 备注：");
    lines.push("");
  });

  return lines.join("\n");
}

function truncate(s, n) {
  s = String(s || "");
  return s.length > n ? `${s.slice(0, n)}…` : s;
}

// ---------------------------------------------------------------------------
// Files / CLI
// ---------------------------------------------------------------------------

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

function rel(file) {
  return path.relative(ROOT, file).replace(/\\/g, "/");
}

function parseArgs(argv) {
  const out = {
    all: false,
    limit: 0,
    ids: null,
    dir: path.join(__dirname, "evidence"),
    out: null,
    json: null,
  };

  for (const arg of argv) {
    if (arg === "--all") out.all = true;
    else if (arg.startsWith("--limit=")) out.limit = parseInt(arg.slice(8), 10) || 0;
    else if (arg.startsWith("--ids=")) {
      out.ids = new Set(
        arg
          .slice(6)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      );
    } else if (arg.startsWith("--dir=")) out.dir = arg.slice(6);
    else if (arg.startsWith("--out=")) out.out = arg.slice(6);
    else if (arg.startsWith("--json=")) out.json = arg.slice(7);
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
  console.log(`Usage: node scripts/build-evidence-cards.cjs [options]

  --all            every question, not just the unverified ones
  --ids=a,b,c      selected question ids
  --limit=N        first N targets
  --dir=DIR        evidence directory (default scripts/evidence)
  --out=FILE       markdown output (default <dir>/cards.md)
  --json=FILE      JSON output (default <dir>/cards.json)`);
}

try {
  main();
} catch (err) {
  console.error(`\nFAILED: ${err.message}`);
  if (err.stack) console.error(err.stack.split("\n").slice(1, 4).join("\n"));
  process.exit(1);
}
