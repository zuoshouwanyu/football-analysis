// 固定示例赛程和假设的主客队场均进球值，均与真实赛程无关。
const rows = [
  ['arsenal', 0, '英超', '22:00', '阿森纳', '布莱顿', '胜胜平胜胜', '平胜负平负', 2.08, 1.12, '酋长球场'],
  ['inter', 0, '意甲', '02:45', '国际米兰', '拉齐奥', '胜平胜胜胜', '负平胜负平', 2.04, 0.82, '梅阿查球场'],
  ['barca', 0, '西甲', '03:00', '巴塞罗那', '塞维利亚', '平胜胜平胜', '负胜平负负', 2.21, 0.85, '诺坎普球场'],
  ['shanghai', 0, '中超', '19:35', '上海申花', '北京国安', '胜平胜负胜', '平胜胜平负', 1.52, 1.31, '上海体育场'],
  ['villa', 0, '英超', '20:30', '阿斯顿维拉', '利物浦', '平胜平胜负', '胜胜胜负胜', 1.14, 2.06, '维拉公园球场'],
  ['madrid', 1, '西甲', '03:00', '皇家马德里', '瓦伦西亚', '胜平胜胜平', '胜负平平负', 2.31, 0.92, '伯纳乌球场'],
  ['port', 1, '中超', '19:35', '上海海港', '山东泰山', '胜平胜负胜', '平胜平负胜', 1.76, 1.23, '浦东足球场'],
  ['newcastle', 1, '英超', '22:00', '纽卡斯尔', '切尔西', '平胜平负胜', '平胜胜负平', 1.53, 1.48, '圣詹姆斯公园球场'],
  ['roma', 2, '意甲', '02:45', '罗马', 'AC米兰', '负胜胜平平', '平胜胜胜负', 1.22, 1.46, '罗马奥林匹克球场'],
  ['city', 2, '英超', '21:00', '曼城', '热刺', '胜胜平胜平', '负平胜胜负', 2.17, 1.18, '伊蒂哈德球场'],
  ['bilbao', 3, '西甲', '01:30', '毕尔巴鄂', '马德里竞技', '胜平负平胜', '胜胜平胜平', 0.91, 1.41, '圣马梅斯球场'],
  ['chengdu', 3, '中超', '19:35', '成都蓉城', '浙江队', '胜平胜平胜', '负胜平负平', 1.92, 0.81, '凤凰山体育场'],
  ['juve', 4, '意甲', '02:45', '尤文图斯', '那不勒斯', '胜负平胜平', '平胜负胜胜', 1.34, 1.23, '安联球场'],
  ['united', 4, '英超', '03:00', '曼联', '埃弗顿', '平胜负胜胜', '负胜平负平', 1.81, 0.95, '老特拉福德球场']
];
const matches = rows.map(([id, day, league, time, home, away, homeForm, awayForm, a, b, venue]) =>
  ({ id, day, league, time, home, away, homeForm, awayForm, rates: [a, b], venue }));

function filterMatches({day = null, league = '全部', query = ''}) {
  const needle = query.trim().toLowerCase();
  return matches.filter(m => (day === null || day === m.day) &&
    (league === '全部' || m.league === league) &&
    [m.home, m.away, m.league].some(field => field.toLowerCase().includes(needle)));
}

function forecast(rates) {
  const [home, away] = rates.map(rate => {
    const p = [Math.exp(-rate)];
    // 示例参数都小于 2.5，计算至 20 球可忽略更高比分的尾部。
    for (let i = 1; i <= 20; i++) p.push(p[i - 1] * rate / i);
    return p;
  });
  const outcomes = [0, 0, 0];
  const scores = [];
  let over = 0;
  home.forEach((a, i) => away.forEach((b, j) => {
    const p = a * b;
    outcomes[i > j ? 0 : i === j ? 1 : 2] += 100 * p;
    if (i + j >= 3) over += p;
    scores.push({label: i + ' : ' + j, p});
  }));
  // 最大余数法让显示的三个百分数始终合计 100%。
  const percent = outcomes.map(Math.floor);
  const order = [0, 1, 2].sort((i, j) => (outcomes[j] - percent[j]) - (outcomes[i] - percent[i]));
  for (let n = 100 - percent.reduce((a, b) => a + b); n > 0; n--) percent[order[n - 1]]++;
  return {percent, scores: scores.sort((a, b) => b.p - a.p).slice(0, 3), over: Math.round(over * 100)};
}

if (typeof module !== 'undefined') module.exports = { matches, forecast, filterMatches };
if (typeof document !== 'undefined') startApp();

