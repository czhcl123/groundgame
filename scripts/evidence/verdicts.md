# GroundGame 50 题核对结论

- 依据：`scripts/evidence/cache/` 里的 436 篇 Wikipedia 正文（2026-12-06 抓取）
- 方法：逐题把题干/故事里的专名、年份、数字与命中段落对照；不是只看“答案在不在文中”
- 结论：**20 题可保留，12 题改数字/细节，14 题重写故事，4 题删题或改答案**
- 执行状态（2026-12-06）：20 题已标 `verified`、12 题已写回；14 题新故事与 4 题删改方案也已合并（`meta.version` 升至 13）。soccer-netherlands-2 因与现有 Ajax 题重复，改用 Rotterdam/Feyenoord。

## 一、可直接标记 verified（20）

| id | 答案 | 核对依据 |
|---|---|---|
| nascar-fl-1 | Daytona Beach, Florida | Daytona 500 自 1959 年在 Daytona International Speedway 举办 |
| soccer-argentina-1 | Rosario, Argentina | Messi 1987-06-24 生于 Rosario；Newell's Old Boys 在 Rosario |
| soccer-brazil-5 | Rio de Janeiro, Brazil | 1950-07-16 Maracanazo，Maracanã，乌拉圭 2–1 巴西 |
| soccer-portugal-1 | Buenos Aires, Argentina | Maradona 在 Villa Fiorito（布宜诺斯艾利斯外围）长大；1986 Hand of God |
| soccer-spain-1 | Pamplona, Spain | San Fermín 7 月 6–14 日；奔牛每天 8 点 |
| nfl-tampa-florida | Tampa, Florida | 海盗赢 Super Bowl XXXVII，48–21 胜突袭者（2002 赛季） |
| nfl-tuscaloosa-alabama | Tuscaloosa, Alabama | Alabama 自认 18 次全国冠军；Bryant-Denny 在 Tuscaloosa |
| nfl-gainesville-florida | Gainesville, Florida | Florida Gators、SEC、橙蓝；Ben Hill Griffin/The Swamp |
| mlb-venezuela | Venezuela | 1939 年以来 400+ 委内瑞拉球员打过大联盟 |
| nba-salt-lake-city-utah | Salt Lake City, Utah | Jazz 1979-06-08 从新奥尔良迁至盐湖城 |
| nhl-philadelphia-pennsylvania | Philadelphia, Pennsylvania | Flyers 1974、1975 连续两年赢 Stanley Cup |
| nhl-ottawa-ontario | Ottawa, Ontario | 原 Ottawa Senators 1920 年赢 Stanley Cup；现队 1992 年开始 |
| soccer-berlin-germany | Berlin, Germany | Hertha BSC 在柏林；2006 世界杯决赛在柏林奥林匹克体育场 |
| soccer-glasgow-scotland | Glasgow, Scotland | Celtic 与 Rangers 的 Old Firm |
| soccer-naples-italy | Naples, Italy | Napoli 2023 年夺冠，距 1989–90 已 33 年 |
| soccer-croatia | Croatia | 2018 世界杯决赛、2022 第三名 |
| soccer-mexico-city-mexico | Mexico City, Mexico | 1970、1986 世界杯决赛都在 Estadio Azteca |
| soccer-sofia-bulgaria | Sofia, Bulgaria | Levski 与 CSKA 的 Eternal derby |
| soccer-auckland-new-zealand | Auckland, New Zealand | Auckland City 是 OFC Champions League 的统治球队 |
| tennis-paris-france | Paris, France | 法网在 Roland Garros，红土 |

## 二、改数字/细节（12）

答案正确，只需改一个年份、数字、人名或场馆名。

| id | 答案 | 问题 | 建议 |
|---|---|---|---|
| soccer-korea-1 | Yokohama, Japan | 2002 决赛场地是 International Stadium Yokohama，不是 “Yokohama Stadium” | 改场馆名 |
| nfl-pittsburgh-pennsylvania | Pittsburgh, Pennsylvania | 钢人第六冠是 Super Bowl XLIII（2008 赛季），不是 LVI 2024 | 改故事 |
| nhl-pittsburgh-pennsylvania | Pittsburgh, Pennsylvania | 1991 决赛 4–2 胜北星，不是横扫；“一球未失”也不成立 | 改线索 |
| nhl-columbus-ohio | Columbus, Ohio | 蓝衣 2000 年开始打，但已不是“最新扩张球队”（Vegas 2017、Seattle 2021） | 去掉 “newest” |
| nhl-helsinki-finland | Helsinki, Finland | 1952 冰球世锦赛在奥斯陆；赫尔辛基办的是 1952 夏季奥运和 2022 世锦赛 | 改年份/赛事 |
| soccer-italy | Italy | 1938 到 1982 是 44 年，不是 39 年 | 39 → 44 |
| soccer-rome-italy-2 | Rome, Italy | 1990 决赛进球是 Andreas Brehme 的点球，不是 Matthäus | 改人名 |
| soccer-abidjan-cote-d-ivoire | Abidjan, Cote d'Ivoire | ASEC Mimosas 成立于 1948-04-29，不是 1947 | 1947 → 1948 |
| golf-bethpage-new-york | Bethpage, New York | Bethpage Black 办过 2002、2009 两届 US Open；2019 是 PGA Championship | 五次 → 两次 |
| tennis-london-england | London, England | O2 办 ATP Finals 是 2009–2020；2021 起在都灵 | 改年份和后续 |
| mlb-san-juan-puerto-rico | San Juan, Puerto Rico | 题干成立但故事讲的是 UNESCO，与棒球无关 | 换一条棒球事实 |
| soccer-bangkok-thailand | Bangkok, Thailand | Muangthong 进的是 AFC Cup 半决赛，不是 AFC Champions League | 改赛事名 |

