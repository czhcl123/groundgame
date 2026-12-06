# GroundGame 50 题：改写草案与删改方案

- 已完成：20 题 `sources[].status` 改为 `verified`；12 题机械修正写回 `src/data/questions.json`；`meta.version` 已升至 13（项目规则：改题库必须升版本）；`validate-bank.cjs` 通过（0 error）。
- 本文件：14 题的新题干/新故事草案，4 题的删改方案。**已按本文件合并进 `questions.json`（version 13）**；其中 soccer-netherlands-2 因与现有 soccer-netherlands-1 的 Ajax 题重复，改用 Rotterdam/Feyenoord（见方案 A 注）。
- 依据：`scripts/evidence/cache/` 的 Wikipedia 正文；每条都注明支撑文章。

## 先说明三处表外发现

1. **soccer-sarajevo-bosnia-and-herzegovina**：`verdicts.md` 写“FK Sarajevo 拿的是 1967 南斯拉夫杯”，但缓存正文显示 1966–67 南斯拉夫杯决赛 FK Sarajevo 输给 Hajduk Split；1967 年拿到的是**南斯拉夫甲级联赛冠军**（队史首冠）。下面的草案按联赛冠军写。
2. **soccer-bangkok-thailand**：Muangthong United 实际位于 Nonthaburi（暖武里），不在曼谷市区；改赛事名仍留着地点问题。草案改用曼谷本地的 Police Tero（2002–03 亚冠决赛），并顺带修掉“2023 年历史中心列 UNESCO”这条无依据故事。
3. **nhl-pittsburgh-pennsylvania / nhl-columbus-ohio / golf-bethpage-new-york**：除表中指出的错误外，同题故事里还有“全明星 1991/1992”“1999 年接纳”“伍兹 24 岁”三处细节错误，已一并修正。

---

## 一、14 题新故事（答案地名不变）

### 1. nfl-charlotte-north-carolina — Charlotte, North Carolina

**新题干 EN**
> This city is home to the Carolina Panthers, who began play in 1995.

**新题干 ZH**
> 这座城市是卡罗来纳黑豹队主场，球队于1995年加入NFL。

**新故事 EN**
> Charlotte is home to the Carolina Panthers, who joined the NFL in 1995 and play at Bank of America Stadium.

**新故事 ZH**
> 夏洛特是卡罗来纳黑豹队的主场，黑豹队于1995年加入NFL，主场为美国银行体育场。

依据：`Charlotte, North Carolina`（球队表：Panthers, 1995, Bank of America Stadium）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 2. mlb-san-francisco-california — San Francisco, California

**新题干 EN**
> This city is home to a baseball club that won World Series titles in 2010, 2012 and 2014.

**新题干 ZH**
> 这座城市的棒球队在2010、2012和2014年三夺世界大赛冠军。

**新故事 EN**
> The San Francisco Giants won the World Series in 2010, 2012 and 2014, giving the franchise eight World Series titles in all.

**新故事 ZH**
> 旧金山巨人队在2010、2012和2014年三次夺得世界大赛冠军，队史世界大赛冠军总数达到八座。

依据：`San Francisco Giants`（8 次世界大赛冠军，含 2010/2012/2014）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 3. mlb-seattle-washington-2 — Seattle, Washington

**新题干 EN**
> This city's most famous baseball moment came when Edgar Martínez hit a two-run double in the 11th inning to win the 1995 ALDS.

**新题干 ZH**
> 这座城市最著名的棒球瞬间，是埃德加·马丁内斯在第11局击出两分二垒安打，赢下1995年美联分区赛。

**新故事 EN**
> In Game 5 of the 1995 ALDS at the Kingdome in Seattle, Edgar Martínez's two-run double scored Ken Griffey Jr. from first base to beat the Yankees; the play is known as "The Double".

**新故事 ZH**
> 1995年美联分区赛第五场在西雅图的Kingdome举行，埃德加·马丁内斯的两分二垒安打将一垒的肯·格里菲送回本垒，击败洋基队；这一击被称为“The Double”。

依据：`1995 American League Division Series`（Martínez 第 11 局两分二垒安打，Griffey 从一垒得分）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 4. nba-sofia-bulgaria — Sofia, Bulgaria

**新题干 EN**
> This Balkan capital is home to Lukoil Academic, a two-time European Champions Cup finalist.

**新题干 ZH**
> 这座巴尔干首都的卢克伊尔学院队曾两次打进欧洲冠军杯决赛。

