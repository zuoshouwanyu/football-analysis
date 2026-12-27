// 不同赛程源可能用全称、简称或不带变音符的拼写。未知球队保留原名。
(() => {
  const clubs = [
    // 英超
    ['伯恩茅斯', 'AFC Bournemouth', 'Bournemouth'],
    ['阿森纳', 'Arsenal'],
    ['阿斯顿维拉', 'Aston Villa'],
    ['布伦特福德', 'Brentford'],
    ['布莱顿', 'Brighton & Hove Albion', 'Brighton'],
    ['切尔西', 'Chelsea'],
    ['考文垂', 'Coventry City', 'Coventry'],
    ['水晶宫', 'Crystal Palace'],
    ['埃弗顿', 'Everton'],
    ['富勒姆', 'Fulham'],
    ['赫尔城', 'Hull City AFC', 'Hull City', 'Hull'],
    ['伊普斯维奇', 'Ipswich Town', 'Ipswich'],
    ['利兹联', 'Leeds United', 'Leeds Utd', 'Leeds'],
    ['利物浦', 'Liverpool'],
    ['曼城', 'Manchester City', 'Man City'],
    ['曼联', 'Manchester United', 'Manchester Utd', 'Man United', 'Man Utd'],
    ['纽卡斯尔联', 'Newcastle United', 'Newcastle Utd', 'Newcastle'],
    ['诺丁汉森林', 'Nottingham Forest', "Nott'm Forest", 'Notts Forest', 'Nott Forest'],
    ['桑德兰', 'Sunderland AFC', 'Sunderland'],
    ['热刺', 'Tottenham Hotspur', 'Tottenham', 'Spurs'],

    // 西甲
    ['毕尔巴鄂竞技', 'Athletic Club', 'Athletic Bilbao', 'Athletic Club Bilbao'],
    ['奥萨苏纳', 'CA Osasuna', 'Osasuna'],
    ['马德里竞技', 'Club Atlético de Madrid', 'Atlético de Madrid', 'Atlético Madrid', 'Atleti', 'At. Madrid'],
    ['阿拉维斯', 'Deportivo Alavés', 'Alavés'],
    ['埃尔切', 'Elche CF', 'Elche'],
    ['巴塞罗那', 'Barcelona', 'Barça'],
    ['赫塔菲', 'Getafe CF', 'Getafe'],
    ['莱万特', 'Levante UD', 'Levante'],
    ['马拉加', 'Málaga CF', 'Málaga'],
    ['塞尔塔', 'RC Celta de Vigo', 'Celta de Vigo', 'Celta Vigo', 'RC Celta', 'Celta'],
    ['拉科鲁尼亚', 'RC Deportivo La Coruña', 'Deportivo La Coruña', 'Deportivo de La Coruña', 'Deportivo', 'RC Deportivo'],
    ['西班牙人', 'RCD Espanyol de Barcelona', 'RCD Espanyol', 'Espanyol'],
    ['巴列卡诺', 'Rayo Vallecano de Madrid', 'Rayo Vallecano'],
    ['皇家贝蒂斯', 'Real Betis Balompié', 'Real Betis', 'Betis'],
    ['皇家马德里', 'Real Madrid CF', 'Real Madrid'],
    ['桑坦德竞技', 'Real Racing Club de Santander', 'Real Racing Club', 'Racing de Santander', 'Racing Santander', 'R. Racing Club'],
    ['皇家社会', 'Real Sociedad de Fútbol', 'Real Sociedad'],
    ['塞维利亚', 'Sevilla'],
    ['瓦伦西亚', 'Valencia CF', 'Valencia'],
    ['比利亚雷亚尔', 'Villarreal CF', 'Villarreal'],

    // 意甲
    ['AC米兰', 'AC Milan', 'Milan'],
    ['蒙扎', 'AC Monza', 'Monza'],
    ['佛罗伦萨', 'ACF Fiorentina', 'Fiorentina'],
    ['罗马', 'AS Roma', 'Roma'],
    ['亚特兰大', 'Atalanta BC', 'Atalanta'],
    ['博洛尼亚', 'Bologna FC 1909', 'Bologna'],
    ['卡利亚里', 'Cagliari Calcio', 'Cagliari'],
    ['科莫', 'Como 1907', 'Como'],
    ['国际米兰', 'Internazionale Milano', 'Internazionale', 'Inter Milan', 'Inter Milano', 'Inter'],
    ['弗罗西诺内', 'Frosinone Calcio', 'Frosinone'],
    ['热那亚', 'Genoa CFC', 'Genoa'],
    ['尤文图斯', 'Juventus', 'Juve'],
    ['帕尔马', 'Parma Calcio 1913', 'Parma Calcio', 'Parma'],
    ['拉齐奥', 'SS Lazio', 'Lazio'],
    ['那不勒斯', 'SSC Napoli', 'Napoli'],
    ['都灵', 'Torino'],
    ['莱切', 'US Lecce', 'Lecce'],
    ['萨索洛', 'US Sassuolo Calcio', 'Sassuolo Calcio', 'Sassuolo'],
    ['乌迪内斯', 'Udinese Calcio', 'Udinese'],
    ['威尼斯', 'Venezia'],

    // 德甲
    ['科隆', '1. FC Köln', 'Köln', 'Cologne', '1. FC Cologne', 'Koeln'],
    ['柏林联合', '1. FC Union Berlin', 'Union Berlin'],
    ['美因茨', '1. FSV Mainz 05', 'FSV Mainz 05', 'Mainz 05', 'Mainz'],
    ['勒沃库森', 'Bayer 04 Leverkusen', 'Bayer Leverkusen', 'Leverkusen'],
    ['多特蒙德', 'Borussia Dortmund', 'Dortmund', 'BVB'],
    ['门兴格拉德巴赫', 'Borussia Mönchengladbach', 'Borussia Moenchengladbach', "Borussia M'gladbach", 'Mönchengladbach', 'Gladbach'],
    ['法兰克福', 'Eintracht Frankfurt', 'Frankfurt'],
    ['奥格斯堡', 'Augsburg'],
    ['拜仁慕尼黑', 'Bayern München', 'Bayern Muenchen', 'Bayern Munich', 'Bayern'],
    ['沙尔克04', 'Schalke 04', 'Schalke'],
    ['汉堡', 'Hamburger SV', 'Hamburg', 'HSV'],
    ['RB莱比锡', 'RB Leipzig', 'Leipzig'],
    ['弗赖堡', 'SC Freiburg', 'Sport-Club Freiburg', 'Freiburg'],
    ['帕德博恩', 'SC Paderborn 07', 'SC Paderborn', 'Paderborn 07', 'Paderborn'],
    ['埃尔弗斯贝格', 'SV 07 Elversberg', 'SV Elversberg', 'Elversberg'],
    ['云达不来梅', 'SV Werder Bremen', 'Werder Bremen', 'Bremen'],
    ['霍芬海姆', 'TSG 1899 Hoffenheim', 'TSG Hoffenheim', '1899 Hoffenheim', 'Hoffenheim'],
    ['斯图加特', 'VfB Stuttgart', 'Stuttgart'],

    // 法甲
    ['欧塞尔', 'AJ Auxerre', 'Auxerre'],
    ['摩纳哥', 'AS Monaco', 'Monaco'],
    ['昂热', 'Angers SCO', 'SCO Angers', 'Angers'],
    ['特鲁瓦', 'ES Troyes AC', 'ESTAC Troyes', 'Troyes'],
    ['洛里昂', 'Lorient'],
    ['勒阿弗尔', 'Le Havre AC', 'Havre Athletic Club', 'Le Havre', 'Havre AC'],
    ['勒芒', 'Le Mans'],
    ['里尔', 'Lille OSC', 'LOSC Lille', 'Lille', 'LOSC'],
    ['尼斯', 'OGC Nice', 'Nice'],
    ['里昂', 'Olympique Lyonnais', 'Lyon'],
    ['马赛', 'Olympique de Marseille', 'Marseille'],
    ['巴黎FC', 'Paris FC'],
    ['巴黎圣日耳曼', 'Paris Saint-Germain', 'Paris SG', 'PSG'],
    ['斯特拉斯堡', 'RC Strasbourg Alsace', 'RC Strasbourg', 'Strasbourg'],
    ['朗斯', 'Racing Club de Lens', 'RC Lens', 'Lens'],
    ['布雷斯特', 'Stade Brestois 29', 'Stade Brestois', 'Brest'],
    ['雷恩', 'Stade Rennais FC 1901', 'Stade Rennais', 'Rennes'],
    ['图卢兹', 'Toulouse'],

    // 中超
    ['北京国安', 'Beijing Guoan', 'Beijing Guoan Football Club'],
    ['成都蓉城', 'Chengdu Rongcheng', 'Chengdu Better City'],
    ['重庆铜梁龙', 'Chongqing Tonglianglong', 'Chongqing Tongliang Dragon'],
    ['大连英博', 'Dalian Yingbo', 'Dalian Young Boy'],
    ['河南队', 'Henan', 'Henan Songshan Longmen', 'Henan Jianye'],
    ['辽宁铁人', 'Liaoning Tieren', 'Liaoning Iron Man', 'Liaoning Shenyang Urban'],
    ['青岛海牛', 'Qingdao Hainiu', 'Qingdao Jonoon'],
    ['青岛西海岸', 'Qingdao West Coast', "Qingdao Xihai'an"],
    ['山东泰山', 'Shandong Taishan', 'Shandong Luneng Taishan', 'Shandong Luneng'],
    ['上海海港', 'Shanghai Port', 'Shanghai SIPG'],
    ['上海申花', 'Shanghai Shenhua', 'Shanghai Greenland Shenhua'],
    ['深圳新鹏城', 'Shenzhen Peng City', 'Shenzhen Xinpengcheng', 'Sichuan Jiuniu'],
    ['天津津门虎', 'Tianjin Jinmen Tiger', 'Tianjin Jinmen Tigers', 'Tianjin Teda'],
    ['武汉三镇', 'Wuhan Three Towns'],
    ['云南玉昆', 'Yunnan Yukun'],
    ['浙江队', 'Zhejiang', 'Zhejiang Professional', 'Zhejiang Greentown', 'Hangzhou Greentown']
  ];

  function normalize(name) {
    return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
      .replace(/^fc\s+|\s+fc$/g, '').replace(/&/g, 'and').replace(/[\s.'’\-]/g, '');
  }
  const names = new Map();
  for (const [zh, ...aliases] of clubs) {
    for (const alias of aliases) names.set(normalize(alias), zh);
  }
  function teamName(name) {
    return typeof name === 'string' ? names.get(normalize(name)) ?? name : name;
  }
  const api = { teamName };
  if (typeof module !== 'undefined') module.exports = api;
  else globalThis.QiutanTeams = api;
})();
