(() => {
  'use strict';
  const {teamName} = typeof module === 'undefined' ? globalThis.QiutanTeams : require('./teams.js');
  const config = {
    英超: ['ENG_1_premier-league', 20], 西甲: ['ESP_1_la-liga', 20],
    意甲: ['ITA_1_serie-a', 20], 德甲: ['GER_1_bundesliga', 18],
    法甲: ['FRA_1_ligue-1', 18], 中超: ['CHN_1_super-league', 16]
  };
  const leagues = Object.keys(config);
  const roots = ['https://raw.githubusercontent.com/oladeeayo/open-matchday/master/data/',
    'https://cdn.jsdelivr.net/gh/oladeeayo/open-matchday@master/data/'];
  const beijing = ms => new Date(ms + 8 * 3600000).toISOString().slice(0,16).replace('T',' ');
  const dayKey = ms => beijing(ms).slice(0,10);
  const cachedKey = l => 'qiutan:open-matchday:2627:v1:' + l;
  const validTeam = /^[\p{L}\p{M}\d .&'’()/-]{1,75}$/u;

  // Upstream places goal lists with commas far to the right. Read named fields only.
  function fields(line, limit) {
    const parts = [];
    let field = '', quoted = false;
    for (let i=0; i<line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (quoted && line[i+1] === '"') { field += '"'; i++; }
        else quoted = !quoted;
      } else if (ch === ',' && !quoted) {
        parts.push(field.trim());
        if (parts.length === limit) return parts;
        field = '';
      } else field += ch;
    }
    if (quoted) throw new Error('Invalid CSV');
    return parts.concat(field.trim());
  }
  function readRows(text, final) {
    const [header, ...lines] = text.trim().split(/\r?\n/);
    const keys = ['gw','date','time','home','away'];
    if (final) keys.push('ft_home','ft_away');
    const names = fields(header);
    const indexes = keys.map(k => names.indexOf(k));
    if (indexes.includes(-1)) throw new Error('Missing columns');
    return lines.filter(s => s.trim()).map(line => {
      const values = fields(line, Math.max(...indexes)+1);
      return indexes.map(i => values[i]);
    });
  }
  function toMatch(league, row) {
    if (!Array.isArray(row) || ![5,7].includes(row.length) ||
        !row.every(value=>typeof value === 'string')) throw new Error('Invalid match');
    const [round,date,clock,one,two,a,b] = row;
    const final = row.length === 7;
    if (!/^\d{1,2}$/.test(round) || !/^202[67]-\d\d-\d\d$/.test(date) ||
        !validTeam.test(one) || !validTeam.test(two) ||
        (final && ![a,b].every(v=>/^\d{1,2}$/.test(v)))) throw new Error('Invalid data');
    const home = teamName(one), away = teamName(two);
    if (home===away || new Date(date).toISOString().slice(0,10)!==date) throw new Error('Invalid match');
    // The feed reports UTC+1 year-round. Overnight placeholder times are not kickoffs.
    const unknown = !final && ['','00:00','01:00','23:00','TBD'].includes(clock);
    if (!unknown && !/^([01]\d|2[0-3]):[0-5]\d$/.test(clock)) throw new Error('Invalid time');
    const kickoff = unknown ? null : Date.parse(date+'T'+clock+':00+01:00');
    const day = unknown ? date : dayKey(kickoff);
    const id = config[league][0].slice(0,3)+'-2627-'+encodeURIComponent(home)+'_'+encodeURIComponent(away);
    return {id,league,day,home,away,round:Number(round),one,two,kickoff,
      time:unknown ? '待定' : beijing(kickoff).slice(-5), score:final ? [+a,+b] : null};
  }
  function convert(league, rows) {
    const teams = config[league][1];
    const list = rows.map(row=>toMatch(league,row));
    const ids = new Set(list.map(m=>m.id));
    if (ids.size!==list.length || ids.size!==teams*(teams-1) ||
        new Set(list.flatMap(m=>[m.home,m.away])).size!==teams) throw new Error('Incomplete season');
    return list.sort((a,b)=>a.day.localeCompare(b.day)|| (a.kickoff??Infinity)-(b.kickoff??Infinity));
  }
  function filterMatches(matches,{day=null,league='全部',query=''}={}) {
    const needle = query.trim().toLowerCase();
    return matches.filter(m=>(!day||m.day===day) && (league==='全部'||m.league===league) &&
      [m.home,m.away,m.one,m.two,m.league].some(s=>s.toLowerCase().includes(needle)));
  }
  function state(m, now) {
    if (m.score) return '已完场';
    if (m.kickoff===null) return m.day<dayKey(now) ? '待更新' : '时间待定';
    return m.kickoff<=now ? '待更新' : '未开赛';
  }
  function initial(snapshot) {
    return Object.fromEntries(leagues.map(l => {
      const base = {matches:convert(l,snapshot.rows[l]), checked:snapshot.checked, source:'内置'};
      try {
        const record = JSON.parse(localStorage.getItem(cachedKey(l)));
        if (record?.checked>base.checked && record.checked<=Date.now()) {
          return [l,{matches:convert(l,record.rows),checked:record.checked,source:'缓存'}];
        }
      } catch { /* Ignore unavailable or corrupt device cache. */ }
      return [l,base];
    }));
  }

  async function fetchCSV(url) {
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),9000);
    try {
      const response = await fetch(url, {signal:controller.signal, credentials:'omit', referrerPolicy:'no-referrer', cache:'no-cache'});
      if (!response.ok) throw new Error('HTTP '+response.status);
      return await response.text();
    } finally { clearTimeout(timeout); }
  }
  async function refreshLeague(league,old,request=fetchCSV) {
    const folder = config[league][0];
    for (const root of roots) {
      try {
        const [results, fixtures] = await Promise.all(['results','fixtures'].map(type=>
          request(root+folder+'/'+type+'_2627.csv')));
        const rows = [...readRows(results,true),...readRows(fixtures,false)];
        const matches = convert(league,rows);
        const ids = new Set(matches.filter(m=>m.score).map(m=>m.id));
        if (old.matches.some(m=>m.score&&!ids.has(m.id))) throw new Error('Older data');
        const checked = Date.now();
        try {localStorage.setItem(cachedKey(league),JSON.stringify({checked,rows}));}
        catch { /* current session can still use the fresh data */ }
        return {matches,checked,source:'网络'};
      } catch { /* Try the second host, then retain this league's last good copy. */ }
    }
    return {...old,source:'上次数据', failed:true};
  }
  const api = {leagues,beijing,dayKey,readRows,toMatch,convert,filterMatches,state,initial,refreshLeague};
  if (typeof module !== 'undefined') module.exports = api;
  else globalThis.QiutanData = api;
})();