**新故事 EN**
> Sofia is home to Lukoil Academic, which reached the European Champions Cup final twice.

**新故事 ZH**
> 索菲亚的卢克伊尔学院队曾两次打进欧洲冠军杯决赛。

依据：`Sofia`（“A notable local basketball team is twice European Champions Cup finalist Lukoil Akademik”）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 5. soccer-milan-italy — Milan, Italy

**新题干 EN**
> This city is home to the Rossoneri and hosted the opening match of the 1990 World Cup, where Cameroon beat Argentina.

**新题干 ZH**
> 这座城市是红黑军团主场，并承办了1990年世界杯揭幕战，喀麦隆在那场比赛中击败阿根廷。

**新故事 EN**
> At San Siro in Milan, Cameroon beat defending champions Argentina 1–0 in the opening match of the 1990 World Cup.

**新故事 ZH**
> 1990年世界杯揭幕战在米兰圣西罗举行，喀麦隆以1比0击败卫冕冠军阿根廷。

依据：`1990 FIFA World Cup`（Cameroon 的揭幕战在 Milan，爆冷击败阿根廷）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 6. soccer-munich-germany — Munich, Germany

**新题干 EN**
> This city is home to Germany's most successful football club and hosted the opening match of the 2006 World Cup.

**新题干 ZH**
> 这座城市是德国最成功足球俱乐部的主场，并承办了2006年世界杯揭幕战。

**新故事 EN**
> Munich's Allianz Arena hosted the opening match of the 2006 World Cup, where Germany beat Costa Rica 4–2.

**新故事 ZH**
> 慕尼黑安联球场承办了2006年世界杯揭幕战，德国队以4比2击败哥斯达黎加。

依据：`2006 FIFA World Cup`（Allianz Arena 为慕尼黑赛场；Lahm 在揭幕战对哥斯达黎加第 5 分钟破门）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 7. soccer-buenos-aires-argentina — Buenos Aires, Argentina

**新题干 EN**
> This city is home to Boca Juniors, the blue-and-yellow club that has won six Copa Libertadores titles.

**新题干 ZH**
> 这座城市是博卡青年主场，这支蓝黄球队曾六夺南美解放者杯。

**新故事 EN**
> Boca Juniors, based in Buenos Aires, was founded in 1905 and has won the Copa Libertadores six times; its home ground is La Bombonera.

**新故事 ZH**
> 总部位于布宜诺斯艾利斯的博卡青年成立于1905年，曾六次夺得南美解放者杯，主场为糖果盒球场（La Bombonera）。

依据：`Boca Juniors`（1905 成立；Copa Libertadores 6 次：1977/78/2000/01/03/07；La Bombonera）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 8. soccer-sarajevo-bosnia-and-herzegovina — Sarajevo, Bosnia and Herzegovina

**新题干 EN**
> This capital was besieged for 1,425 days during the 1992–95 war, and its club won the 1967 Yugoslav First League.

**新题干 ZH**
> 这座首都在1992–95年战争中遭围困1425天，其俱乐部曾夺得1967年南斯拉夫甲级联赛冠军。

**新故事 EN**
> The siege of Sarajevo lasted 1,425 days from April 1992 to February 1996; FK Sarajevo won its first Yugoslav First League title in 1967.

**新故事 ZH**
> 萨拉热窝围城战从1992年4月持续到1996年2月，共1425天；FK萨拉热窝于1967年夺得队史首个南斯拉夫甲级联赛冠军。

依据：`FK Sarajevo`（1966–67 赛季首夺南斯拉夫甲级联赛冠军；1967 年杯赛决赛负于 Hajduk Split）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 9. soccer-algiers-algeria — Algiers, Algeria

**新题干 EN**
> This capital is home to MC Alger and CR Belouizdad, two of Algeria's most popular football clubs.

**新题干 ZH**
> 这座首都是MC阿尔及尔和CR贝卢伊兹达德的主场，这两支球队是阿尔及利亚最受欢迎的俱乐部。

**新故事 EN**
> Algiers is home to MC Alger and CR Belouizdad, two of the country's most popular clubs; the city hosted the 1990 African Cup of Nations.

**新故事 ZH**
> 阿尔及尔是MC阿尔及尔和CR贝卢伊兹达德的主场，这两支球队是阿尔及利亚最受欢迎的俱乐部；该市还承办了1990年非洲国家杯。

