(() => {
  'use strict';

  const MIN_LEAGUE_GAMES = 20;
  const MIN_TEAM_GAMES = 3;
  const HISTORY_LENGTH = 8;
  const PRIOR_GAMES = 4;

  function recent(played, team) {
    return played.filter(m => m.home === team || m.away === team)
      .sort((a, b) => b.day.localeCompare(a.day))
      .slice(0, HISTORY_LENGTH);
  }

  function form(history, team) {
    return history.slice(0, 5).reverse().map(m => {
      const margin = (m.score[0] - m.score[1]) * (m.home === team ? 1 : -1);
      return margin > 0 ? '胜' : margin < 0 ? '负' : '平';
    }).join('');
  }

  function strengths(history, team, means) {
    // 与每一场相同主客身份的联赛均值比较。加入等价于四场平均表现的进失球，
    // 减少少量大比分对赛季初预测的影响。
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

  // allMatches 由调用方限定为同赛季，day 按北京时间 YYYY-MM-DD 比较。
  function analyze(match, allMatches) {
    const played = allMatches.filter(m =>
      m.league === match.league && m.day < match.day &&
      Array.isArray(m.score) && m.score.length === 2 &&
      m.score.every(n => Number.isInteger(n) && n >= 0));
    const sample = played.length;
    const homeHistory = recent(played, match.home);
    const awayHistory = recent(played, match.away);
    const result = {
      homeForm: form(homeHistory, match.home), awayForm: form(awayHistory, match.away),
      homeHistory, awayHistory, sample, rates: null
    };
    if (sample < MIN_LEAGUE_GAMES || Math.min(homeHistory.length, awayHistory.length) < MIN_TEAM_GAMES) {
      return result;
    }
    const means = [0, 1].map(side => played.reduce((sum, m) => sum + m.score[side], 0) / sample);
    if (means[0] + means[1] === 0) return result;
    const home = strengths(homeHistory, match.home, means);
    const away = strengths(awayHistory, match.away, means);
    result.rates = [means[0] * home.attack * away.leakage, means[1] * away.attack * home.leakage]
      .map(rate => Math.max(0.2, Math.min(4, rate)));
    return result;
  }

  function poisson(rate) {
    const p = [Math.exp(-rate)];
    // 模型输出最高 4 球。递推至 30 球时尾部质量小于浮点精度。
    for (let i = 1; i <= 30; i++) p.push(p[i - 1] * rate / i);
    return p;
  }

  function forecast(rates) {
    if (!rates) return null;
    const [home, away] = rates.map(poisson);
    const outcomes = [0, 0, 0];
    const scores = [];
    let over = 0;
    for (let i = 0; i < home.length; i++) {
      for (let j = 0; j < away.length; j++) {
        const p = home[i] * away[j];
        outcomes[i > j ? 0 : i === j ? 1 : 2] += p * 100;
        if (i + j >= 3) over += p;
        if (scores.length < 3 || p > scores[2].p) {
          scores.push({ label: i + ' : ' + j, p });
          scores.sort((a, b) => b.p - a.p);
          if (scores.length > 3) scores.pop();
        }
      }
    }
    // 按小数部分从大到小补齐，使三个显示值相加恰好 100%。
    const percent = outcomes.map(Math.floor);
    const order = [0, 1, 2].sort((i, j) => (outcomes[j] - percent[j]) - (outcomes[i] - percent[i]));
    const missing = 100 - percent.reduce((a, b) => a + b);
    for (let n = 0; n < missing; n++) percent[order[n]]++;
    return { percent, scores, over: Math.round(over * 100) };
  }

  const model = { analyze, forecast };
  if (typeof module !== 'undefined' && module.exports) module.exports = model;
  else globalThis.QiutanModel = model;
})();