function startApp() {
  const $ = id => document.getElementById(id);
  const pages = {home: '赛事', discover: '发现', watchlist: '关注', profile: '我的'};
  const icons = {
    home: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18M7 15h3m4 0h3"/>',
    discover: '<path d="M4 20h16M6 16v-5m6 5V4m6 12V8"/>',
    watchlist: '<path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9Z"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-9 16-9 16 0"/>',
    search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
    close: '<path d="M6 6l12 12M6 18 18 6"/>'
  };
  const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>`;
  const days = ['周五', '周六', '周日', '周一', '周二'];
  const dates = days.map((d, i) => '9 月 ' + (4 + i) + ' 日 ' + d);
  const leagues = ['全部', '英超', '西甲', '意甲', '中超'];
  const labels = ['主胜', '平局', '客胜'];
  const predictions = new Map(matches.map(m => [m.id, forecast(m.rates)]));
  const byId = id => matches.find(m => m.id === id);
  const storageKey = 'qiutan:demo-202609:stars';
  let favourites = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    favourites = new Set(saved.filter(byId));
  } catch { /* 浏览器不允许本地存储时仍可在本次会话中关注。 */ }
  let day = 0, league = '全部', search = false, active = 'arsenal', sort = 'over';
  let page = 'home', detailOpen = false, noticeTimer;
  const narrow = window.matchMedia('(max-width: 819px)');
  const showNotice = message => {
    $('notice').textContent = message;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => $('notice').textContent = '', 2300);
  };
  const badgeColors = [
    ['#c9233a','#1666b2'], ['#1553b5','#3c9fc6'], ['#902044','#cf3841'], ['#234da2','#12845b'],
    ['#862649','#ce2439'], ['#6955c4','#ec8522'], ['#d23133','#ca6922'], ['#202b3b','#1946bc'],
    ['#9c3145','#bd1c36'], ['#3c97bb','#233964'], ['#d23b42','#164995'], ['#d42b3d','#0c875e'],
    ['#27313a','#2d86c3'], ['#cc2527','#224992']
  ];
  const initials = ['ARS BHA','INT LAZ','BAR SEV','SHS BJG','AVL LIV','RMA VAL','SHP SDT','NEW CHE','ROM MIL','MCI TOT','ATH ATM','CDR ZHE','JUV NAP','MUN EVE'];
  function crest(m, side) {
    const i = matches.indexOf(m);
    const code = initials[i].split(' ')[side];
    const color = badgeColors[i][side];
    return `<svg class="crest" aria-hidden="true" viewBox="0 0 48 54">
      <path d="M2 4Q24-2 46 4V26Q46 43 24 53Q2 43 2 26Z" fill="${color}" stroke="white" stroke-width="1.5"/>
      <path d="M6 7Q24 2 42 7V26Q42 40 24 48Q6 40 6 26Z" fill="none" stroke="#fff" opacity=".75"/>
      <path d="M9 15L30 6H39L9 20ZM12 35H36L24 44Z" fill="#fff" opacity=".35"/>
      <text x="24" y="30" text-anchor="middle" fill="white" font-size="14" font-weight="900" font-family="Arial">${code}</text></svg>`;
  }
  function star(m) {
    const on = favourites.has(m.id);
    return `<button class="star" data-star="${m.id}" aria-pressed="${on}" aria-label="${on?'取消关注':'关注'}${m.home}对${m.away}">${icon('watchlist')}</button>`;
  }
  function fixture(m) {
    const {percent, over} = predictions.get(m.id);
    const best = percent.indexOf(Math.max(...percent));
    const metric = page === 'discover' && !search ? (sort === 'over' ? ['3 球以上', over] : ['平局', percent[1]]) : [labels[best], percent[best]];
    return `<div class="fixture ${active === m.id ? 'selected' : ''}">
      <a href="#${page}/${m.id}" aria-label="${m.home}对${m.away}，查看比赛分析" ${active === m.id && !narrow.matches ? 'aria-current="true"' : ''}>
        <span class="kickoff"><span>${m.league}</span><b>${m.time}</b>${page !== 'home' || search ? '<small>9 月 '+(m.day + 4)+' 日</small>' : ''}</span>
        <span class="sides">${crest(m,0)}<b>${m.home}</b>${crest(m,1)}<b>${m.away}</b></span>
        <span class="pick"><small>${metric[0]}</small><b>${metric[1]}%</b></span>
      </a>${star(m)}</div>`;
  }
  function recent(str) {
    return `<span class="form">${[...str].map(r=>`<span class="r${r}">${r}</span>`).join('')}</span>`;
  }
  function summary(str) {
    return [...'胜平负'].map(r => [...str].filter(v => v === r).length + r).join(' ');
  }
  function renderDetail(m) {
    const {percent, scores, over} = predictions.get(m.id);
    const [x, y] = m.rates;
    const stronger = x > y ? m.home : m.away;
    const gap = Math.abs(x-y).toFixed(2);
    return `<div class="panel">
      <div class="hero">
        <div class="info"><span>${m.league} · ${dates[m.day]}　${m.time}</span>${star(m)}</div>
        <div class="versus">
          <div>${crest(m,0)}<strong>${m.home}</strong><small>主场</small></div>
          <div><small>最可能比分</small><b>${scores[0].label}</b><small>概率 ${(scores[0].p * 100).toFixed(1)}%</small></div>
          <div>${crest(m,1)}<strong>${m.away}</strong><small>客场</small></div>
        </div>
        <div class="venue">${m.venue} · 北京时间</div>
      </div>
      <div class="stats">
        <h2>胜平负概率</h2>
        <div class="percent">${percent.map((n,i)=>`<span>${labels[i]} <b>${n}%</b></span>`).join('')}</div>
        <div class="strip" aria-hidden="true">${percent.map(n=>`<i style="flex:${n}"></i>`).join('')}</div>
        <p>${stronger}的预期进球数高出 ${gap} 球。模型估计，双方合计打进至少 3 球的概率为 <b>${over}%</b>。</p>
        <h2>近期表现 <small>近 5 场，最新在右</small></h2>
        ${[m.homeForm, m.awayForm].map((record,i)=>`<div class="formrow"><b>${i ? m.away : m.home}</b>${recent(record)}<small>${summary(record)}</small></div>`).join('')}
        <h2>最可能的三个比分</h2>
        <div class="scores">${scores.map(s=>`<div><b>${s.label}</b><small>${(s.p * 100).toFixed(1)}%</small></div>`).join('')}</div>
        <details><summary>这些概率怎么算？</summary>
          <p>这场比赛的示例进球均值为主队 ${x.toFixed(2)} 球、客队 ${y.toFixed(2)} 球。假设两队进球相互独立，用泊松分布计算每个比分的概率，再分别加总得到主胜、平局和客胜概率。</p>
          <p>近期战绩仅供对照，没有参与计算。前三个比分只覆盖部分结果，因此概率之和小于 100%。</p></details>
        <small class="footnote">2026 年模拟赛程与战绩，仅供体验。预测不代表真实比赛结果。</small>
      </div>
    </div>`;
  }

  function render() {
    $('nav').innerHTML = Object.entries(pages).map(([key, label]) =>
      `<a href="#${key}" ${page === key && !search ? 'aria-current="page"' : ''}>${icon(key)}${label}</a>`).join('');
    $('searchButton').innerHTML = icon(search ? 'close' : 'search');
    $('searchButton').setAttribute('aria-expanded',String(search));
    $('search').hidden = !search;
    const mine = page === 'profile' && !search;
    const mobileDetails = narrow.matches && detailOpen;
    $('schedule').hidden = mine || mobileDetails;
    $('profile').hidden = !mine;
    $('profile').innerHTML = mine ? `<h1>我的球探</h1><div class="panel stats">
      <h2>本机关注</h2><a class="action" href="#watchlist">已关注 ${favourites.size} 场比赛</a>
      <p>关注记录保存在当前浏览器，不会同步到其他设备。</p>
      <h2>关于体验版</h2><p>赛程、比赛时间、球队战绩和进球参数均为虚构示例，时间以北京时间显示。每场预测由本机根据示例进球参数计算。</p>
      <h2>添加到主屏幕</h2><p>在手机浏览器打开网站，在分享菜单或浏览器菜单中选择“添加到主屏幕”。</p></div>` : '';
    if (mine) { $('details').hidden = true; return; }

    const home = page === 'home' && !search;
    const discover = page === 'discover' && !search;
    $('pageTitle').textContent = search ? '搜索赛事' : home ? '赛事中心' : discover ? '发现赛事' : '我的关注';
    $('filters').hidden = !home && !discover;
    $('dates').hidden = !home;
    $('dates').innerHTML = days.map((d,i) =>
      `<button data-day="${i}" aria-pressed="${i===day}"><span>${d}</span><b>9/${4+i}</b></button>`).join('');
    $('leagues').innerHTML = discover ?
      ['over','draw'].map(s=>`<button data-sort="${s}" aria-pressed="${s===sort}">${s==='over'?'至少 3 球概率':'平局概率'}</button>`).join('') :
      leagues.map(l=>`<button data-league="${l}" aria-pressed="${l===league}">${l}</button>`).join('');
    let list = home ? filterMatches({day,league}) : search ? filterMatches({query: $('query').value}) : matches.slice();
    if (page === 'watchlist' && !search) list = list.filter(m=>favourites.has(m.id));
    if (discover) {
      const value = m => sort === 'over' ? predictions.get(m.id).over : predictions.get(m.id).percent[1];
      list.sort((a,b)=>value(b)-value(a));
    }
    if (!list.some(m=>m.id===active)) active = list[0]?.id;
    $('count').textContent = (home ? '2026 年 9 月' : discover ? '按概率从高到低' : '全部日期') + ' · ' + list.length + ' 场';
    const empty = search ? '没有匹配的球队或联赛' : home ? '当天没有这个联赛的示例比赛' : '点比赛旁的星标，就能在这里查看。';
    $('matchList').innerHTML = list.length ? list.map(fixture).join('') :
      `<div class="empty">${empty}<button class="action" id="reset">查看全部赛事</button></div>`;
    $('details').hidden = !active || (narrow.matches && !detailOpen);
    $('details').innerHTML = active ?
      `<div class="heading"><h1>赛前分析</h1><a class="back" href="#${page}">返回列表</a></div>${renderDetail(byId(active))}` : '';
    $('matchList').setAttribute('aria-label', list.length + ' 场示例比赛');
  }

  function route() {
    const [tab, id] = location.hash.slice(1).split('/');
    const next = Object.hasOwn(pages,tab) ? tab : 'home';
    const m = byId(id);
    if (page !== next || !m) {
      if (page !== next) { search = false; $('query').value = ''; active = null; }
      if (!m && !narrow.matches && page === next) active = null;
    }
    page = next;
    detailOpen = !!m;
    if (m) {
      active = m.id;
      if (!search && page === 'home') {
        day = m.day;
        if (league !== '全部' && league !== m.league) league = '全部';
      }
      if ((page === 'watchlist' && !favourites.has(m.id)) || page === 'profile') {
        page = 'home'; day = m.day; league = '全部';
      }
    }
    render();
    window.scrollTo(0,0);
  }
  function resetRoute() {
    detailOpen = false;
    history.replaceState(null,'','#'+page);
    render();
  }
  function toggleSearch() {
    search = !search;
    $('query').value = '';
    if (search) { page = 'home'; active = null; }
    resetRoute();
    window.scrollTo(0,0);
    if (search) $('query').focus();
  }
  $('searchButton').onclick = toggleSearch;
  $('cancel').onclick = toggleSearch;
  $('query').oninput = () => { active = null; resetRoute(); };
  $('query').onkeydown = e => { if (e.key === 'Escape') toggleSearch(); };
  $('nav').onclick = event => {
    const link = event.target.closest('a');
    if (link && search) {
      search = false;
      $('query').value = '';
      if (link.hash === location.hash) route();
    }
  };
  document.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    const data = btn.dataset;
    if (data.star) {
      const id = data.star;
      if (favourites.has(id)) favourites.delete(id);
      else favourites.add(id);
      let message = favourites.has(id) ? '已加入关注' : '已取消关注';
      try { localStorage.setItem(storageKey,JSON.stringify([...favourites])); }
      catch { message += '，仅本次有效'; }
      showNotice(message);
      if (page === 'watchlist' && !search) resetRoute();
      else {
        document.querySelectorAll('[data-star="'+id+'"]').forEach(button => {
          button.setAttribute('aria-pressed',String(favourites.has(id)));
          button.setAttribute('aria-label',(favourites.has(id)?'取消关注':'关注')+byId(id).home+'对'+byId(id).away);
        });
      }
      return;
    }
    if ('day' in data) { day = Number(data.day); league = '全部'; }
    else if (data.league) league = data.league;
    else if (data.sort) sort = data.sort;
    else if (btn.id === 'reset') { page = 'home'; league = '全部'; search = false; $('query').value = ''; }
    else return;
    active = null;
    resetRoute();
  });
  narrow.addEventListener('change', render);
  window.addEventListener('hashchange',route);
  route();
  if ('serviceWorker' in navigator && ['http:', 'https:'].includes(location.protocol)) {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {
      showNotice('当前浏览器仅支持在线浏览');
    });
  }
}