依据：`Algiers`（Hussein Dey 为 MCA/CRB 中心，“the most popular ones in the country”；1990 African Cup of Nations）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 10. golf-ballybunion-ireland — Ballybunion, Ireland

**新题干 EN**
> This town's seaside links hosted the 2000 Irish Open.

**新题干 ZH**
> 这座小镇的海滨林克斯球场曾承办2000年爱尔兰公开赛。

**新故事 EN**
> Ballybunion Golf Club was founded in 1893; its Old Course hosted the 2000 Irish Open and the Palmer Cup in 2004.

**新故事 ZH**
> 巴利布尼恩高尔夫俱乐部成立于1893年，其老球场承办了2000年爱尔兰公开赛和2004年帕尔默杯。

依据：`Ballybunion`（俱乐部 1893 成立；2000 Murphy's Irish Open、2004 Palmer Cup）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 11. golf-hazeltine-minnesota — Hazeltine, Minnesota

**新题干 EN**
> The course that hosted the 1970 and 1991 US Opens and the 2016 Ryder Cup is located here in Minnesota.

**新题干 ZH**
> 这座明尼苏达城市的球场举办过1970年和1991年美国公开赛，以及2016年莱德杯。

**新故事 EN**
> Hazeltine National Golf Club opened in 1962; it has hosted the U.S. Open in 1970 and 1991, the PGA Championship in 2002 and 2009, and the Ryder Cup in 2016.

**新故事 ZH**
> 黑泽尔廷国家高尔夫俱乐部于1962年开放，曾举办1970年和1991年美国公开赛、2002年和2009年PGA锦标赛，以及2016年莱德杯。

依据：`Hazeltine National Golf Club`（赛事表：US Open 1970/1991；PGA 2002/2009；Ryder Cup 2016；1962 开放）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 12. golf-martha-s-vineyard-massachusetts — Martha's Vineyard, Massachusetts

**新题干 EN**
> This Massachusetts island is home to the Vineyard Golf Club, which opened in 2002 and uses organic turf management.

**新题干 ZH**
> 这座马萨诸塞海岛拥有葡萄园高尔夫俱乐部，该球场于2002年开业，采用有机草坪管理。

**新故事 EN**
> The Vineyard Golf Club opened on Martha's Vineyard in 2002 and is the only U.S. golf course that uses organic turf management, with no synthetic pesticides, fertilizers or herbicides.

**新故事 ZH**
> 葡萄园高尔夫俱乐部于2002年在玛莎葡萄园岛开业，是美国唯一采用有机草坪管理、不使用合成农药、化肥和除草剂的球场。

依据：`Vineyard Golf Club`（2002 开业；美国唯一有机草坪管理球场）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 13. golf-dornbirn-austria — Dornbirn, Austria

**新题干 EN**
> This western Alpine town is the birthplace of Manuel Trappel, the first Austrian to win the European Amateur.

**新题干 ZH**
> 这个阿尔卑斯西部小镇是曼努埃尔·特拉佩尔的出生地，他是首位赢得欧洲业余锦标赛的奥地利人。

**新故事 EN**
> Manuel Trappel was born in Dornbirn in 1989; he won the 2011 European Amateur and played in the 2012 Open Championship.

**新故事 ZH**
> 曼努埃尔·特拉佩尔1989年出生于多恩比恩，2011年赢得欧洲业余锦标赛，并参加了2012年英国公开赛。

依据：`Manuel Trappel`（生于 Dornbirn；2011 首位奥地利欧洲业余冠军；2012 Open 参赛）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 14. golf-congressional-country-club-maryland — Congressional Country Club, Maryland

**新题干 EN**
> This club has hosted three U.S. Opens, most recently in 2011.

**新题干 ZH**
> 这家俱乐部曾举办三届美国公开赛，最近一次是2011年。

**新故事 EN**
> Congressional Country Club hosted the U.S. Open in 1964, 1997 and 2011; Rory McIlroy won the 2011 edition at 16 under par.

**新故事 ZH**
> 国会乡村俱乐部曾于1964、1997和2011年举办美国公开赛；2011年，罗里·麦克罗伊以低于标准杆16杆夺冠。

依据：`Congressional Country Club`（US Open 1964/1997/2011；2011 McIlroy 268/−16）。改动字段：`prompt`、`promptZh`、`story`、`storyZh`。

### 14 题建议来源

