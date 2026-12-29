// daily/run.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";

// ../qiutan-members/lib/teams.js
var clubs = [
  // 英超
  ["伯恩茅斯", "AFC Bournemouth", "Bournemouth"],
  ["阿森纳", "Arsenal"],
  ["阿斯顿维拉", "Aston Villa"],
  ["布伦特福德", "Brentford"],
  ["布莱顿", "Brighton & Hove Albion", "Brighton"],
  ["切尔西", "Chelsea"],
  ["考文垂", "Coventry City", "Coventry"],
  ["水晶宫", "Crystal Palace"],
  ["埃弗顿", "Everton"],
  ["富勒姆", "Fulham"],
  ["赫尔城", "Hull City AFC", "Hull City", "Hull"],
  ["伊普斯维奇", "Ipswich Town", "Ipswich"],
  ["利兹联", "Leeds United", "Leeds Utd", "Leeds"],
  ["利物浦", "Liverpool"],
  ["曼城", "Manchester City", "Man City"],
  ["曼联", "Manchester United", "Manchester Utd", "Man United", "Man Utd"],
  ["纽卡斯尔联", "Newcastle United", "Newcastle Utd", "Newcastle"],
  ["诺丁汉森林", "Nottingham Forest", "Nott'm Forest", "Notts Forest", "Nott Forest"],
  ["桑德兰", "Sunderland AFC", "Sunderland"],
  ["热刺", "Tottenham Hotspur", "Tottenham", "Spurs"],
  // 西甲
  ["毕尔巴鄂竞技", "Athletic Club", "Athletic Bilbao", "Athletic Club Bilbao"],
  ["奥萨苏纳", "CA Osasuna", "Osasuna"],
  ["马德里竞技", "Club Atlético de Madrid", "Atlético de Madrid", "Atlético Madrid", "Atleti", "At. Madrid"],
  ["阿拉维斯", "Deportivo Alavés", "Alavés"],
  ["埃尔切", "Elche CF", "Elche"],
  ["巴塞罗那", "Barcelona", "Barça"],
  ["赫塔菲", "Getafe CF", "Getafe"],
  ["莱万特", "Levante UD", "Levante"],
  ["马拉加", "Málaga CF", "Málaga"],
  ["塞尔塔", "RC Celta de Vigo", "Celta de Vigo", "Celta Vigo", "RC Celta", "Celta"],
  ["拉科鲁尼亚", "RC Deportivo La Coruña", "Deportivo La Coruña", "Deportivo de La Coruña", "Deportivo", "RC Deportivo"],
  ["西班牙人", "RCD Espanyol de Barcelona", "RCD Espanyol", "Espanyol"],
  ["巴列卡诺", "Rayo Vallecano de Madrid", "Rayo Vallecano"],
  ["皇家贝蒂斯", "Real Betis Balompié", "Real Betis", "Betis"],
  ["皇家马德里", "Real Madrid CF", "Real Madrid"],
  ["桑坦德竞技", "Real Racing Club de Santander", "Real Racing Club", "Racing de Santander", "Racing Santander", "R. Racing Club"],
  ["皇家社会", "Real Sociedad de Fútbol", "Real Sociedad"],
  ["塞维利亚", "Sevilla"],
  ["瓦伦西亚", "Valencia CF", "Valencia"],
  ["比利亚雷亚尔", "Villarreal CF", "Villarreal"],
  // 意甲
  ["AC米兰", "AC Milan", "Milan"],
  ["蒙扎", "AC Monza", "Monza"],
  ["佛罗伦萨", "ACF Fiorentina", "Fiorentina"],
  ["罗马", "AS Roma", "Roma"],
  ["亚特兰大", "Atalanta BC", "Atalanta"],
  ["博洛尼亚", "Bologna FC 1909", "Bologna"],
  ["卡利亚里", "Cagliari Calcio", "Cagliari"],
  ["科莫", "Como 1907", "Como"],
  ["国际米兰", "Internazionale Milano", "Internazionale", "Inter Milan", "Inter Milano", "Inter"],
  ["弗罗西诺内", "Frosinone Calcio", "Frosinone"],
  ["热那亚", "Genoa CFC", "Genoa"],
  ["尤文图斯", "Juventus", "Juve"],
  ["帕尔马", "Parma Calcio 1913", "Parma Calcio", "Parma"],
  ["拉齐奥", "SS Lazio", "Lazio"],
  ["那不勒斯", "SSC Napoli", "Napoli"],
  ["都灵", "Torino"],
  ["莱切", "US Lecce", "Lecce"],
  ["萨索洛", "US Sassuolo Calcio", "Sassuolo Calcio", "Sassuolo"],
  ["乌迪内斯", "Udinese Calcio", "Udinese"],
  ["威尼斯", "Venezia"],
  // 德甲
  ["科隆", "1. FC Köln", "Köln", "Cologne", "1. FC Cologne", "Koeln"],
  ["柏林联合", "1. FC Union Berlin", "Union Berlin"],
  ["美因茨", "1. FSV Mainz 05", "FSV Mainz 05", "Mainz 05", "Mainz"],
  ["勒沃库森", "Bayer 04 Leverkusen", "Bayer Leverkusen", "Leverkusen"],
  ["多特蒙德", "Borussia Dortmund", "Dortmund", "BVB"],
  ["门兴格拉德巴赫", "Borussia Mönchengladbach", "Borussia Moenchengladbach", "Borussia M'gladbach", "Mönchengladbach", "Gladbach"],
  ["法兰克福", "Eintracht Frankfurt", "Frankfurt"],
  ["奥格斯堡", "Augsburg"],
  ["拜仁慕尼黑", "Bayern München", "Bayern Muenchen", "Bayern Munich", "Bayern"],
  ["沙尔克04", "Schalke 04", "Schalke"],
  ["汉堡", "Hamburger SV", "Hamburg", "HSV"],
  ["RB莱比锡", "RB Leipzig", "Leipzig"],
  ["弗赖堡", "SC Freiburg", "Sport-Club Freiburg", "Freiburg"],
  ["帕德博恩", "SC Paderborn 07", "SC Paderborn", "Paderborn 07", "Paderborn"],
  ["埃尔弗斯贝格", "SV 07 Elversberg", "SV Elversberg", "Elversberg"],
  ["云达不来梅", "SV Werder Bremen", "Werder Bremen", "Bremen"],
  ["霍芬海姆", "TSG 1899 Hoffenheim", "TSG Hoffenheim", "1899 Hoffenheim", "Hoffenheim"],
  ["斯图加特", "VfB Stuttgart", "Stuttgart"],
  // 法甲
  ["欧塞尔", "AJ Auxerre", "Auxerre"],
  ["摩纳哥", "AS Monaco", "Monaco"],
  ["昂热", "Angers SCO", "SCO Angers", "Angers"],
  ["特鲁瓦", "ES Troyes AC", "ESTAC Troyes", "Troyes"],
  ["洛里昂", "Lorient"],
  ["勒阿弗尔", "Le Havre AC", "Havre Athletic Club", "Le Havre", "Havre AC"],
  ["勒芒", "Le Mans"],
  ["里尔", "Lille OSC", "LOSC Lille", "Lille", "LOSC"],
  ["尼斯", "OGC Nice", "Nice"],
  ["里昂", "Olympique Lyonnais", "Lyon"],
  ["马赛", "Olympique de Marseille", "Marseille"],
  ["巴黎FC", "Paris FC"],
  ["巴黎圣日耳曼", "Paris Saint-Germain", "Paris SG", "PSG"],
  ["斯特拉斯堡", "RC Strasbourg Alsace", "RC Strasbourg", "Strasbourg"],
  ["朗斯", "Racing Club de Lens", "RC Lens", "Lens"],
  ["布雷斯特", "Stade Brestois 29", "Stade Brestois", "Brest"],
  ["雷恩", "Stade Rennais FC 1901", "Stade Rennais", "Rennes"],
  ["图卢兹", "Toulouse"],
  // 中超
  ["北京国安", "Beijing Guoan", "Beijing Guoan Football Club"],
  ["成都蓉城", "Chengdu Rongcheng", "Chengdu Better City"],
  ["重庆铜梁龙", "Chongqing Tonglianglong", "Chongqing Tongliang Dragon"],
  ["大连英博", "Dalian Yingbo", "Dalian Young Boy"],
  ["河南队", "Henan", "Henan Songshan Longmen", "Henan Jianye"],
  ["辽宁铁人", "Liaoning Tieren", "Liaoning Iron Man", "Liaoning Shenyang Urban"],
  ["青岛海牛", "Qingdao Hainiu", "Qingdao Jonoon"],
  ["青岛西海岸", "Qingdao West Coast", "Qingdao Xihai'an"],
  ["山东泰山", "Shandong Taishan", "Shandong Luneng Taishan", "Shandong Luneng"],
  ["上海海港", "Shanghai Port", "Shanghai SIPG"],
  ["上海申花", "Shanghai Shenhua", "Shanghai Greenland Shenhua"],
  ["深圳新鹏城", "Shenzhen Peng City", "Shenzhen Xinpengcheng", "Sichuan Jiuniu"],
  ["天津津门虎", "Tianjin Jinmen Tiger", "Tianjin Jinmen Tigers", "Tianjin Teda"],
  ["武汉三镇", "Wuhan Three Towns"],
  ["云南玉昆", "Yunnan Yukun"],
  ["浙江队", "Zhejiang", "Zhejiang Professional", "Zhejiang Greentown", "Hangzhou Greentown"],
  // 葡萄牙超级联赛
  ["本菲卡", "SL Benfica", "Benfica"],
  ["葡萄牙体育", "Sporting CP", "Sporting Lisbon", "Sporting Clube de Portugal"],
  ["波尔图", "FC Porto", "Porto"],
  ["布拉加", "SC Braga", "Braga", "Sporting Braga"],
  ["吉马良斯", "Vitória SC", "Vitória Guimarães", "Guimaraes", "Vitoria de Guimaraes"],
  ["里奥阿维", "Rio Ave FC", "Rio Ave"],
  ["莫雷拉人", "Moreirense FC", "Moreirense"],
  ["法马利康", "FC Famalicão", "Famalicão"],
  ["埃斯托里尔", "Estoril Praia", "Estoril"],
  ["圣克拉拉", "Santa Clara", "CD Santa Clara"],
  ["吉尔维森特", "Gil Vicente FC", "Gil Vicente"],
  ["阿罗卡", "FC Arouca", "Arouca"],
  ["马德拉国民", "CD Nacional", "Nacional", "Nacional Madeira"],
  ["卡萨皮亚", "Casa Pia AC", "Casa Pia"],
  ["阿马多拉之星", "Estrela Amadora", "Estrela da Amadora", "Estrela"],
  ["阿尔韦卡", "FC Alverca", "Alverca"],
  ["马里迪莫", "Marítimo M.", "Maritimo", "Maritimo Madeira"],
  ["维塞乌学院", "Académico", "Academico Viseu", "Académico de Viseu"],
  // 挪威超级联赛 • 2026、2027 赛季
  ["博德闪耀", "Bodo/Glimt", "Bodø/Glimt", "Bodo Glimt", "FK Bodø/Glimt"],
  ["维京", "Viking FK", "Viking"],
  ["特罗姆瑟", "Tromso", "Tromsø", "Tromsø IL"],
  ["布兰", "SK Brann", "Brann"],
  ["莫尔德", "Molde", "Molde FK"],
  ["罗森博格", "Rosenborg", "Rosenborg BK"],
  ["利勒斯特罗姆", "Lillestrom", "Lillestrøm", "Lillestrøm SK"],
  ["克里斯蒂安松", "Kristiansund BK", "Kristiansund"],
  ["汉坎", "Hamarkameratene", "HamKam", "Ham-Kam"],
  ["瓦勒伦加", "Vålerenga", "Valerenga", "Vålerenga Fotball"],
  ["奥斯陆KFUM", "KFUM Oslo", "KFUM"],
  ["桑讷菲尤尔", "Sandefjord", "Sandefjord Fotball"],
  ["萨普斯堡08", "Sarpsborg FK", "Sarpsborg 08", "Sarpsborg 08 FF", "Sarpsborg"],
  ["腓特烈斯塔", "Fredrikstad", "Fredrikstad FK"],
  ["奥勒松", "Aalesund", "Aalesunds FK"],
  ["斯达", "IK Start", "Start"],
  ["斯托姆加斯特", "Stromsgodset", "Strømsgodset"],
  ["海于格松", "Haugesund", "FK Haugesund"]
];
function normalize(name) {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/^fc\s+|\s+fc$/g, "").replace(/&/g, "and").replace(/[\s.'’\-]/g, "");
}
var names = /* @__PURE__ */ new Map();
for (const [zh, ...aliases] of clubs) {
  for (const alias of aliases) names.set(normalize(alias), zh);
}
function teamName(name) {
  return typeof name === "string" ? names.get(normalize(name)) ?? name : name;
}
function knownTeam(name) {
  return typeof name === "string" && names.has(normalize(name));
}

// ../qiutan-members/lib/data.js
var config = {
  英超: ["ENG_1_premier-league", 20],
  西甲: ["ESP_1_la-liga", 20],
  意甲: ["ITA_1_serie-a", 20],
  德甲: ["GER_1_bundesliga", 18],
  法甲: ["FRA_1_ligue-1", 18],
  中超: ["CHN_1_super-league", 16],
  葡超: ["POR_1_primeira-liga", 18],
  挪超: ["NOR_1_eliteserien", 16]
};
var leagues = Object.keys(config);
var beijing = (ms) => new Date(ms + 8 * 36e5).toISOString().slice(0, 16).replace("T", " ");
var dayKey = (ms) => beijing(ms).slice(0, 10);
var validTeam = /^[\p{L}\p{M}\d .&'’()/-]{1,75}$/u;
function matchKey(league, home, away, season = 2026) {
  const period = league === "挪超" ? String(season) : "2627";
  return config[league][0].slice(0, 3) + "-" + period + "-" + encodeURIComponent(home) + "_" + encodeURIComponent(away);
}
function toMatch(league, row) {
  if (!Array.isArray(row) || ![5, 7].includes(row.length) || !row.every((value) => typeof value === "string")) throw new Error("Invalid match");
  const [round, date, clock, one, two, a, b] = row;
  const final = row.length === 7;
  if (!/^\d{1,2}$/.test(round) || !/^202[67]-\d\d-\d\d$/.test(date) || !validTeam.test(one) || !validTeam.test(two) || final && ![a, b].every((v) => /^\d{1,2}$/.test(v))) throw new Error("Invalid data");
  const home = teamName(one), away = teamName(two);
  if (home === away || new Date(date).toISOString().slice(0, 10) !== date) throw new Error("Invalid match");
  const unknown = !final && ["", "00:00", "01:00", "23:00", "TBD"].includes(clock);
  if (!unknown && !/^([01]\d|2[0-3]):[0-5]\d$/.test(clock)) throw new Error("Invalid time");
  const kickoff = unknown ? null : Date.parse(date + "T" + clock + ":00+01:00");
  const day = unknown ? date : dayKey(kickoff);
  const id = matchKey(league, home, away, Number(date.slice(0, 4)));
  return {
    id,
    league,
    day,
    home,
    away,
    round: Number(round),
    one,
    two,
    kickoff,
    time: unknown ? "待定" : beijing(kickoff).slice(-5),
    score: final ? [+a, +b] : null
  };
}
function convert(league, rows) {
  const teams = config[league][1];
  const list = rows.map((row) => toMatch(league, row));
  const ids = new Set(list.map((m) => m.id));
  if (ids.size !== list.length) throw new Error("Duplicate fixture");
  const check2 = (season, complete) => {
    if (!season.length || season.length > teams * (teams - 1) || complete && season.length !== teams * (teams - 1) || new Set(season.flatMap((m) => [m.home, m.away])).size !== teams) throw new Error("Incomplete season");
  };
  if (league === "挪超") {
    check2(list.filter((g) => g.day.startsWith("2026")), true);
    check2(list.filter((g) => g.day.startsWith("2027")), false);
  } else check2(list, true);
  return list.sort((a, b) => a.day.localeCompare(b.day) || (a.kickoff ?? Infinity) - (b.kickoff ?? Infinity));
}

// daily/load.js
var folders = {
  英超: "ENG_1_premier-league",
  西甲: "ESP_1_la-liga",
  意甲: "ITA_1_serie-a",
  德甲: "GER_1_bundesliga",
  法甲: "FRA_1_ligue-1",
  中超: "CHN_1_super-league",
  葡超: "POR_1_primeira-liga",
  挪超: "NOR_1_eliteserien"
};
var origins = [
  "https://raw.githubusercontent.com/oladeeayo/open-matchday/master/",
  "https://cdn.jsdelivr.net/gh/oladeeayo/open-matchday@master/"
];
var corrections = /* @__PURE__ */ new Map([
  [matchKey("中超", "辽宁铁人", "上海海港"), [3, 2]],
  [matchKey("挪超", "奥勒松", "汉坎"), [2, 2]],
  [matchKey("挪超", "瓦勒伦加", "克里斯蒂安松"), [3, 1]]
]);
var statFields = "shots target fouls corners corners_1h corners_2h yellow red possession blocked_shots offsides saves passes passes_acc crosses crosses_acc xg xgot xa big_chances box_shots box_touches".split(" ");
var playerFields = "goals assists shots sot fouls_committed fouls_suffered yellow red own_goals saves goals_conceded".split(" ");
var eq = (a, b) => a?.[0] === b?.[0] && a?.[1] === b?.[1];
function check(ok, msg = "数据未通过完整性检查") {
  if (!ok) throw Error(msg);
}
function parseLine(line2) {
  const parts = [];
  let cell = "", quoted = false;
  for (let i = 0; i < line2.length; i++) {
    const ch = line2[i];
    if (ch === '"') {
      if (quoted && line2[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (ch === "," && !quoted) {
      parts.push(cell.trim());
      cell = "";
    } else cell += ch;
  }
  check(!quoted, "表格引号不完整");
  return [...parts, cell.trim()];
}
function table(text, required) {
  const [head, ...lines] = text.trim().split(/\r?\n/);
  const fields = parseLine(head);
  check(required.every((key) => fields.includes(key)) && fields.length === new Set(fields).size, "表格字段不匹配");
  return lines.filter((line2) => line2.trim()).map((line2) => {
    const row = parseLine(line2);
    check(row.length === fields.length, "表格列数不匹配");
    return Object.fromEntries(fields.map((name, i) => [name, row[i]]));
  });
}
function number(raw, max = 5e3) {
  if (typeof raw !== "string" || !/^\d+(?:\.\d+)?$/.test(raw) || Number(raw) > max) return null;
  return Number(raw);
}
function stats(row, score) {
  const pairs = {};
  for (const key of statFields) {
    const pair = ["home", "away"].map((side) => number(row[side + "_" + key], key === "possession" ? 100 : 5e3));
    if (pair.some((n) => n != null)) pairs[key] = pair;
  }
  const ht = [number(row.ht_home, score[0]), number(row.ht_away, score[1])];
  if (ht.every((n) => Number.isInteger(n))) pairs.ht = ht;
  if (pairs.possession?.every((v) => v != null) && Math.abs(pairs.possession[0] + pairs.possession[1] - 100) > 1) delete pairs.possession;
  if (eq(pairs.passes, [0, 0])) for (const k of ["passes", "passes_acc", "crosses", "crosses_acc", "offsides"]) delete pairs[k];
  for (const i of [0, 1]) {
    const a = pairs.corners_1h?.[i], b = pairs.corners_2h?.[i], c = pairs.corners?.[i];
    if (a != null && b != null && c != null && a + b !== c) pairs.corners_1h[i] = pairs.corners_2h[i] = null;
    if (pairs.shots?.[i] != null && pairs.target?.[i] > pairs.shots[i]) pairs.target[i] = null;
  }
  for (const k of ["passes", "crosses"]) if (pairs[k] && pairs[k + "_acc"]) {
    pairs[k + "_pct"] = pairs[k].map((n, i) => {
      const acc = pairs[k + "_acc"][i];
      return n && acc != null && acc <= n ? Math.round(1e3 * acc / n) / 10 : null;
    });
  }
  return Object.fromEntries(Object.entries(pairs).filter(([, v]) => v.some((n) => n != null)));
}
var joinKey = (r) => [r.date, r.home, r.away].join("|");
function groupRows(rows, keys) {
  const by = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const id = joinKey(row);
    if (!keys.has(id)) continue;
    if (!by.has(id)) by.set(id, []);
    by.get(id).push(row);
  }
  return by;
}
function goals(rows, score) {
  const events = [], tally = [0, 0];
  let previous = 0;
  for (const row of rows) {
    const minute = number(row.minute, 150);
    const next2 = [number(row.score_home, score[0]), number(row.score_away, score[1])];
    if (!minute || minute < previous || !Number.isInteger(minute) || !next2.every(Number.isInteger)) break;
    const diff = next2.map((n, i) => n - tally[i]);
    const side = eq(diff, [1, 0]) ? 0 : eq(diff, [0, 1]) ? 1 : null;
    if (side === null || row.side && row.side !== ["H", "A"][side]) break;
    const kind = row.type === "Own Goal" ? "own_goal" : row.type === "Penalty - Scored" ? "penalty" : "goal";
    events.push([minute > 90 ? "90+" + (minute - 90) : String(minute), side, kind, row.scorer?.slice(0, 100) || "", row.assist?.slice(0, 100) || null]);
    tally[side]++;
    previous = minute;
  }
  return events;
}
function roster(rows) {
  const seen = /* @__PURE__ */ new Set(), out = [];
  for (const r of rows) {
    const side = ["H", "A"].indexOf(r.side);
    const key = side + "|" + (r.player_id || r.name);
    if (side < 0 || !r.name || !["0", "1"].includes(r.starter) || seen.has(key)) continue;
    seen.add(key);
    out.push([
      side,
      r.name.slice(0, 100),
      r.position?.slice(0, 20) || "",
      Number(r.starter),
      null,
      ...playerFields.map((key2) => number(r[key2], 100)),
      null
    ]);
  }
  return out;
}
async function download(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeout ?? 15e3);
  try {
    const response = await (options.fetch ?? globalThis.fetch)(url, { signal: controller.signal, cache: "no-cache", credentials: "omit", referrerPolicy: "no-referrer" });
    check(response.ok, "来源暂不可用");
    const raw = await response.text();
    check(raw.length < 8e6 && raw.trim().length > 0, "来源文件异常");
    return raw;
  } finally {
    clearTimeout(timer);
  }
}
function fail(old, e) {
  return { ...old, error: e?.message || "来源暂不可用", stale: true };
}
var compact = ["gw", "date", "time", "home", "away"];
async function refresh(league, old, origin, summary, timestamp, options) {
  const folder = "data/" + folders[league];
  const meta = summary.leagues.find((entry) => entry.folder === folder);
  check(meta && Number.isInteger(meta.results) && Number.isInteger(meta.fixtures) && meta.results >= 0 && meta.fixtures >= 0 && !meta.errors?.length, "联赛清单缺项");
  check(timestamp >= old.checked, "来源早于已有版本");
  if (timestamp === old.checked && !old.error && old.source === "open-matchday · 每日同步" && !old.incomplete) return old;
  const req = (kind) => download(origin + folder + "/" + kind + "_2627.csv", options);
  const [final, upcoming] = await Promise.all([
    meta.results ? req("results").then((t) => table(t, [...compact, "ft_home", "ft_away"])) : [],
    meta.fixtures ? req("fixtures").then((t) => table(t, compact)) : []
  ]);
  check(final.length === meta.results && upcoming.length === meta.fixtures, "赛程或赛果与更新清单不符");
  check(!final.length || !meta.latest || final.reduce((max, row) => row.date > max ? row.date : max, "") === meta.latest, "赛果日期与更新清单不符");
  const games = convert(league, [
    ...final.map((r) => [...compact.map((k) => r[k]), r.ft_home, r.ft_away]),
    ...upcoming.map((r) => compact.map((k) => r[k]))
  ]);
  const before = new Map(old.games.map((g) => [g.id, g]));
  const current = new Map(games.map((g) => [g.id, g]));
  for (const previous of old.games) {
    const g = current.get(previous.id);
    check(g && (!previous.score || g.score), "缺少原有场次或已完赛记录");
  }
  const toDetail = /* @__PURE__ */ new Map(), details = { ...old.details };
  const byPair = new Map(final.map((r) => [[r.home, r.away].join("|"), r]));
  for (const g of games) {
    const b = before.get(g.id);
    check(knownTeam(g.one) && knownTeam(g.two), "存在尚未匹配的球队");
    if (!g.score) continue;
    const row = byPair.get([g.one, g.two].join("|"));
    check(row && g.kickoff <= timestamp, "赛果与对阵或时间不符");
    const verified = corrections.get(g.id);
    if (verified && row.date === "2026-05-29") g.score = verified.slice();
    if (b?.score && !details[g.id]) {
      check(eq(b.score, g.score) && g.day === b.day, "历史赛果发生冲突，需复核");
      continue;
    }
    toDetail.set(joinKey(row), [g, row]);
  }
  const optional = async (type, required) => {
    try {
      return groupRows(table(await req(type), ["home", "away", "date", ...required]), toDetail);
    } catch {
      return null;
    }
  };
  let incomplete = false;
  if (toDetail.size) {
    const [events, players] = await Promise.all([
      optional("goals", ["minute", "score_home", "score_away"]),
      optional("players", ["name", "side", "starter"])
    ]);
    incomplete = !events || !players;
    for (const [key, [game, row]] of toDetail) {
      const prev = details[game.id];
      const reuse = prev && prev.day === game.day && eq(prev.score, game.score) ? prev : null;
      const lines = goals(events?.get(key) || [], game.score);
      const squad = roster(players?.get(key) || []);
      const summary2 = stats(row, game.score);
      if (lines.length !== game.score[0] + game.score[1] || !squad.length) incomplete = true;
      details[game.id] = {
        day: game.day,
        score: game.score,
        stats: { ...reuse?.stats, ...summary2 },
        events: reuse?.events?.length > lines.length ? reuse.events : lines,
        players: reuse?.players?.length > squad.length ? reuse.players : squad
      };
    }
  }
  return { games, details, checked: timestamp, source: "open-matchday · 每日同步", stale: false, incomplete };
}
async function loadFeeds(previous, options = {}) {
  const target = (options.leagues ?? leagues).filter((l) => previous[l] && leagues.includes(l));
  const next2 = { ...previous }, remaining = new Set(target);
  const now2 = options.now ?? Date.now();
  for (const origin of options.origins ?? origins) {
    if (!remaining.size) break;
    let manifest, timestamp;
    try {
      manifest = JSON.parse(await download(origin + "build_summary.json", options));
      timestamp = Date.parse(manifest.generated_utc);
      check(manifest.season === "2627" && Array.isArray(manifest.leagues) && Number.isFinite(timestamp) && timestamp <= now2 + 3e5, "来源版本或时间异常");
    } catch (e) {
      for (const l of remaining) if (!next2[l].error) next2[l] = fail(previous[l], e);
      continue;
    }
    const queue = [...remaining];
    async function worker() {
      while (queue.length) {
        const league = queue.shift();
        try {
          next2[league] = await refresh(league, previous[league], origin, manifest, timestamp, options);
          remaining.delete(league);
        } catch (e) {
          next2[league] = fail(previous[league], e);
        }
      }
    }
    await Promise.all(Array.from({ length: Math.max(1, Math.min(queue.length, options.concurrency || 3)) }, worker));
  }
  return next2;
}

// records.js
var ageLimit = 72 * 36e5;
function fresh(f, now2) {
  return f && f.checked > now2 - ageLimit && f.checked <= now2 + 3e5 && !f.error && !f.stale;
}
function cutoff(g) {
  return g.kickoff - (g.league === "葡超" && !g.score ? 36e5 : 0);
}
function extra(d) {
  return [
    d.day,
    ...d.score,
    ...[0, 1].map((i) => ["shots", "target", "xg", "saves", "corners"].map((k) => d.stats[k]?.[i] ?? null)),
    [0, 1].map((i) => d.players.filter((p) => p[0] === i && p[5] > 0).map((p) => [p[1], p[5]]))
  ];
}
function compact2(r, at) {
  const { id, kickoff, created, checked, pick, percent, scores, home, away, league, day } = r;
  return { id, kickoff, created, checked, pick, percent, scores: scores.map((s) => s.label), home, away, league, day, at, range: r.corners?.range };
}
function merge(old, next2, now2 = Date.now()) {
  const feeds2 = { ...old.feeds }, book = { ...old.book };
  for (const [name, b] of Object.entries(feeds2)) {
    const f = next2?.feeds?.[name];
    if (!f || f.error || f.checked < b.checked || !Number.isSafeInteger(f.checked) || f.checked > now2 + 3e5 || !Array.isArray(f.games) || !f.details) continue;
    const games = new Map(f.games.map((g) => [g.id, g]));
    if (games.size !== f.games.length || !b.games.every((g) => games.has(g.id) && (!g.score || games.get(g.id).score))) continue;
    if (!f.games.every((g) => g.league === name && typeof g.id === "string" && typeof g.home === "string" && typeof g.away === "string" && typeof g.day === "string" && (!g.score || g.score.length === 2 && g.score.every((n) => Number.isInteger(n) && n >= 0) && g.kickoff <= f.checked))) continue;
    if (f.checked === b.checked && Object.keys(b.details).some((id) => !f.details[id] || f.details[id].events.length < b.details[id].events.length || f.details[id].players.length < b.details[id].players.length)) continue;
    feeds2[name] = f;
  }
  for (const [id, r] of Object.entries(next2?.book ?? {})) if (!book[id] && r?.id === id && r.at < r.kickoff && r.created <= r.at && r.at <= now2 && r.percent?.length === 3 && Array.isArray(r.scores)) book[id] = r;
  return { feeds: feeds2, book };
}

// model/model.js
var MIN_LEAGUE_GAMES = 20;
var MIN_TEAM_GAMES = 3;
var HISTORY_LENGTH = 8;
var PRIOR_GAMES = 4;
function recent(played, team) {
  return played.filter((m) => m.home === team || m.away === team).sort((a, b) => b.day.localeCompare(a.day)).slice(0, HISTORY_LENGTH);
}
function form(history, team) {
  return history.slice(0, 5).reverse().map((m) => {
    const margin = (m.score[0] - m.score[1]) * (m.home === team ? 1 : -1);
    return margin > 0 ? "胜" : margin < 0 ? "负" : "平";
  }).join("");
}
function strengths(history, team, means) {
  const prior = PRIOR_GAMES * (means[0] + means[1]) / 2;
  let scored = prior, conceded = prior, expectedFor = prior, expectedAgainst = prior;
  for (const m of history) {
    const side = m.home === team ? 0 : 1;
    scored += m.score[side];
    conceded += m.score[1 - side];
    expectedFor += means[side];
    expectedAgainst += means[1 - side];
  }
  return { attack: scored / expectedFor, leakage: conceded / expectedAgainst };
}
function analyze(match, allMatches) {
  const eligible = allMatches.filter((m) => m.league === match.league && m.day < match.day && Array.isArray(m.score) && m.score.length === 2 && m.score.every((n) => Number.isInteger(n) && n >= 0));
  const year = Number(match.day.slice(0, 4));
  const calendar = match.league === "挪超";
  const current = calendar ? eligible.filter((m) => m.day.startsWith(String(year))) : eligible;
  const previous = calendar && current.length < MIN_LEAGUE_GAMES;
  const played = previous ? eligible.filter((m) => m.day.startsWith(String(year - 1))) : current;
  const sample = played.length;
  const homeHistory = recent(played, match.home);
  const awayHistory = recent(played, match.away);
  const result = {
    homeForm: form(homeHistory, match.home),
    awayForm: form(awayHistory, match.away),
    homeHistory,
    awayHistory,
    sample,
    historyYear: calendar ? previous ? year - 1 : year : null,
    rates: null
  };
  if (sample < MIN_LEAGUE_GAMES || Math.min(homeHistory.length, awayHistory.length) < MIN_TEAM_GAMES) {
    return result;
  }
  const means = [0, 1].map((side) => played.reduce((sum, m) => sum + m.score[side], 0) / sample);
  if (means[0] + means[1] === 0) return result;
  const home = strengths(homeHistory, match.home, means);
  const away = strengths(awayHistory, match.away, means);
  result.rates = [means[0] * home.attack * away.leakage, means[1] * away.attack * home.leakage].map((rate) => Math.max(0.2, Math.min(4, rate)));
  return result;
}
function poisson(rate) {
  const p = [Math.exp(-rate)];
  for (let i = 1; i <= 30; i++) p.push(p[i - 1] * rate / i);
  return p;
}
function distribution(rates, rho = 0) {
  if (!rates) return null;
  const [home, away] = rates.map(poisson);
  const outcomes = [0, 0, 0];
  const scores = [];
  let over = 0, both = 0;
  const totals = [0, 0, 0];
  for (let i = 0; i < home.length; i++) {
    for (let j = 0; j < away.length; j++) {
      let adjustment = 1;
      if (i === 0 && j === 0) adjustment -= rates[0] * rates[1] * rho;
      if (i === 0 && j === 1) adjustment += rates[0] * rho;
      if (i === 1 && j === 0) adjustment += rates[1] * rho;
      if (i === 1 && j === 1) adjustment -= rho;
      const p = home[i] * away[j] * adjustment;
      if (i && j) both += p;
      totals[i + j < 2 ? 0 : i + j < 4 ? 1 : 2] += p;
      outcomes[i > j ? 0 : i === j ? 1 : 2] += p * 100;
      if (i + j >= 3) over += p;
      if (scores.length < 3 || p > scores[2].p) {
        scores.push({ label: i + " : " + j, p });
        scores.sort((a, b) => b.p - a.p);
        if (scores.length > 3) scores.pop();
      }
    }
  }
  return {
    percent: rounded(outcomes),
    scores,
    over: Math.round(over * 100),
    probabilities: outcomes.map((v) => v / 100),
    pick: outcomes.indexOf(Math.max(...outcomes)),
    btts: Math.round(both * 100),
    goals: rounded(totals.map((v) => v * 100)),
    pOver: over,
    pBoth: both
  };
}
function rounded(outcomes) {
  const percent = outcomes.map(Math.floor);
  const order = [0, 1, 2].sort((i, j) => outcomes[j] - percent[j] - (outcomes[i] - percent[i]));
  const missing = 100 - percent.reduce((a, b) => a + b);
  for (let n = 0; n < missing; n++) percent[order[n]]++;
  return percent;
}

// model/features.js
var defaults = [1.36, 12.4, 4.25, 1.36, 2.9, 5];
var scale = [1, 5, 2, 0.8, 2, 2.5];
var gap = (a, b) => (Date.parse(a) - Date.parse(b)) / 864e5;
function newState(seed) {
  return { ratings: { ...seed?.ratings }, rows: seed?.rows.slice() ?? [] };
}
function rating(state, name, day) {
  const previous = state.ratings[name];
  if (!previous) return state.rows.length >= 150 ? 1400 : 1500;
  const days = gap(day, previous[1]);
  if (days > 310) return 1400;
  return 1500 + (previous[0] - 1500) * (days > 60 ? 0.75 : 1);
}
function record(state, row) {
  const [day, h, a, hg, ag] = row;
  const home = rating(state, h, day), away = rating(state, a, day);
  const p = 1 / (1 + 10 ** ((away - home - 55) / 400));
  const change = 24 * Math.sqrt(Math.max(1, Math.min(4, Math.abs(hg - ag)))) * ((1 + Math.sign(hg - ag)) / 2 - p);
  state.ratings[h] = [home + change, day];
  state.ratings[a] = [away - change, day];
  state.rows.push(row);
  if (state.rows.length > 400) state.rows.shift();
}
function averages(rows) {
  const sum = defaults.map((v) => v * 80), counts = defaults.map(() => 80);
  for (const row of rows.slice(-300)) {
    for (const side of [0, 1]) {
      sum[0] += row[3 + side];
      counts[0]++;
      row[5 + side].forEach((v, k) => {
        if (v != null) {
          sum[k + 1] += v;
          counts[k + 1]++;
        }
      });
    }
  }
  return sum.map((s, i) => s / counts[i]);
}
function line(history) {
  let w = 0, d = 0, l = 0, gf = 0, ga = 0;
  for (const { row, side } of history) {
    const f = row[3 + side], a = row[4 - side];
    if (f > a) w++;
    else if (f === a) d++;
    else l++;
    gf += f;
    ga += a;
  }
  return { n: history.length, w, d, l, gf, ga };
}
function profile(state, name, venue, day, mean, mask) {
  const history = state.rows.filter((r) => r[1] === name || r[2] === name).reverse().map((row) => ({ row, side: row[1] === name ? 0 : 1 }));
  const atVenue = history.filter((m) => m.side === venue).slice(0, 10);
  const recent2 = history.slice(0, 10);
  const rest = history.length ? gap(day, history[0].row[0]) : null;
  const elo = rating(state, name, day);
  const form2 = [5, 10, 20].map((n) => line(history.slice(0, n)));
  function metric(sample, index, opposition) {
    let n = 0, sum = 0;
    for (const m of sample) {
      const s = opposition ? 1 - m.side : m.side;
      const v = index === 0 ? m.row[3 + s] : m.row[5 + s][index - 1];
      if (v != null) {
        n++;
        sum += v;
      }
    }
    return { avg: n ? sum / n : null, feature: (sum - n * mean[index]) / (n + 4) / scale[index] };
  }
  const stats2 = [1, 2, 3, 4, 5].map((i) => metric(recent2, i, false).avg);
  const scoring = /* @__PURE__ */ new Map();
  for (const { row, side } of recent2) {
    for (const [player, n] of row[7]?.[side] ?? []) scoring.set(player, (scoring.get(player) ?? 0) + n);
  }
  const leader = [...scoring].sort((a, b) => b[1] - a[1])[0];
  const features = [Math.log(Math.max(2, Math.min(10, rest ?? 7)) / 7), rest != null && rest <= 3 ? 1 : 0];
  for (const opposition of [false, true]) {
    for (const sample of [history.slice(0, 5), recent2, history.slice(0, 20), atVenue]) {
      features.push(metric(sample, 0, opposition).feature);
    }
    for (const index of [1, 2, 3, 4, 5]) {
      features.push(mask === 2 || mask === 1 && index === 3 ? 0 : metric(recent2, index, opposition).feature);
    }
  }
  const [shots, target, xg, saves, corners] = stats2;
  return { features, history, info: {
    elo,
    rest,
    form: form2,
    venue: line(atVenue),
    shots,
    target,
    xg,
    saves,
    corners,
    leader: leader ? { name: leader[0], goals: leader[1] } : null
  } };
}
function inputs(state, day, home, away, mask = 0) {
  const mean = averages(state.rows);
  const profiles = [home, away].map((name, i) => profile(state, name, i, day, mean, mask));
  const h2h = line(profiles[0].history.filter((m) => m.row[2 - m.side] === away).slice(0, 5));
  const teams = profiles.map((p) => p.info);
  const vectors = [0, 1].map((i) => {
    const sign = i === 0 ? 1 : -1;
    return [
      1,
      sign * 0.5,
      sign * (teams[0].elo - teams[1].elo) / 300,
      Math.log(mean[0] / defaults[0]),
      Math.log(mean[5] / defaults[5]),
      sign * (h2h.gf - h2h.ga) / (4 + h2h.n),
      ...profiles[i].features,
      ...profiles[1 - i].features
    ];
  });
  const cornerRecords = /* @__PURE__ */ new Set();
  const counts = profiles.map((p) => p.history.slice(0, 10).filter((m) => {
    if (m.row[5][4] == null || m.row[6][4] == null) return false;
    cornerRecords.add(m.row);
    return true;
  }).length);
  return { teams, h2h, vectors, cornerCount: Math.min(...counts) >= 3 ? cornerRecords.size : 0 };
}

// live.js
function verify(f, requested, now2 = Date.now()) {
  const g = f?.games.find((x) => x.id === requested.id);
  if (!g || g.score || !g.kickoff || cutoff(g) <= now2 || g.kickoff !== requested.kickoff || requested.checked && requested.checked !== f.checked || !fresh(f, now2))
    throw Error("赛程已变化、已到截止时间或数据过期，本次未扣币。请刷新后再试。");
  return g;
}
var clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
function dynamic(g, f, base2, anchor, stats2) {
  const state = newState();
  for (const m of f.games) {
    if (m.day >= g.day || !m.score) continue;
    const d = f.details[m.id], empty = [null, null, null, null, null];
    const detail = d ? extra(d).slice(3) : stats2[m.id] ?? [empty, empty];
    record(state, [m.day, m.home, m.away, ...m.score, ...detail]);
  }
  const { teams, h2h, cornerCount } = inputs(state, g.day, g.home, g.away);
  const rates = base2.rates.map((v, i) => {
    const x = teams[i].xg, prior = anchor?.rates[i] ?? v;
    const weight = clamp((base2.sample - (anchor?.sample ?? 0)) / 60, 0.2, 0.85);
    return clamp((1 - weight) * prior + weight * (x != null ? 0.72 * v + 0.28 * x : v), 0.2, 4);
  });
  const { probabilities, pOver, pBoth, ...result } = distribution(rates, -0.05);
  const [first, second] = [...probabilities].sort((a2, b) => b - a2);
  const pending = f.games.some((m) => !m.score && m.day < g.day && [g.home, g.away].some((n) => m.home === n || m.away === n));
  const reasons = [];
  if (pending) reasons.push("此前仍有联赛未出结果，赛前判断可能随赛果变化。");
  if (first - second < 0.1) reasons.push("前两项的概率差距小于 10 个百分点，倾向不明显。");
  if (teams.some((t) => t.rest > 28)) reasons.push("距离上次联赛超过四周，状态参考有限。");
  if (!pending && teams.some((t) => t.rest != null && t.rest <= 3)) reasons.push("至少一队的两场联赛间隔不超过三天。");
  if (teams.some((t) => t.form[1].n < 8 || t.xg == null)) reasons.push("部分统计缺失或样本较少。");
  if (anchor?.day === g.day) teams.forEach((t, i) => {
    t.absences = anchor.teams[i].absences;
  });
  let corners = null;
  if (cornerCount && teams.every((t) => t.corners != null)) {
    const cr = teams.map((t, i) => clamp((t.corners + (anchor?.corners?.rates[i] ?? t.corners)) / 2, 1, 12));
    const mu = cr[0] + cr[1];
    let p = Math.exp(-mu), sum = 0, low = null, high = null, ten;
    for (let k = 0; k < 100; k++) {
      sum += p;
      if (sum >= 0.1 && low === null) low = k;
      if (sum >= 0.9 && high === null) high = k;
      if (k === 9) ten = Math.round((1 - sum) * 100);
      p *= mu / (k + 1);
    }
    corners = { rates: cr, count: cornerCount, range: [low, high], ten };
  }
  const [h, , a] = result.percent;
  return {
    ...result,
    model: "v2",
    rolling: true,
    rates,
    corners,
    teams,
    h2h,
    sample: base2.sample,
    historyYear: base2.historyYear,
    reasons,
    confidence: first < 0.45 || reasons.length ? "较低" : "中等",
    upset: Math.abs(h - a) < 10 ? null : Math.min(h, a)
  };
}
function forecast(f, requested, publicData, now2 = Date.now()) {
  const g = verify(f, requested, now2), b = analyze(g, f.games);
  if (!b.rates) throw Error("历史样本不足，本次未扣币。");
  const a = publicData.anchors[g.id];
  const fixed = a && a.sample === b.sample && a.day === g.day && a.historyYear === b.historyYear;
  const prediction = fixed ? a : dynamic(g, f, b, a, publicData.stats);
  const { id, home, away, league, kickoff, day, time } = g;
  return {
    ...prediction,
    id,
    home,
    away,
    league,
    kickoff,
    day,
    time,
    homeForm: b.homeForm,
    awayForm: b.awayForm,
    counts: [b.homeHistory.length, b.awayHistory.length],
    created: now2,
    checked: f.checked,
    source: "Open Matchday"
  };
}

// daily/run.mjs
var parse = (p) => JSON.parse(gunzipSync(Buffer.from(readFileSync(new URL(p, import.meta.url), "utf8"), "base64")));
var base = parse("current.gz.txt");
var data = parse("prior.gz.txt");
var feeds = process.argv.includes("--check") ? base.feeds : await loadFeeds(base.feeds, { timeout: 23e3 });
var next = merge(base, { feeds });
var now = Date.now();
var healthy = 0;
for (const [league, f] of Object.entries(feeds)) {
  if (!fresh(f, now)) {
    console.warn(league, "未能更新，保留原数据", f.error || "来源时间过早");
    continue;
  }
  healthy++;
  for (const g of f.games) {
    if (g.score || !g.kickoff || cutoff(g) <= now + 5 * 6e4 || g.kickoff > now + 36 * 36e5 || next.book[g.id]) continue;
    try {
      const r = forecast(f, g, data, now);
      next.book[g.id] = compact2(r, now);
    } catch (e) {
      if (!e.message.includes("样本不足")) throw e;
    }
  }
  console.log(league, "完赛", f.games.filter((g) => g.score).length, "更新时间", new Date(f.checked).toISOString());
}
if (!healthy) throw Error("全部数据过期或无法访问，保持原文件。");
console.log("已留档", Object.keys(next.book).length, "场");
if (!process.argv.includes("--check")) writeFileSync(new URL("current.gz.txt", import.meta.url), gzipSync(JSON.stringify(next), { level: 9 }).toString("base64"));
