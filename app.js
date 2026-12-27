(() => {
  'use strict';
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

  const data = globalThis.QiutanData;
  const {analyze,forecast} = globalThis.QiutanModel;
  const sources = data.initial(globalThis.QiutanSnapshot);
  const leagues = ['全部', ...data.leagues];
  const labels = ['主胜','平局','客胜'];
  const modes = {next:'赛程', final:'赛果', waiting:'待更新'};
  const storageKey = 'qiutan:2627:stars';
  const narrow = window.matchMedia('(max-width: 819px)');
  let now = Date.now(), matches, index, day=null, active, mode = 'next', sort = 'over';
  let page='home', league='全部', search=false, detailOpen=false, limit=30;
  let noticeTimer, refreshing=false, favourites=new Set();
  const stats = new Map();
  const today = () => data.dayKey(now);
  const shortDate = date => date.slice(5).replace('-','/');
  const weekday = d => d===today() ? '今天' : '周'+'日一二三四五六'[new Date(d).getUTCDay()];
  const bucket = m => m.score ? 'final' : data.state(m,now)==='待更新' ? 'waiting' : 'next';
  function rebuild() {
    matches = Object.values(sources).flatMap(s=>s.matches)
      .sort((a,b)=>a.day.localeCompare(b.day)|| (a.kickoff??Infinity)-(b.kickoff??Infinity));
    index = new Map(matches.map(m=>[m.id,m]));
    stats.clear();
  }
  function analysis(m) {
    if (!stats.has(m.id)) {
      const record = analyze(m,sources[m.league].matches);
      stats.set(m.id,{...record, prediction:forecast(record.rates)});
    }
    return stats.get(m.id);
  }
  rebuild();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)||'[]');
    favourites = new Set(saved.filter(id=>index.has(id)));
  } catch { /* No persistence in some private browsers. */ }
  const showNotice = message => {
    $('notice').textContent = message;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => $('notice').textContent = '', 2300);
  };

  function crest(m, side) {
    const team = side ? m.away : m.home;
    const sum = Array.from(team).reduce((n,s)=>n+s.codePointAt(0),0);
    const color = ['#bc2849','#1670a1','#5945a1','#0c7768','#144c95','#a34517','#67305d'][sum%7];
    const code = team.slice(0,2);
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
    const kind = bucket(m);
    const pred = kind==='next' ? analysis(m).prediction : null;
    let metric = [data.state(m,now),m.score ? m.score.join(' : ') : '—'];
    if (pred) {
      const best = pred.percent.indexOf(Math.max(...pred.percent));
      metric = page==='discover'&&!search ?
        (sort==='over'?['至少 3 球',pred.over+'%']:['平局',pred.percent[1]+'%']) :
        [labels[best],pred.percent[best]+'%'];
    } else if (kind==='next') metric = ['样本不足','—'];
    return `<div class="fixture ${active===m.id?'selected':''}">
      <a href="#${page}/${m.id}" aria-label="${m.home}对${m.away}，${metric.join(' ')}" ${active===m.id&&!narrow.matches?'aria-current="true"':''}>
        <span class="kickoff"><span>${m.league}</span><b>${m.time}</b>${page!=='home'||search?'<small>'+shortDate(m.day)+'</small>':''}</span>
        <span class="sides">${crest(m,0)}<b>${m.home}</b>${crest(m,1)}<b>${m.away}</b></span>
        <span class="pick"><small>${metric[0]}</small><b>${metric[1]}</b></span>
      </a>${star(m)}</div>`;
  }
  function recent(str) {
    return `<span class="form">${[...str].map(r=>`<span class="r${r}">${r}</span>`).join('')}</span>`;
  }
  function summary(str) {
    return [...'胜平负'].map(r => [...str].filter(v => v === r).length + r).join(' ');
  }

  function historyBlock(team,games) {
    if (!games.length) return '';
    return `<details><summary>${team} · 近 ${games.length} 场联赛</summary>
      ${games.map(g=>`<div class="past"><small>${shortDate(g.day)}</small><span>${g.home}</span><b>${g.score.join(' : ')}</b><span>${g.away}</span></div>`).join('')}</details>`;
  }
  function renderDetail(m) {
    const {homeForm,awayForm,homeHistory,awayHistory,sample,rates,prediction} = analysis(m);
    const anticipated = bucket(m)==='next';
    const predicted = anticipated && prediction;
    const center = m.score ? ['全场比分',m.score.join(' : '),m.score[0]===m.score[1]?'平局':m.score[0]>m.score[1]?'主胜':'客胜'] :
      predicted ? ['最可能比分',prediction.scores[0].label,'概率 '+(prediction.scores[0].p*100).toFixed(1)+'%'] :
      ['对阵','VS',data.state(m,now)];
    const source = sources[m.league];
    const last = source.matches.filter(g=>g.score).at(-1);
    const meta = m.league==='中超'?'中超 · 2026 赛季':`${m.league} · 第 ${m.round} 轮`;
    return `<div class="panel">
      <div class="hero">
        <div class="info"><span>${meta}</span>${star(m)}</div>
        <div class="versus">
          <div>${crest(m,0)}<strong>${m.home}</strong><small>主场</small></div>
          <div><small>${center[0]}</small><b>${center[1]}</b><small>${center[2]}</small></div>
          <div>${crest(m,1)}<strong>${m.away}</strong><small>客场</small></div>
        </div>
        <div class="venue">${m.day}　${m.time==='待定'?'开球时间待定':m.time+' 北京时间'}</div>
      </div>
      <div class="stats">
        ${predicted?`<h2>胜平负概率 <small>赛前模型</small></h2>
        <div class="percent">${prediction.percent.map((n,i)=>`<span>${labels[i]} <b>${n}%</b></span>`).join('')}</div>
        <div class="strip" aria-hidden="true">${prediction.percent.map(n=>`<i style="flex:${n}"></i>`).join('')}</div>
        <p>预计主队进 ${rates[0].toFixed(2)} 球，客队进 ${rates[1].toFixed(2)} 球。总进球至少 3 球的概率为 <b>${prediction.over}%</b>。</p>` :
        anticipated?'<p>赛前样本不足。联赛至少需 20 场有比分的比赛，两队还需各有 3 场记录。</p>':
        !m.score?'<p>预定开球时间已过，暂未收到最终比分。比赛也可能延期，数据源不提供直播。</p>':''}
        <h2>赛前战绩 <small>近 5 场，最新在右</small></h2>
        ${[homeForm,awayForm].map((r,i)=>`<div class="formrow"><b>${i?m.away:m.home}</b>${r?recent(r)+'<small>'+summary(r)+'</small>':'<span>暂无赛前记录</span>'}</div>`).join('')}
        ${predicted?`<h2>最可能的三个比分</h2>
        <div class="scores">${prediction.scores.map(s=>`<div><b>${s.label}</b><small>${(s.p*100).toFixed(1)}%</small></div>`).join('')}</div>
        <details><summary>这些概率怎么算？</summary>
          <p>取本赛季比赛日前已有全场比分的 ${sample} 场${m.league}比赛，算出联赛主客场进球均值。再按主队近 ${homeHistory.length} 场和客队近 ${awayHistory.length} 场的进失球调整，加入相当于 4 场联赛平均表现的权重，减少单场大比分的影响。</p>
          <p>用独立泊松分布估算每个比分的概率，再按胜平负加总。只使用已有的战绩，未计入未来场次、伤停或临场阵容，预测仅供参考。</p></details>`:''}
        ${historyBlock(m.home,homeHistory)}${historyBlock(m.away,awayHistory)}
        <small class="footnote">${m.league}最新收录赛果日期为 ${last?.day??'未知'}。远期赛程可能调整，以官方公告为准。</small>
      </div>
    </div>`;
  }
  function status() {
    const failed = data.leagues.filter(l=>sources[l].failed);
    const oldest = Math.min(...Object.values(sources).map(s=>s.checked));
    $('refresh').disabled = refreshing;
    $('refresh').textContent = refreshing ? '同步中…' : '刷新赛程';
    $('sync').textContent = refreshing ? '正在同步 · 已显示本地记录' :
      failed.length ? (failed.length===6?'全部联赛':failed.join('、'))+'同步失败 · 使用上次数据' :
      '读取于 '+ data.beijing(oldest)+' · 数据详情';
  }
  function profile() {
    return `<h1>我的球探</h1><div class="panel stats">
      <h2>本机关注</h2><a class="action" href="#watchlist">已关注 ${favourites.size} 场比赛</a>
      <p>记录保存在当前浏览器，仅在本机可用。</p>
      <h2>数据详情</h2>
      <p>欧洲五大联赛为 2026/27 赛季，中超为 2026 赛季。<a class="source" href="https://github.com/oladeeayo/open-matchday" target="_blank" rel="noopener noreferrer">open-matchday</a> 按日整理赛程与全场比分，本应用用于非商业分析。更新可能延迟，不提供即时比分。</p>
      <p>打开时检查更新，前台每小时检查一次。以下日期指最新已收录比赛的开球日，读取时间只表示设备取得数据的时间。</p>
      ${data.leagues.map(l=>{
        const s=sources[l], finished=s.matches.filter(g=>g.score);
        return `<div class="coverage"><b>${l}</b><span>${finished.length} 场赛果 · 最近 ${finished.at(-1)?.day??'暂无'}</span><small>${s.source} · ${data.beijing(s.checked)} 读取</small></div>`;
      }).join('')}
      <p>时间按数据源的 UTC+1 约定转为北京时间。开球时间未确定的比赛显示原赛程日期，实际安排可能调整。</p>
      <h2>添加到主屏幕</h2><p>在手机浏览器的分享菜单或浏览器菜单中选择“添加到主屏幕”。</p></div>`;
  }
  function ordered(list) {
    const priority = {next:0,waiting:1,final:2};
    return list.sort((a,b)=> priority[bucket(a)]-priority[bucket(b)] ||
      (bucket(a)==='next'?a.day.localeCompare(b.day):b.day.localeCompare(a.day)));
  }
  function calendar() {
    const filtered = data.filterMatches(matches,{league});
    const groups = {next:[],final:[],waiting:[]};
    for (const m of filtered) groups[bucket(m)].push(m);
    if (!groups[mode].length && (day===null||mode==='waiting')) mode = groups.next.length?'next':'final';
    const group = groups[mode];
    const days = [...new Set(group.map(m=>m.day))];
    if (!days.includes(day)) day = mode==='next'?days[0]:days.at(-1);
    const i = days.indexOf(day);
    const start = Math.max(0, Math.min(i - 2,days.length-5));
    const jump = (idx,label,symbol) => `<button aria-label="${label}" ${days[idx]?'data-day="'+days[idx]+'"':'disabled'}>${symbol}</button>`;
    $('modes').innerHTML = Object.keys(groups).filter(k=>k!=='waiting'||groups[k].length).map(k=>
      `<button data-mode="${k}" aria-pressed="${mode===k}">${modes[k]} <small>${groups[k].length}</small></button>`).join('')+
      (days.length?`<select id="jump" aria-label="选择比赛日期">${days.map(d=>`<option value="${d}" ${d===day?'selected':''}>${d}</option>`).join('')}</select>`:'');
    $('dates').hidden = !days.length;
    $('dates').innerHTML = jump(start-1,'前一组日期','‹')+days.slice(start,start+5).map(d=>
      `<button data-day="${d}" aria-pressed="${d===day}"><span>${weekday(d)}</span><b>${shortDate(d)}</b></button>`).join('')+jump(start+5,'后一组日期','›');
    return group.filter(m=>m.day===day);
  }
  function render() {
    status();
    $('nav').innerHTML = Object.entries(pages).map(([key,label]) =>
      `<a href="#${key}" ${page===key&&!search?'aria-current="page"':''}>${icon(key)}${label}</a>`).join('');
    $('searchButton').innerHTML = icon(search?'close':'search');
    $('searchButton').setAttribute('aria-expanded',String(search));
    $('search').hidden = !search;
    const mine = page==='profile'&&!search;
    $('profile').hidden = !mine;
    if (mine) {
      $('schedule').hidden = $('details').hidden = true;
      $('profile').innerHTML = profile();
      return;
    }
    const home = page==='home'&&!search;
    const discover = page==='discover'&&!search;
    $('pageTitle').textContent = search?'搜索赛事':home?'赛事中心':discover?'未来 14 天':'我的关注';
    $('filters').hidden = !home&&!discover;
    $('picker').hidden = !home;
    $('leagues').innerHTML = discover ?
      ['over','draw'].map(s=>`<button data-sort="${s}" aria-pressed="${s===sort}">${s==='over'?'至少 3 球概率':'平局概率'}</button>`).join('') :
      leagues.map(l=>`<button data-league="${l}" aria-pressed="${l===league}">${l}</button>`).join('');
    let list;
    if (home) list = calendar();
    else if (search) list = ordered(data.filterMatches(matches,{query:$('query').value}));
    else if (discover) {
      const end = data.dayKey(now+14*86400000);
      list = matches.filter(m=>m.day<end && bucket(m)==='next' && analysis(m).prediction);
      const value = m => sort==='over'?analysis(m).prediction.over:analysis(m).prediction.percent[1];
      list.sort((a,b)=>value(b)-value(a));
    } else list = ordered(matches.filter(m=>favourites.has(m.id)));
    const selected = list.findIndex(m=>m.id===active);
    if (selected<0) active=list[0]?.id;
    if (selected>=limit) limit=selected+1;
    const view = index.get(active);
    const empty = search?'没有匹配的球队或联赛':discover?'未来 14 天暂无可预测的比赛':home?
      (mode==='next'?'该联赛本赛季暂无后续赛程':'暂未收录赛果'):'点比赛旁的星标，就能在这里查看。';
    $('schedule').hidden = Boolean(narrow.matches && detailOpen && view);
    $('count').textContent = (home?(day||league):discover?'按概率排序':'全部日期')+' · '+list.length+' 场';
    $('matchList').innerHTML = list.length ? list.slice(0,limit).map(fixture).join('')+
      (list.length>limit?'<button class="action" id="more">加载更多</button>':'') :
      `<div class="empty">${empty}<button class="action" id="reset">查看赛事</button></div>`;
    $('details').hidden = !view || (narrow.matches&&!detailOpen);
    $('details').innerHTML = view ?
      `<div class="heading"><h1>${view.score?'比赛结果':bucket(view)==='next'?'赛前分析':'赛事详情'}</h1><a class="back" href="#${page}">返回列表</a></div>${renderDetail(view)}` : '';
    $('matchList').setAttribute('aria-label', list.length+' 场比赛');
  }
  function route() {
    const [tab,id] = location.hash.slice(1).split('/');
    const next = Object.hasOwn(pages,tab)?tab:'home';
    const m = index.get(id);
    if (page!==next) { search=false; $('query').value=''; active=null; limit=30; }
    page = next;
    detailOpen = !!m;
    if (m) {
      active=m.id;
      if ((page==='watchlist'&&!favourites.has(id))||page==='profile'||
          (page==='discover' && (bucket(m)!=='next'||m.day>=data.dayKey(now+14*86400000)))) page='home';
      if (!search&&page==='home') {
        day=m.day; mode=bucket(m);
        if (league!=='全部' && league!==m.league) league='全部';
      }
    }
    render();
    window.scrollTo(0,0);
  }
  function resetRoute() {
    detailOpen=false; active=null; limit=30;
    history.replaceState(null,'','#'+page);
    render();
  }
  function toggleSearch() {
    search=!search;
    $('query').value='';
    if (search) page='home';
    resetRoute();
    window.scrollTo(0,0);
    if (search) $('query').focus();
  }
  $('searchButton').onclick=toggleSearch;
  $('cancel').onclick=toggleSearch;
  $('query').oninput=resetRoute;
  $('query').onkeydown=e=>{if (e.key==='Escape') toggleSearch();};
  $('nav').onclick=event=>{
    const link=event.target.closest('a');
    if (link&&search) {
      search=false; $('query').value='';
      if (link.hash===location.hash) route();
    }
  };
  $('modes').onchange=event=>{day=event.target.value;resetRoute();};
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
          button.setAttribute('aria-label',(favourites.has(id)?'取消关注':'关注')+index.get(id).home+'对'+index.get(id).away);
        });
      }
      return;
    }

    if (data.day) day=data.day;
    else if (data.league) {
      league=data.league;
      day=null;
      if (mode==='waiting'||league==='全部') mode='next';
    } else if (data.mode) {
      mode=data.mode;
      day=undefined;
    } else if (data.sort) sort=data.sort;
    else if (btn.id==='more') { limit+=30;render();return; }
    else if (btn.id==='reset') { page='home';league='全部';mode='next';day=null;search=false;$('query').value=''; }
    else return;
    resetRoute();
  });
  let lastCheck=0;
  function keepSelection() {
    const match=index.get(active);
    if (!match||!detailOpen||search) return;
    if (page==='discover' && (bucket(match)!=='next'||match.day>=data.dayKey(now+14*86400000))) {
      page='home';
      league='全部';
      history.replaceState(null,'','#home/'+active);
    }
    if (page==='home') { mode=bucket(match); day=match.day; }
  }
  function updateClock() {
    const previous=now;
    now=Date.now();
    if (data.dayKey(previous)!==today() || matches.some(m=>!m.score&&m.kickoff>previous&&m.kickoff<=now)) {
      if (detailOpen) keepSelection();
      else if (mode==='next'&&day<today()) day=null;
      render();
    }
  }
  async function refresh() {
    if (refreshing) return;
    refreshing=true; status();
    const updated=await Promise.all(data.leagues.map(l=>data.refreshLeague(l,sources[l])));
    data.leagues.forEach((l,i)=>{sources[l]=updated[i];});
    lastCheck=Date.now(); refreshing=false;
    updateClock();
    const changed=updated.some(s=>!s.failed && s.matches.some(m=>{
      const previous=index.get(m.id);
      return !previous||previous.day!==m.day||previous.time!==m.time||previous.round!==m.round||
        String(m.score)!==String(previous.score);
    }));
    rebuild();
    keepSelection();
    if (changed||page==='profile') render();
    else status();
  }
  $('refresh').onclick=refresh;
  function tick() {
    if (document.hidden) return;
    updateClock();
    if (now-lastCheck>=3600000) refresh();
  }
  narrow.addEventListener('change', render);
  window.addEventListener('hashchange',route);
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('online',refresh);
  setInterval(tick,60000);
  route();
  refresh();
  if ('serviceWorker' in navigator && ['http:', 'https:'].includes(location.protocol)) {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {
      showNotice('当前浏览器仅支持在线浏览');
    });
  }
})();