合并时把 `sources` 换成对应文章，`status` 先保持 `unverified`，二次核对后再改 `verified`。

| id | 建议来源 |
|---|---|
| nfl-charlotte-north-carolina | `https://en.wikipedia.org/wiki/Carolina_Panthers` |
| mlb-san-francisco-california | `https://en.wikipedia.org/wiki/San_Francisco_Giants` |
| mlb-seattle-washington-2 | `https://en.wikipedia.org/wiki/1995_American_League_Division_Series` |
| nba-sofia-bulgaria | `https://en.wikipedia.org/wiki/Sofia` |
| soccer-milan-italy | `https://en.wikipedia.org/wiki/1990_FIFA_World_Cup` |
| soccer-munich-germany | `https://en.wikipedia.org/wiki/2006_FIFA_World_Cup` |
| soccer-buenos-aires-argentina | `https://en.wikipedia.org/wiki/Boca_Juniors` |
| soccer-sarajevo-bosnia-and-herzegovina | `https://en.wikipedia.org/wiki/FK_Sarajevo` |
| soccer-algiers-algeria | `https://en.wikipedia.org/wiki/Algiers` |
| golf-ballybunion-ireland | `https://en.wikipedia.org/wiki/Ballybunion` |
| golf-hazeltine-minnesota | `https://en.wikipedia.org/wiki/Hazeltine_National_Golf_Club` |
| golf-martha-s-vineyard-massachusetts | `https://en.wikipedia.org/wiki/Vineyard_Golf_Club` |
| golf-dornbirn-austria | `https://en.wikipedia.org/wiki/Manuel_Trappel` |
| golf-congressional-country-club-maryland | `https://en.wikipedia.org/wiki/Congressional_Country_Club` |

### 14 题逐条核对记录

| id | 核对到的关键事实 | 缓存文章 |
|---|---|---|
| nfl-charlotte-north-carolina | Panthers 1995 年入队；主场 Bank of America Stadium | `Charlotte, North Carolina` |
| mlb-san-francisco-california | 2010/2012/2014 三次世界大赛冠军；队史共 8 座 | `San Francisco Giants` |
| mlb-seattle-washington-2 | 1995 ALDS 第五场，Edgar Martínez 第 11 局两分二垒安打，Griffey 从一垒得分，称为 “The Double” | `1995 American League Division Series` |
| nba-sofia-bulgaria | Lukoil Academic 两次欧洲冠军杯决赛 | `Sofia` |
| soccer-milan-italy | 1990 揭幕战在米兰；喀麦隆 1–0 阿根廷 | `1990 FIFA World Cup` |
| soccer-munich-germany | 安联球场办 2006 揭幕战；德国 4–2 哥斯达黎加；拜仁是德国最成功俱乐部 | `2006 FIFA World Cup`、`Munich` |
| soccer-buenos-aires-argentina | 博卡 1905 成立；6 次解放者杯；主场 La Bombonera | `Boca Juniors` |
| soccer-sarajevo-bosnia-and-herzegovina | 围城 1,425 天（1992-04 至 1996-02）；FK Sarajevo 1966–67 首夺南斯拉夫甲级联赛 | `Sarajevo`、`FK Sarajevo` |
| soccer-algiers-algeria | MCA/CRB 为全国最受欢迎俱乐部；1990 非洲国家杯在阿尔及尔举行 | `Algiers` |
| golf-ballybunion-ireland | 俱乐部 1893 成立；2000 爱尔兰公开赛、2004 帕尔默杯 | `Ballybunion` |
| golf-hazeltine-minnesota | 1962 开放；US Open 1970/1991；PGA 2002/2009；Ryder 2016 | `Hazeltine National Golf Club` |
| golf-martha-s-vineyard-massachusetts | Vineyard GC 2002 开业；美国唯一有机草坪管理球场 | `Vineyard Golf Club` |
| golf-dornbirn-austria | Trappel 生于 Dornbirn（1989）；2011 首位奥地利欧洲业余冠军；2012 英国公开赛 | `Manuel Trappel` |
| golf-congressional-country-club-maryland | US Open 1964/1997/2011；2011 McIlroy 268（−16） | `Congressional Country Club` |

---

## 二、4 题删改方案

### A. soccer-netherlands-2 — 现答案 “Narrow, Netherlands”

**问题**：荷兰没有 “Narrow” 这个城市；Total Football 与阿姆斯特丹 Ajax、Rinus Michels 相关；John Langenus 是裁判，不是教师。整题前提不成立。