## 三、重写故事/线索（14）

答案地名正确，但故事或线索里的核心事实错了，需要重写。

| id | 答案 | 问题 | 建议 |
|---|---|---|---|
| nfl-charlotte-north-carolina | Charlotte, North Carolina | Panthers 在 Charlotte 正确；“2019 年起每届 NFL Draft 都在 Charlotte” 不成立 | 换一个 Charlotte 事实 |
| mlb-san-francisco-california | San Francisco, California | 巨人 2010、2012 夺冠，但两次都在客场封王（Arlington、Detroit），不在同一个球场 | 改线索 |
| mlb-seattle-washington-2 | Seattle, Washington | 1995 名场面是 Edgar Martínez 在 Game 5 的二垒安打；Griffey 没有在 Game 3 打 walk-off | 改线索 |
| nba-sofia-bulgaria | Sofia, Bulgaria | CSKA Sofia 没进 1999 EuroCup 决赛；1999 EuroLeague 决赛是 Žalgiris–Kinder Bologna | 换事实 |
| soccer-milan-italy | Milan, Italy | “1.5 亿电视观众”无依据；1990 世界杯揭幕战是阿根廷 0–1 喀麦隆，不是意大利 1–1 | 换故事 |
| soccer-munich-germany | Munich, Germany | 2006 世界杯决赛在柏林；慕尼黑办的是揭幕战和小组赛 | 改线索 |
| soccer-buenos-aires-argentina | Buenos Aires, Argentina | Boca Juniors 正确；Hand of God 发生在墨西哥城 Estadio Azteca | 删 Hand of God |
| soccer-sarajevo-bosnia-and-herzegovina | Sarajevo, Bosnia and Herzegovina | 围城 1,425 天正确；FK Sarajevo 拿的是 1967 南斯拉夫杯，不是 UEFA Cup Winners' Cup | 改奖杯 |
| soccer-algiers-algeria | Algiers, Algeria | “2014 在阿尔及尔 3–1 墨西哥、终结 68 场主场不败”是编的 | 换事实 |
| golf-ballybunion-ireland | Ballybunion, Ireland | 从未办过 The Open；1966 在 Muirfield、1971 在 Royal St George's；Ballybunion 办的是 2000 Irish Open | 改赛事 |
| golf-hazeltine-minnesota | Hazeltine, Minnesota | US Open 是 1970、1991；PGA 是 2002、2009；2016 是 Ryder Cup | 改年份/赛事 |
| golf-martha-s-vineyard-massachusetts | Martha's Vineyard, Massachusetts | 1998 US Open 在旧金山 Olympic Club | 改故事 |
| golf-dornbirn-austria | Dornbirn, Austria | Austrian Open 2015–2024 不在 Golfclub Dornbirn | 换事实 |
| golf-congressional-country-club-maryland | Congressional Country Club, Maryland | 办过 3 次 US Open（1964、1997、2011），不是 5 次；2021 在 Torrey Pines | 改次数 |

## 四、删题或改答案（4）

答案或整题前提不成立。

| id | 答案 | 问题 | 建议 |
|---|---|---|---|
| soccer-netherlands-2 | Narrow, Netherlands | 荷兰没有 “Narrow” 这个城；Total Football 与阿姆斯特丹 Ajax、Rinus Michels、Jack Reynolds 相关；John Langenus 是裁判，不是教师 | 删题 |
| nba-golden-valley-minnesota | Golden Valley, Minnesota | Timberwolves 主场在 Minneapolis；Golden Valley 只是 2017 年启用的训练馆所在地 | 改答案或改线索 |
| soccer-minsk-belarus | Minsk, Belarus | BATE 在 Borisov（Barysaw），不在 Minsk；连胜是 13 次（2006–2018），不是 17 | 改答案和数字 |
| golf-valhalla-kentucky | Valhalla, Kentucky | Valhalla 是 Louisville 的俱乐部，不是城；PGA 是 4 次（1996/2000/2014/2024）；Nicklaus 设计球场，没在 1998/2008 赢 PGA | 改答案并重写 |

## 下一步

1. 先把 20 题 `sources[].status` 改成 `verified`。
2. 12 题按表改数字/人名/场馆名。
3. 14 题重写故事；答案地名不变。
4. 4 题删题或改答案。
5. 改完跑 `node scripts/validate-bank.cjs`，再抽查一遍。

说明：`cards.md` 这次全部标了“低风险”，因为 `jointSupport` 把 football/city 这类通用词也算成了主题词；上面这张表是逐题对照正文后的结论，以它为准。