**方案 A（推荐，保留题位；已按此合并）**
- `answer`: `Rotterdam, Netherlands`
- `lat`: `51.9244`，`lng`: `4.4777`
- `prompt`: `This Dutch city is home to Feyenoord, the first Dutch club to win the European Cup.`
- `promptZh`: `这座荷兰城市是费耶诺德的主场，费耶诺德是首支赢得欧洲冠军杯的荷兰俱乐部。`
- `story`: `Feyenoord of Rotterdam won the 1969–70 European Cup, beating Celtic in the final, to become the first Dutch club to lift the trophy.`
- `storyZh`: `鹿特丹的费耶诺德在1969–70赛季欧洲冠军杯决赛中击败凯尔特人，成为首支捧起该奖杯的荷兰俱乐部。`
- `sources`: 换成 `Wikipedia: UEFA Champions League`（`https://en.wikipedia.org/wiki/UEFA_Champions_League`）
- 依据：`UEFA Champions League`（1969–70 赛季 Feyenoord 成为首支荷兰欧洲冠军杯得主，决赛胜 Celtic）。
- 影响：`id` 不变，`scope: world`，无需 `viewLat/viewLng`。
- 注：原推荐 Amsterdam/Ajax 与现有 `soccer-netherlands-1`（“Ajax dynasty of the 1970s”）答案和事实都重复，故改用 Rotterdam/Feyenoord；仍保留 500 题。

**方案 B（删题）**：直接删除该题，题库从 500 变 499；若必须保持 500，需另补一道荷兰题。不推荐，因为方案 A 的事实很稳。

### B. nba-golden-valley-minnesota — 现答案 “Golden Valley, Minnesota”

**问题**：Timberwolves 主场是 Minneapolis 的 Target Center；Golden Valley 只是 2017 年启用的训练馆所在地。题干“这支球队与这座城市相关”容易误导。

**方案 A（推荐，改答案）**
- `answer`: `Minneapolis, Minnesota`
- `lat`: `44.9778`，`lng`: `-93.2650`
- `prompt`: `This city is home to the Timberwolves, who joined the NBA in 1989.`
- `promptZh`: `这座城市是森林狼队主场，球队于1989年加入NBA。`
- `story`: `The Minnesota Timberwolves joined the NBA in 1989 and play at Target Center in Minneapolis.`
- `storyZh`: `明尼苏达森林狼队于1989年加入NBA，主场为明尼阿波利斯的标靶中心。`
- `sources`: 换成 `Wikipedia: Minnesota Timberwolves`（`https://en.wikipedia.org/wiki/Minnesota_Timberwolves`）
- 现有 `viewLat: 39.9419 / viewLng: -94.3885` 距明尼阿波利斯约 600 km，可保留。
- 依据：`Minnesota Timberwolves`（founded 1989；arena Target Center；location Minneapolis）。

**方案 B（保留 Golden Valley，改问训练馆）**
- `prompt`: `This city is home to the Timberwolves' training facility, which opened in 2017.`
- 保留 `answer: Golden Valley, Minnesota`
- 缺点：缓存里没有 Golden Valley 训练馆的正文支撑，需要另补来源；题目也变弱。推荐 A。

### C. soccer-minsk-belarus — 现答案 “Minsk, Belarus”

**问题**：BATE 在 Borisov（Barysaw），不在 Minsk；连胜是 13 次（2006–2018），不是 17。

**方案 A（推荐，保留 Minsk，改问 Dinamo Minsk）**
- `prompt`: `This city is home to Dinamo Minsk, which won the 1982 Soviet Top League and has nine Belarusian league titles.`
- `promptZh`: `这座城市是明斯克迪纳摩主场，球队曾夺得1982年苏联顶级联赛冠军，并九次赢得白俄罗斯联赛冠军。`
- `story`: `Dinamo Minsk was founded in 1927, won the Soviet Top League in 1982, and has won nine Belarusian Premier League titles.`
- `storyZh`: `明斯克迪纳摩成立于1927年，1982年夺得苏联顶级联赛冠军，并九次赢得白俄罗斯超级联赛冠军。`
- `sources`: 换成 `Wikipedia: FC Dinamo Minsk`（`https://en.wikipedia.org/wiki/FC_Dinamo_Minsk`）
- 依据：`FC Dinamo Minsk`（1927 成立；1982 苏联冠军；9 次白俄联赛冠军）。
- 优点：答案、坐标、`id` 都不动，事实有缓存正文支撑。

**方案 B（保留 BATE，改答案到 Borisov）**
- `answer`: `Borisov, Belarus`；`lat`: `54.2279`，`lng`: `28.5053`
- `prompt`: `This city is home to BATE Borisov, which won 13 consecutive Belarusian league titles from 2006 to 2018.`
- 缺点：缓存里没有 BATE/Borisov 正文，需要另抓来源；改动面更大。推荐 A。

### D. golf-valhalla-kentucky — 现答案 “Valhalla, Kentucky”

**问题**：Valhalla 是 Louisville 的一家俱乐部，不是城市；PGA 是 4 次（1996/2000/2014/2024），不是 6 次；Nicklaus 设计球场，没在 1998/2008 赢 PGA。

**方案 A（推荐，改答案到 Louisville）**
- `answer`: `Louisville, Kentucky`
- `lat`: `38.2527`，`lng`: `-85.7585`
- `prompt`: `This city is home to Valhalla Golf Club, which has hosted the PGA Championship four times.`
- `promptZh`: `这座城市拥有瓦尔哈拉高尔夫俱乐部，该俱乐部曾四次承办PGA锦标赛。`
- `story`: `Valhalla Golf Club, designed by Jack Nicklaus, opened in 1986 and has hosted the PGA Championship in 1996, 2000, 2014 and 2024.`
- `storyZh`: `瓦尔哈拉高尔夫俱乐部由杰克·尼克劳斯设计，1986年开业，曾在1996、2000、2014和2024年承办PGA锦标赛。`
- `sources`: 换成 `Wikipedia: Valhalla Golf Club`（`https://en.wikipedia.org/wiki/Valhalla_Golf_Club`）
- 现有 `viewLat: 44.8432 / viewLng: -93.7577` 距路易斯维尔很远，可保留。
- 依据：`Valhalla Golf Club`（Louisville；Nicklaus 设计；1986 开业；PGA 1996/2000/2014/2024）。

**方案 B（保留答案字符串，改 scope 为俱乐部）**
- 不推荐：`answer` 是地名，题库按地名计分；把俱乐部当城市会破坏坐标语义。

---

## 三、12 处已写回清单（供复核）

| id | 改动 |
|---|---|
| soccer-korea-1 | `Yokohama Stadium` → `International Stadium Yokohama`（中英文同步） |
| nfl-pittsburgh-pennsylvania | 第六冠：Super Bowl LVI（2024）→ XLIII（2009-02-01，27–23 胜红雀） |
| nhl-pittsburgh-pennsylvania | 1991 决赛：横扫零失球 → 六场 4–2 胜北星；故事全明星 1991/1992 → 1990 |
| nhl-columbus-ohio | 去掉 “newest”；“1999 年接纳” → 1997-06-25 宣布、2000 开赛 |
| nhl-helsinki-finland | “1952/2022 冰球世锦赛” → 1952 夏奥 + 2022 冰球世锦赛（赫尔辛基/坦佩雷） |
| soccer-italy | 39 年 → 44 年 |
| soccer-rome-italy-2 | Matthäus → Andreas Brehme |
| soccer-abidjan-cote-d-ivoire | 1947 → 1948 |
| golf-bethpage-new-york | 五次 US Open（2002–2019）→ 2002、2009 两届；伍兹 24 岁 → 26 岁 |
| tennis-london-england | “2011 起、之后上海” → 2009–2020、2021 移师都灵 |
| mlb-san-juan-puerto-rico | UNESCO 故事 → 2006/2009/2013 WBC + 2010 MLB San Juan Series |
| soccer-bangkok-thailand | Muangthong/亚冠半决赛 → Police Tero/2002–03 亚冠决赛；“2023 UNESCO” → 1782 年迁都 |

## 四、合并记录

1. 14 题已按块写入 `questions.json`（`prompt`/`promptZh`/`story`/`storyZh`），`sources` 指向对应文章，状态保持 `unverified`。
2. 4 题已按推荐方案改 `answer`/`lat`/`lng`/`prompt`/`story`/`sources`；Minneapolis、Louisville 的 `viewLat/viewLng` 距答案均 >50 km，保留原值。
3. `node scripts/validate-bank.cjs` 通过，0 error。
4. 已抽查 4 题改答案后的地图落点与 `scope`。
