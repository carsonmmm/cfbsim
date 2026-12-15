/* ===================== 10.07: real records, all-time ranks, and an easier record book ===================== */
// The real FBS and NFL record lists (single season and career), checked at the end of every season in Player Career
// and against your players in the team modes. Each list holds only the places we are sure of, through the 2025
// season, so a rank past the end of a list reads "outside the top N" instead of a guess. The records pages get
// sections (your records, every team's book, the real lists, personal bests) and the books of teams you left stay.
const REAL_THRU = 2025;
// [mark, who, team, when]
const REAL_REC = {
  col: {
    label: 'FBS',
    season: {
      pyd: [[5967, 'Bailey Zappe', 'Western Kentucky', '2021'], [5833, 'B.J. Symons', 'Texas Tech', '2003'], [5705, 'Graham Harrell', 'Texas Tech', '2007']],
      ptd: [[62, 'Bailey Zappe', 'Western Kentucky', '2021'], [60, 'Joe Burrow', 'LSU', '2019'], [58, 'Colt Brennan', 'Hawaii', '2006'], [54, 'David Klingler', 'Houston', '1990']],
      ryd: [[2628, 'Barry Sanders', 'Oklahoma State', '1988'], [2601, 'Ashton Jeanty', 'Boise State', '2024'], [2587, 'Melvin Gordon', 'Wisconsin', '2014'], [2567, 'Kevin Smith', 'UCF', '2007']],
      rtd: [[37, 'Barry Sanders', 'Oklahoma State', '1988']],
      rec: [[158, 'Zay Jones', 'East Carolina', '2016'], [155, 'Freddie Barnes', 'Bowling Green', '2009']],
      recyd: [[2060, 'Trevor Insley', 'Nevada', '1999'], [1996, 'Troy Edwards', 'Louisiana Tech', '1998']],
      rectd: [[27, 'Troy Edwards', 'Louisiana Tech', '1998']],
      sack: [[24, 'Terrell Suggs', 'Arizona State', '2002']],
      dint: [[14, 'Al Worley', 'Washington', '1968']],
    },
    career: {
      pyd: [[19217, 'Case Keenum', 'Houston', '2007–11'], [18722, 'Dillon Gabriel', 'UCF, Oklahoma, Oregon', '2019–24'], [17072, 'Timmy Chang', 'Hawaii', '2000–04']],
      ptd: [[155, 'Case Keenum', 'Houston', '2007–11'], [155, 'Dillon Gabriel', 'UCF, Oklahoma, Oregon', '2019–24'], [142, 'Kellen Moore', 'Boise State', '2008–11'], [134, 'Graham Harrell', 'Texas Tech', '2005–08'], [134, 'Sam Hartman', 'Wake Forest, Notre Dame', '2018–23']],
      ryd: [[6405, 'Donnel Pumphrey', 'San Diego State', '2013–16'], [6397, 'Ron Dayne', 'Wisconsin', '1996–99']],
      rtd: [[88, 'Keenan Reynolds', 'Navy', '2012–15'], [77, 'Montee Ball', 'Wisconsin', '2009–12']],
      rec: [[399, 'Zay Jones', 'East Carolina', '2013–16'], [387, 'Justin Hardy', 'East Carolina', '2011–14']],
      recyd: [[5278, 'Corey Davis', 'Western Michigan', '2013–16'], [5005, 'Trevor Insley', 'Nevada', '1996–99'], [4586, 'Ryan Broyles', 'Oklahoma', '2008–11']],
      rectd: [[60, 'Jarett Dillard', 'Rice', '2005–08'], [52, 'Corey Davis', 'Western Michigan', '2013–16']],
      dint: [[29, 'Al Brosky', 'Illinois', '1950–52']],
    },
  },
  nfl: {
    label: 'NFL',
    season: {
      pyd: [[5477, 'Peyton Manning', 'Broncos', '2013'], [5476, 'Drew Brees', 'Saints', '2011'], [5316, 'Tom Brady', 'Buccaneers', '2021'], [5250, 'Patrick Mahomes', 'Chiefs', '2022'], [5208, 'Drew Brees', 'Saints', '2016']],
      ptd: [[55, 'Peyton Manning', 'Broncos', '2013'], [50, 'Tom Brady', 'Patriots', '2007'], [50, 'Patrick Mahomes', 'Chiefs', '2018'], [49, 'Peyton Manning', 'Colts', '2004'], [48, 'Aaron Rodgers', 'Packers', '2020']],
      ryd: [[2105, 'Eric Dickerson', 'Rams', '1984'], [2097, 'Adrian Peterson', 'Vikings', '2012'], [2066, 'Jamal Lewis', 'Ravens', '2003'], [2053, 'Barry Sanders', 'Lions', '1997'], [2027, 'Derrick Henry', 'Titans', '2020']],
      rtd: [[28, 'LaDainian Tomlinson', 'Chargers', '2006'], [27, 'Shaun Alexander', 'Seahawks', '2005'], [27, 'Priest Holmes', 'Chiefs', '2003'], [25, 'Emmitt Smith', 'Cowboys', '1995'], [24, 'John Riggins', 'Washington', '1983']],
      rec: [[149, 'Michael Thomas', 'Saints', '2019'], [145, 'Cooper Kupp', 'Rams', '2021'], [143, 'Marvin Harrison', 'Colts', '2002'], [136, 'Antonio Brown', 'Steelers', '2015'], [136, 'Julio Jones', 'Falcons', '2015']],
      recyd: [[1964, 'Calvin Johnson', 'Lions', '2012'], [1947, 'Cooper Kupp', 'Rams', '2021'], [1871, 'Julio Jones', 'Falcons', '2015'], [1848, 'Jerry Rice', '49ers', '1995']],
      rectd: [[23, 'Randy Moss', 'Patriots', '2007'], [22, 'Jerry Rice', '49ers', '1987'], [18, 'Mark Clayton', 'Dolphins', '1984'], [18, 'Sterling Sharpe', 'Packers', '1994'], [18, 'Davante Adams', 'Packers', '2020']],
      sack: [[23, 'Myles Garrett', 'Browns', '2025'], [22.5, 'Michael Strahan', 'Giants', '2001'], [22.5, 'T.J. Watt', 'Steelers', '2021'], [22, 'Mark Gastineau', 'Jets', '1984'], [22, 'Jared Allen', 'Vikings', '2011'], [22, 'Justin Houston', 'Chiefs', '2014']],
      dint: [[14, 'Dick "Night Train" Lane', 'Rams', '1952'], [13, 'Dan Sandifer', 'Washington', '1948'], [13, 'Spec Sanders', 'New York Yanks', '1950'], [13, 'Lester Hayes', 'Raiders', '1980']],
      fgm: [[44, 'David Akers', '49ers', '2011']],
    },
    career: {
      pyd: [[89214, 'Tom Brady', 'Patriots, Buccaneers', '2000–22'], [80358, 'Drew Brees', 'Chargers, Saints', '2001–20'], [71940, 'Peyton Manning', 'Colts, Broncos', '1998–2015'], [71838, 'Brett Favre', 'Packers and others', '1991–2010'], [66274, 'Aaron Rodgers', 'Packers and others', '2005–'], [64516, 'Matthew Stafford', 'Lions, Rams', '2009–'], [64088, 'Ben Roethlisberger', 'Steelers', '2004–21']],
      ptd: [[649, 'Tom Brady', 'Patriots, Buccaneers', '2000–22'], [571, 'Drew Brees', 'Chargers, Saints', '2001–20'], [539, 'Peyton Manning', 'Colts, Broncos', '1998–2015'], [527, 'Aaron Rodgers', 'Packers and others', '2005–'], [508, 'Brett Favre', 'Packers and others', '1991–2010'], [423, 'Matthew Stafford', 'Lions, Rams', '2009–']],
      ryd: [[18355, 'Emmitt Smith', 'Cowboys, Cardinals', '1990–2004'], [16726, 'Walter Payton', 'Bears', '1975–87'], [16000, 'Frank Gore', '49ers and others', '2005–20'], [15269, 'Barry Sanders', 'Lions', '1989–98'], [14918, 'Adrian Peterson', 'Vikings and others', '2007–21'], [14101, 'Curtis Martin', 'Patriots, Jets', '1995–2005'], [13684, 'LaDainian Tomlinson', 'Chargers, Jets', '2001–11'], [13662, 'Jerome Bettis', 'Rams, Steelers', '1993–2005']],
      rtd: [[164, 'Emmitt Smith', 'Cowboys, Cardinals', '1990–2004'], [145, 'LaDainian Tomlinson', 'Chargers, Jets', '2001–11'], [123, 'Marcus Allen', 'Raiders, Chiefs', '1982–97']],
      rec: [[1549, 'Jerry Rice', '49ers and others', '1985–2004'], [1432, 'Larry Fitzgerald', 'Cardinals', '2004–20'], [1325, 'Tony Gonzalez', 'Chiefs, Falcons', '1997–2013'], [1228, 'Jason Witten', 'Cowboys, Raiders', '2003–20'], [1102, 'Marvin Harrison', 'Colts', '1996–2008'], [1101, 'Cris Carter', 'Vikings and others', '1987–2002'], [1094, 'Tim Brown', 'Raiders, Buccaneers', '1988–2004']],
      recyd: [[22895, 'Jerry Rice', '49ers and others', '1985–2004'], [17492, 'Larry Fitzgerald', 'Cardinals', '2004–20'], [15934, 'Terrell Owens', '49ers and others', '1996–2010'], [15292, 'Randy Moss', 'Vikings and others', '1998–2012'], [15208, 'Isaac Bruce', 'Rams, 49ers', '1994–2009'], [15127, 'Tony Gonzalez', 'Chiefs, Falcons', '1997–2013'], [14934, 'Tim Brown', 'Raiders, Buccaneers', '1988–2004'], [14731, 'Steve Smith Sr.', 'Panthers, Ravens', '2001–16'], [14345, 'Reggie Wayne', 'Colts', '2001–14'], [14185, 'Andre Johnson', 'Texans and others', '2003–16']],
      rectd: [[197, 'Jerry Rice', '49ers and others', '1985–2004'], [156, 'Randy Moss', 'Vikings and others', '1998–2012'], [153, 'Terrell Owens', '49ers and others', '1996–2010'], [130, 'Cris Carter', 'Vikings and others', '1987–2002'], [128, 'Marvin Harrison', 'Colts', '1996–2008'], [121, 'Larry Fitzgerald', 'Cardinals', '2004–20']],
      sack: [[200, 'Bruce Smith', 'Bills, Washington', '1985–2003'], [198, 'Reggie White', 'Eagles, Packers', '1985–2000'], [160, 'Kevin Greene', 'Rams and others', '1985–99'], [159.5, 'Julius Peppers', 'Panthers and others', '2002–18'], [150.5, 'Chris Doleman', 'Vikings and others', '1985–99'], [141.5, 'Michael Strahan', 'Giants', '1993–2007']],
      dint: [[81, 'Paul Krause', 'Washington, Vikings', '1964–79'], [79, 'Emlen Tunnell', 'Giants, Packers', '1948–61'], [71, 'Rod Woodson', 'Steelers and others', '1987–2003'], [68, 'Dick "Night Train" Lane', 'Rams and others', '1952–65'], [65, 'Ken Riley', 'Bengals', '1969–83'], [65, 'Charles Woodson', 'Raiders, Packers', '1998–2015'], [63, 'Ronnie Lott', '49ers and others', '1981–94']],
      fgm: [[599, 'Adam Vinatieri', 'Patriots, Colts', '1996–2019'], [565, 'Morten Andersen', 'Saints and others', '1982–2007'], [538, 'Gary Anderson', 'Steelers and others', '1982–2004'], [495, 'Jason Hanson', 'Lions', '1992–2012'], [478, 'John Carney', 'Chargers and others', '1988–2010'], [471, 'Matt Stover', 'Ravens and others', '1991–2009']],
    },
  },
};
const RR_KEYS = ['pyd', 'ptd', 'ryd', 'rtd', 'rec', 'recyd', 'rectd', 'sack', 'dint', 'fgm'];
// the team modes keep their books under shorter names
const RR_FROM_BOOK = { py: 'pyd', ptd: 'ptd', ry: 'ryd', rtd: 'rtd', rc: 'rec', rcy: 'recyd', rctd: 'rectd', sk: 'sack', int: 'dint', fgm: 'fgm' };
function realList(lvl, tb, k) { const L = REAL_REC[lvl]; return (L && L[tb] && L[tb][k]) || null; }
// where a mark would place on a real list (ties share a place); null past the end of the list
function realRank(list, v) { if (!list || !(v > 0)) return null; const r = 1 + list.filter(e => e[0] > v).length; return r <= list.length ? r : null; }
const rrFmt = v => (Math.round((v || 0) * 10) / 10).toLocaleString();
const rrOrd = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
// "No. 3 all-time", "the record", or how far off the list you are
function realRankText(list, v) {
  if (!list || !(v > 0)) return ''; const r = realRank(list, v); const top = list[0][0];
  if (v > top) return 'The record';
  if (r === 1) return 'Tied for the record';
  if (r) return `No. ${r} all-time`;
  const last = list[list.length - 1][0]; return list.length === 1 ? `${rrFmt(last - v)} short of the record` : `${rrFmt(last - v)} short of the top ${list.length}`;
}
// a real list with your mark merged in, for display
function realListRows(list, me) {
  const rows = list.map(e => ({ v: e[0], n: e[1], t: e[2], y: e[3] }));
  if (me && me.v > 0) { const at = rows.findIndex(r => me.v > r.v); const mine = Object.assign({ me: true }, me); if (at >= 0) rows.splice(at, 0, mine); else rows.push(mine); }
  let place = 0, prev = null; rows.forEach((r, i) => { if (r.v !== prev) place = i + 1; prev = r.v; r.rk = place; });
  return rows;
}
function realTableHTML(list, me, title) {
  const rows = realListRows(list, me); const outside = me && me.v > 0 && !realRank(list, me.v) && !(me.v > list[0][0]);
  return `<div class="rrt"><div class="small"><b>${esc(title)}</b></div><table class="mini wide">${rows.map(r => `<tr class="${r.me ? 'me' : ''}"><td class="num muted small">${outside && r.me ? '—' : r.rk}</td><td>${r.me ? `<b>${esc(r.n)}</b>` : esc(r.n)} <span class="small muted">${esc(r.t || '')}${r.y ? ', ' + esc(String(r.y)) : ''}</span></td><td class="num"><b>${rrFmt(r.v)}</b></td></tr>`).join('')}</table></div>`;
}

/* ---------- Player Career: your real numbers ---------- */
const cRealLvlName = lvl => (lvl === 'nfl' ? 'NFL' : 'FBS');
function cRealTotals(lvl, withCurrent) {
  const t = {}; const add = st => Object.entries(st || {}).forEach(([k, v]) => { if (typeof v === 'number') t[k] = (t[k] || 0) + v; });
  ((cs.p && cs.p.seasons) || []).filter(s => s.lvl === lvl).forEach(s => add(s.st)); if (withCurrent && cs.lvl === lvl && cs.ss && cInSeason()) add(cs.ss.st); return t;
}
function cRealBest(lvl, withCurrent) {
  const b = {}; const see = (st, y) => Object.entries(st || {}).forEach(([k, v]) => { if (typeof v === 'number' && v > 0 && (!b[k] || v > b[k].v)) b[k] = { v, y }; });
  ((cs.p && cs.p.seasons) || []).filter(s => s.lvl === lvl).forEach(s => see(s.st, s.year)); if (withCurrent && cs.lvl === lvl && cs.ss && cInSeason()) see(cs.ss.st, cs.year + ' so far'); return b;
}
// at the end of each college or NFL season: real records broken, and moves up the all-time lists
function cRealCheck(e) {
  if (!e || (e.lvl !== 'col' && e.lvl !== 'nfl')) return; const lvl = e.lvl; const X_ = CX(); const H = X_.rrec || (X_.rrec = {}); const RK = X_.rrank || (X_.rrank = {});
  const me = cName(cs.p); const tot = cRealTotals(lvl, false); const lg = cRealLvlName(lvl);
  RR_KEYS.forEach(k => {
    [['season', (e.st || {})[k] || 0], ['career', tot[k] || 0]].forEach(([tb, v]) => {
      const list = realList(lvl, tb, k); if (!list || !(v > 0)) return; const key = lvl + ':' + tb + ':' + k; const what = `${lg} ${tb === 'season' ? 'single-season' : 'career'} ${CREC_KEYS[k].toLowerCase()}`;
      // NFL single-season records have their own book (cs.lrec) since 9.x; everything else is checked here
      if (!(lvl === 'nfl' && tb === 'season')) {
        const held = H[key]; const mark = held ? held.v : list[0][0];
        if (v > mark) {
          H[key] = { v, y: cs.year };
          if (!held) { const log = cs.crLog || (cs.crLog = []); log.push({ y: cs.year, wk: cs.week, lvl, team: lg, tb: lvl === 'nfl' ? 'nflc' : tb === 'season' ? 'fbs' : 'fbsc', k, v, pv: list[0][0], pn: list[0][1], py: list[0][3], real: true, mt: e.team }); if (log.length > 300) log.splice(0, log.length - 300);
            cNews(`History! ${me} breaks the ${what} record: ${rrFmt(v)}. The old mark was ${rrFmt(list[0][0])}, ${list[0][1]} (${list[0][3]}).`, 'big'); folGain(tb === 'career' ? 120000 : 80000); if (lvl === 'nfl') cUnlock('c_league'); if (log.length >= 10) cUnlock('c_ten'); }
          return;
        }
      }
      // not a record, but maybe a new place on the all-time list
      const r = realRank(list, v); if (!r || r === 1) return; const was = RK[key];
      if (tb === 'season') { if (!was || r < was) { RK[key] = r; cNews(`${me}'s ${rrFmt(v)} ${CREC_KEYS[k].toLowerCase()} this season rank No. ${r} in ${lg} history.`, 'win'); } return; }
      if (!was || r < was) { RK[key] = r; const passed = list[r - 1]; cNews(`${me} moves to No. ${r} on the ${lg} career list for ${CREC_KEYS[k].toLowerCase()} (${rrFmt(v)})${passed && passed[0] < v ? ', past ' + passed[1] : ''}.`, 'win'); }
    });
  });
}
{ const _rs = cRecSeason; cRecSeason = function (e) { _rs.apply(this, arguments); try { cRealCheck(e); } catch (err) { if (typeof console !== 'undefined') console.error('real records', err); } }; }

/* ---------- Player Career: the records page ---------- */
const CREC_VIEWS = [['mine', 'My records'], ['books', 'Team books'], ['col', 'College'], ['nfl', 'NFL'], ['pb', 'Bests']];
const cTeamLabel = (l, t) => (l === 'hs' ? t : l === 'nfl' ? nflName(t) : cTeamName(t));
const cTbName = tb => ({ game: 'single game', season: 'single season', career: 'career with the team', league: 'NFL single season', fbs: 'FBS single season', fbsc: 'FBS career', nflc: 'NFL career' }[tb] || tb);
function cRecLogItem(x) {
  const was = `was ${rrFmt(x.pv)}${x.pn ? ', ' + esc(x.pn) : ''}${x.py ? ' (' + esc(String(x.py)) + ')' : ''}`;
  return `<li><span class="when">${x.y}</span><span>${esc(CREC_KEYS[x.k] || x.k)}, ${esc(cTbName(x.tb))}: <b>${rrFmt(x.v)}</b> <span class="muted">(${was})</span></span></li>`;
}
// records you broke, grouped by where: each team, then the real FBS and NFL books
function cBrokeGroups() {
  const G = []; const at = {};
  (cs.crLog || []).forEach(x => { const real = x.real || x.tb === 'league'; const key = real ? 'real:' + (x.lvl === 'nfl' ? 'nfl' : 'col') : x.lvl + ':' + x.team; if (!at[key]) { at[key] = { key, real, lvl: x.lvl, team: x.team, list: [] }; G.push(at[key]); } at[key].list.push(x); });
  const yrs = (lvl, team) => { const ys = ((cs.p && cs.p.seasons) || []).filter(s => s.lvl === lvl && s.team === team).map(s => s.year); return ys.length ? (Math.min(...ys) === Math.max(...ys) ? String(ys[0]) : Math.min(...ys) + '–' + Math.max(...ys)) : ''; };
  const now = cTeamNow();
  G.forEach(g => { g.name = g.real ? (g.lvl === 'nfl' ? 'NFL record book' : 'FBS record book') : cTeamLabel(g.lvl, g.team); g.when = g.real ? '' : yrs(g.lvl, g.team); g.now = !g.real && g.lvl === cs.lvl && g.team === now; });
  return G.sort((a, b) => (b.real - a.real) || (b.now - a.now));
}
function cBrokeListHTML(G, limit) {
  return G.map(g => `<div class="rrg"><div class="row between"><b>${esc(g.name)}</b><span class="small muted">${g.real ? 'real records' : (g.when ? esc(g.when) : '') + (g.now ? ' · your team now' : '')}</span></div><ul class="news">${g.list.slice().reverse().slice(0, limit || 999).map(cRecLogItem).join('')}</ul></div>`).join('');
}
// how many marks you hold right now in every book
function cHeldNow() {
  let n = 0; Object.values(cs.trec || {}).forEach(R_ => ['game', 'season', 'career'].forEach(t => Object.values(R_[t] || {}).forEach(x => { if (x && x.me) n++; })));
  const real = Object.keys((cs.x && cs.x.rrec) || {}).length + Object.values(cs.lrec || {}).filter(x => x && x.me).length; return { team: n, real };
}
function cRecMine() {
  const A = cs.cach || {}; const ach = CACH.map(([id, name, desc]) => `<div class="ach${A[id] ? ' on' : ''}"><b>${esc(name)}</b><span>${esc(desc)}</span><em>${A[id] ? 'Unlocked ' + A[id].y : 'Locked'}</em></div>`).join('');
  const G = cBrokeGroups(); const H = cHeldNow(); const total = (cs.crLog || []).length; const teams = G.filter(g => !g.real).length;
  const tiles = [['Records broken', total], ['Team records you hold', H.team], ['Real records you hold', H.real], ['Teams', teams]];
  return `<section class="card"><div class="tiles">${tiles.map(([k, v]) => `<div><span class="k">${k}</span><span class="v">${v}</span></div>`).join('')}</div>${cRankHighlightsHTML()}</section>
   <section class="card"><div class="eyebrow">Records you broke</div>${G.length ? cBrokeListHTML(G) : '<p class="muted">None yet. Every team you play for has its own record book, and the real FBS and NFL records are on the College and NFL sections above.</p>'}</section>
   <section class="card"><div class="eyebrow">Achievements</div><div class="achs">${ach}</div></section>`;
}
// your best places on the real all-time lists
function cRankHighlights() {
  const out = [];
  ['col', 'nfl'].forEach(lvl => { const tot = cRealTotals(lvl, true); const best = cRealBest(lvl, true);
    RR_KEYS.forEach(k => [['career', tot[k] || 0], ['season', best[k] ? best[k].v : 0]].forEach(([tb, v]) => { const list = realList(lvl, tb, k); if (!list || !(v > 0)) return; const r = v > list[0][0] ? 0 : realRank(list, v); if (r == null) return; out.push({ lvl, tb, k, v, r }); })); });
  return out.sort((a, b) => a.r - b.r);
}
function cRankHighlightsHTML() {
  const L = cRankHighlights(); if (!L.length) return '';
  return `<ul class="plainlist small mt">${L.slice(0, 8).map(x => `<li><span class="pill ${x.r <= 1 ? 'maize' : 'good'}">${x.r === 0 ? 'Record' : 'No. ' + x.r}</span> ${esc(cRealLvlName(x.lvl))} ${x.tb === 'season' ? 'single-season' : 'career'} ${esc(CREC_KEYS[x.k].toLowerCase())}: <b>${rrFmt(x.v)}</b></li>`).join('')}</ul>`;
}
// every team's book, including the ones you left
function cRecBooks() {
  const p = cs.p; const now = cTeamNow();
  if (now && (cs.lvl === 'hs' || cs.lvl === 'col' || cs.lvl === 'nfl')) cTeamRec(cs.lvl, now);
  const keys = Object.keys(cs.trec || {}); if (!keys.length) return '<section class="card"><p class="muted">Your first team\'s record book shows up here once you play.</p></section>';
  const curKey = cs.lvl + ':' + now; let sel = cui.recBook && (cs.trec || {})[cui.recBook] ? cui.recBook : (cs.trec || {})[curKey] ? curKey : keys[keys.length - 1];
  const R_ = cs.trec[sel]; const lvl = R_.lvl, team = R_.team; const isNow = sel === curKey;
  const seasons = p.seasons.filter(s => s.lvl === lvl && s.team === team);
  const tot = {}; seasons.forEach(s => Object.entries(s.st || {}).forEach(([k, v]) => { tot[k] = (tot[k] || 0) + v; })); if (isNow && cs.ss && cInSeason()) Object.entries(cs.ss.st || {}).forEach(([k, v]) => { tot[k] = (tot[k] || 0) + v; });
  const bestS = {}; seasons.forEach(s => Object.entries(s.st || {}).forEach(([k, v]) => { if (!bestS[k] || v > bestS[k]) bestS[k] = v; })); if (isNow && cs.ss && cInSeason()) Object.entries(cs.ss.st || {}).forEach(([k, v]) => { if (!bestS[k] || v > bestS[k]) bestS[k] = v; });
  const B = cs.pb || { game: {} }; const mine = crecKeysFor(p.pos).concat(p.two ? crecKeysFor(p.two) : []);
  const keysShown = Object.keys(CREC_KEYS).filter(k => mine.includes(k) || ['game', 'season', 'career'].some(t => R_[t][k] && R_[t][k].me));
  const youOf = (tb, k) => tb === 'game' ? (isNow && B.game[k] && B.game[k].lvl === lvl ? B.game[k].v : 0) : tb === 'season' ? bestS[k] || 0 : tot[k] || 0;
  const rows = tb => keysShown.map(k => { const r = R_[tb][k]; const you = youOf(tb, k); const pct = r.v ? Math.min(100, Math.round(you / r.v * 100)) : 0;
    return `<tr class="${r.me ? 'me' : ''}"><td>${esc(CREC_KEYS[k])}</td><td class="num"><b>${rrFmt(r.v)}</b></td><td>${r.me ? '<b>You</b>' : esc(r.n)} <span class="muted small">${r.y || ''}</span></td><td class="num small">${r.me ? '—' : you ? `${rrFmt(you)} <span class="muted">(${pct}%)</span>` : '—'}</td></tr>`; }).join('');
  const label = k => { const x = cs.trec[k]; return cTeamLabel(x.lvl, x.team) + (k === curKey ? ' (now)' : ''); };
  const pick = keys.length > 1 ? `<label class="fld inl"><span>Team</span><select data-act="crecbook" aria-label="Team record book">${keys.slice().reverse().map(k => `<option value="${esc(k)}" ${k === sel ? 'selected' : ''}>${esc(label(k))}</option>`).join('')}</select></label>` : '';
  const held = ['game', 'season', 'career'].reduce((a, t) => a + Object.values(R_[t]).filter(x => x.me).length, 0);
  return `${typeof xLegendsHTML === 'function' ? xLegendsHTML() : ''}<section class="card"><div class="head"><div><div class="eyebrow">${{ hs: 'High school', col: 'College', nfl: 'NFL' }[lvl]} record book</div><h2 class="h2">${esc(cTeamLabel(lvl, team))}</h2></div><p class="hint">${seasons.length ? `${seasons.length} season${seasons.length === 1 ? '' : 's'} here. ` : ''}You hold ${held} of its records.${isNow ? '' : ' You no longer play here; the book is kept as you left it.'}</p></div>${pick}</section>
   ${['game', 'season', 'career'].map(tb => `<section class="card"><div class="eyebrow">${tb === 'game' ? 'Single game' : tb === 'season' ? 'Single season' : 'Career with the team'}</div><div class="tw"><table class="tbl"><thead><tr><th>Record</th><th>Mark</th><th>Held by</th><th>${tb === 'game' ? 'Your best here' : tb === 'season' ? 'Your best season here' : 'You here'}</th></tr></thead><tbody>${rows(tb)}</tbody></table></div></section>`).join('')}`;
}
// the real lists for college or the NFL, with your numbers merged in
function cRecReal(lvl) {
  const p = cs.p; const lg = cRealLvlName(lvl); const tot = cRealTotals(lvl, true); const best = cRealBest(lvl, true); const L = cs.lrec || {};
  const played = (p.seasons || []).some(s => s.lvl === lvl) || cs.lvl === lvl;
  const mine = crecKeysFor(p.pos).concat(p.two ? crecKeysFor(p.two) : []); let keys = RR_KEYS.filter(k => mine.includes(k) && (realList(lvl, 'season', k) || realList(lvl, 'career', k)));
  const all = cui.recAll || !keys.length; if (all) keys = RR_KEYS.filter(k => realList(lvl, 'season', k) || realList(lvl, 'career', k));
  const me = cName(p);
  const cards = keys.map(k => {
    const sl = realList(lvl, 'season', k), cl = realList(lvl, 'career', k); const b = best[k]; const c = tot[k] || 0;
    const seasonMark = lvl === 'nfl' && L[k] && L[k].me ? { v: L[k].v, y: L[k].y } : null;
    const line = [sl && b ? `Best season ${rrFmt(b.v)} (${b.y}): <b>${realRankText(sl, b.v)}</b>` : '', cl && c ? `Career ${rrFmt(c)}: <b>${realRankText(cl, c)}</b>` : ''].filter(Boolean).join(' · ');
    return `<section class="card"><div class="head"><div><div class="eyebrow">${esc(lg)}</div><h2 class="h3">${esc(CREC_KEYS[k])}</h2></div>${line ? `<p class="small">${line}</p>` : ''}${seasonMark ? '<span class="pill maize">You hold the record</span>' : ''}</div>
     <div class="grid2">${sl ? realTableHTML(sl, played && b ? { v: b.v, n: me, t: 'You', y: b.y } : null, 'Single season') : ''}${cl ? realTableHTML(cl, played && c ? { v: c, n: me, t: 'You', y: 'so far' } : null, 'Career') : ''}</div></section>`;
  }).join('');
  return `<section class="card"><div class="head"><div><div class="eyebrow">${lg} records</div><h2 class="h2">${lvl === 'nfl' ? 'The NFL record book' : 'The FBS record book'}</h2></div><p class="hint">The real ${lvl === 'nfl' ? 'NFL' : 'major college (FBS)'} records through the ${REAL_THRU} season, with you placed among them. Each list shows only the places we are sure of. ${lvl === 'nfl' ? 'NFL totals count only your NFL games.' : 'College totals count every school you played for.'}</p></div>
   ${!all || cui.recAll ? `<button class="btn ghost sm" data-act="crecall">${cui.recAll ? 'Only my position\'s records' : 'Show every record'}</button>` : ''}</section>${cards || '<section class="card"><p class="muted">No real records are kept for your position.</p></section>'}`;
}
function cRecBests() {
  const p = cs.p; const keys = crecKeysFor(p.pos).concat(p.two ? crecKeysFor(p.two) : []); const B = cs.pb || { game: {}, season: {} };
  return `<section class="card"><div class="eyebrow">Personal bests</div><div class="tw"><table class="tbl"><thead><tr><th>Stat</th><th>Best game</th><th></th><th>Best season</th><th></th></tr></thead><tbody>${[...new Set(keys)].map(k => { const g = B.game[k], s = B.season[k]; return `<tr><td>${esc(CREC_KEYS[k])}</td><td class="num"><b>${g ? rrFmt(g.v) : '—'}</b></td><td class="muted small">${g ? g.y + (g.opp ? ' vs. ' + esc(g.opp) : '') : ''}</td><td class="num"><b>${s ? rrFmt(s.v) : '—'}</b></td><td class="muted small">${s ? s.y + ' · ' + ({ hs: 'High school', col: 'College', nfl: 'NFL' }[s.lvl] || '') : ''}</td></tr>`; }).join('')}</tbody></table></div></section>`;
}
function vCRecords() {
  const v = CREC_VIEWS.some(x => x[0] === cui.recV) ? cui.recV : 'mine';
  const body = v === 'books' ? cRecBooks() : v === 'col' ? cRecReal('col') : v === 'nfl' ? cRecReal('nfl') : v === 'pb' ? cRecBests() : cRecMine();
  return `<section class="card"><div class="head"><div><div class="eyebrow">Record book</div><h2 class="h2">Records</h2></div><p class="hint">Your records on every team you played for, and the real FBS and NFL records with your place among them.</p></div>${seg('crecv', v, CREC_VIEWS)}</section>${body}`;
}
// the end of a career: every record you broke, and where you rank all-time
function cRetiredRecordsHTML() {
  const G = cBrokeGroups(); const L = cRankHighlights(); if (!G.length && !L.length) return '';
  return `<section class="card"><div class="head"><div><div class="eyebrow">The record book</div><h2 class="h3">${(cs.crLog || []).length} record${(cs.crLog || []).length === 1 ? '' : 's'} broken</h2></div><button class="btn ghost sm" data-act="crecgo">See every record</button></div>
   ${L.length ? `<p class="small"><b>All-time:</b></p>${cRankHighlightsHTML()}` : ''}${G.length ? `<div class="mt">${cBrokeListHTML(G, 6)}</div>` : ''}</section>`;
}
{ const _rb = vCRetiredBase; vCRetiredBase = function () { const h = _rb.apply(this, arguments); let add = ''; try { add = cRetiredRecordsHTML(); } catch (e) { add = ''; } if (!add) return h; const i = h.indexOf('</section>'); return i < 0 ? h + add : h.slice(0, i + 10) + add + h.slice(i + 10); }; }
Object.assign(actions, {
  crecv(d) { cui.recV = d.v; render(); },
  crecall() { cui.recAll = !cui.recAll; render(); },
  crecgo() { cui.recV = 'mine'; cui.tab = 'records'; render(); window.scrollTo(0, 0); },
});
document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || t.dataset.act !== 'crecbook') return; cui.recBook = t.value; render(); });

/* ---------- the team modes: real records for your players, past programs' books ---------- */
// real records your players break (X().rrecT) are logged with the program's book
function teamRealCheck() {
  if (typeof state === 'undefined' || !state || isComm()) return; const lvl = isPro() ? 'nfl' : 'col'; const S = X().rrecT || (X().rrecT = {}); const lg = cRealLvlName(lvl);
  const hit = (tb, bk, v, n) => { const rk = RR_FROM_BOOK[bk]; const list = realList(lvl, tb, rk); if (!list || !(v > 0)) return; const key = lvl + ':' + tb + ':' + rk; const cur = S[key]; const mark = cur ? cur.v : list[0][0]; if (v <= mark) return;
    S[key] = { v, n, s: state.season, prog: myName() }; if (cur && cur.n === n && cur.prog === myName()) return;
    const log = state.recLog || (state.recLog = []); log.push({ s: state.season, wk: 0, tbl: tb === 'season' ? 'real' : 'realc', k: bk, v, n, pv: mark, pn: cur ? cur.n : list[0][1], ps: cur ? cur.s : list[0][3], prog: myName() }); if (log.length > 300) log.splice(0, log.length - 300);
    addNews(`History: ${n} of ${myName()} sets the ${lg} ${tb === 'season' ? 'single-season' : 'career'} record for ${recLabel('season', bk).toLowerCase()} (${rrFmt(v)}). The old mark: ${rrFmt(mark)}, ${cur ? cur.n : list[0][1]}.`, 'big'); };
  (state.roster || []).forEach(p => Object.keys(RR_FROM_BOOK).forEach(bk => hit('season', bk, (p.st || {})[bk], p.n)));
  let ct = {}; try { ct = careerTable(); } catch (e) { ct = {}; } Object.keys(RR_FROM_BOOK).forEach(bk => { const a = ct[bk]; if (a) hit('career', bk, a.v, a.n); });
}
{ const _cc = careerRecCheck; careerRecCheck = function () { _cc.apply(this, arguments); try { teamRealCheck(); } catch (e) { if (typeof console !== 'undefined') console.error('real records', e); } }; }
// every new entry in the log remembers the program it was set at
{ const _rb = recordBroken; recordBroken = function () { const L0 = state.recLog ? state.recLog.length : 0; const last0 = state.recLog && state.recLog[L0 - 1]; _rb.apply(this, arguments); const L = state.recLog || []; const x = L[L.length - 1]; if (x && x !== last0 && !x.prog) x.prog = myName(); }; }
// taking a job somewhere else: keep the old program's book
{ const _sp = switchProgram; switchProgram = function () {
  try { if (state && state.book && (Object.keys(state.book.game || {}).length || Object.keys(state.book.season || {}).length)) { const P_ = X().pastBooks || (X().pastBooks = []); const B = JSON.parse(JSON.stringify(state.book)); try { B.careerNow = careerTable(); } catch (e) { /* no stats yet */ } P_.unshift({ id: ME, name: myName(), from: B.since != null ? B.since : null, to: state.season, book: B }); if (P_.length > 8) P_.length = 8; } } catch (e) { /* the move goes ahead */ }
  return _sp.apply(this, arguments); }; }
const TREC_VIEWS = () => [['book', 'Record book'], ['broken', 'Broken'], ['alltime', 'All-time ' + (isPro() ? 'NFL' : 'FBS')]].concat(isComm() ? [] : [['trophies', 'Rivalry trophies']]);
function tRecBookHTML(B, name, current) {
  const row = (lbl, r) => `<tr><td>${esc(lbl)}</td><td class="num"><b>${r ? rrFmt(r.v) : '—'}</b></td><td>${r ? (r.base ? '<span class="muted">Program record from before your time</span>' : esc(r.n)) : '<span class="muted">Nobody yet</span>'}</td><td class="muted small">${r ? (r.s || '') + (r.opp ? ' vs. ' + esc(r.opp) : '') : ''}${current && r && r.s === state.season && state.phase !== 'offseason' ? ' <span class="pill maize">New</span>' : ''}${r && r.cur ? ' <span class="pill ghost">Active</span>' : ''}</td></tr>`;
  const tbl = (title, rows, hint) => `<section class="card"><div class="eyebrow">${title}</div>${hint ? `<p class="hint">${hint}</p>` : ''}<div class="tw"><table class="tbl"><thead><tr><th>Record</th><th>Mark</th><th>Held by</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
  const team = Object.entries(TEAM_REC).map(([k, [l]]) => row(l, (B.team || {})[k])).join('');
  const game = Object.entries(BOOK_KEYS).map(([k, [l]]) => row(l, (B.game || {})[k])).join('') + row('Points in a game', (B.game || {}).pts);
  const season = Object.entries(BOOK_KEYS).map(([k, [l]]) => row(l, (B.season || {})[k])).join('');
  const act = current ? new Set(state.roster.map(p => p.n)) : new Set(); const ctop = B.careerTop || {};
  const career = Object.entries(BOOK_KEYS).map(([k, [l]]) => row(l, ctop[k] ? Object.assign({}, ctop[k], { cur: act.has(ctop[k].n) }) : null)).join('');
  return `<div class="grid2"><div class="col">${tbl('Team records', team)}${tbl('Single game', game)}</div><div class="col">${tbl('Single season', season)}${tbl('Career', career, current ? 'Career totals with your program. Updated at the end of each season.' : `Career totals at ${esc(name)} when you left.`)}</div></div>`;
}
function tRecBook() {
  const past = (state.x && state.x.pastBooks) || []; const i = Math.max(-1, Math.min(past.length - 1, ui.recBook == null ? -1 : +ui.recBook));
  const cur = i < 0; const P_ = cur ? null : past[i]; const B = cur ? bookOf() : P_.book; const name = cur ? myName() : P_.name;
  const got = state.ach || {}; const ach = ACH.filter(a => /^rec_/.test(a[0])).map(([id, nm, desc, pts]) => `<div class="ach${got[id] ? ' on' : ''}"><b>${esc(nm)}</b><span>${esc(desc)}</span><em>${got[id] ? 'Unlocked ' + got[id].s : pts + ' pts'}</em></div>`).join('');
  const pick = past.length ? `<label class="fld inl"><span>Program</span><select data-act="trecbook" aria-label="Program record book"><option value="-1" ${cur ? 'selected' : ''}>${esc(myName())} (now)</option>${past.map((x, j) => `<option value="${j}" ${j === i ? 'selected' : ''}>${esc(x.name)}${x.from != null ? ` (${x.from}–${x.to})` : ` (to ${x.to})`}</option>`).join('')}</select></label>` : '';
  return `<section class="card"><div class="head"><div><div class="eyebrow">Record book · ${esc(name)}</div><h2 class="h3">${cur ? 'The program\'s records' : 'Your old program\'s records'}</h2>${cur ? csvBtn('records') : ''}</div><p class="hint">${cur ? 'Breaking a mark set by someone else, or in an earlier season, is news and counts toward the achievements below.' : 'Kept as it was when you left.'}</p></div>${pick}${cur ? `<div class="achs">${ach}</div>` : ''}</section>${tRecBookHTML(B, name, cur)}`;
}
function tRecBroken() {
  const L = (state.recLog || []).slice().reverse(); if (!L.length) return '<section class="card"><p class="muted">No records broken yet. Players who set new marks show up here, at every program you run.</p></section>';
  const G = []; const at = {}; L.forEach(x => { const k = x.prog || ''; if (!at[k]) { at[k] = { k, list: [] }; G.push(at[k]); } at[k].list.push(x); });
  const what = x => x.tbl === 'team' ? 'team record' : x.tbl === 'game' ? 'single game' : x.tbl === 'season' ? 'single season' : x.tbl === 'real' ? `${isPro() ? 'NFL' : 'FBS'} single-season record` : x.tbl === 'realc' ? `${isPro() ? 'NFL' : 'FBS'} career record` : 'career';
  const item = x => `<li><span class="when">${x.s}${x.wk ? ' · Wk ' + x.wk : ''}</span><span><b>${esc(x.n)}</b>: ${esc(recLabel(x.tbl === 'real' || x.tbl === 'realc' ? 'season' : x.tbl, x.k).toLowerCase())}, ${what(x)}, <b>${rrFmt(x.v)}</b> <span class="muted">(was ${rrFmt(x.pv)}${x.pn === 'Before your time' ? ', the old program record' : ', ' + esc(x.pn) + (x.ps ? ' ' + x.ps : '')})</span></span></li>`;
  return `<section class="card"><div class="eyebrow">Records broken</div><p class="hint">${L.length} in all, newest first.</p>${G.map(g => `<div class="rrg"><div class="row between"><b>${esc(g.k || (G.length > 1 ? 'Earlier seasons' : myName()))}</b>${g.k === myName() ? '<span class="small muted">your program now</span>' : ''}</div><ul class="news">${g.list.map(item).join('')}</ul></div>`).join('')}</section>`;
}
function tRecAllTime() {
  const lvl = isPro() ? 'nfl' : 'col'; const lg = cRealLvlName(lvl); const B = bookOf(); const S = (state.x && state.x.rrecT) || {}; let ct = {}; try { ct = careerTable(); } catch (e) { ct = {}; }
  const cards = Object.entries(RR_FROM_BOOK).map(([bk, rk]) => {
    const sl = realList(lvl, 'season', rk), cl = realList(lvl, 'career', rk); if (!sl && !cl) return '';
    const s = (B.season || {})[bk]; const c = ct[bk]; const sMe = s && !s.base ? { v: s.v, n: s.n, t: myName(), y: s.s } : null; const cMe = c ? { v: c.v, n: c.n, t: myName(), y: 'with you' } : null;
    const held = ['season', 'career'].map(tb => S[lvl + ':' + tb + ':' + rk]).filter(x => x);
    const line = [sMe && sl ? `Your program's best season: <b>${realRankText(sl, sMe.v)}</b>` : '', cMe && cl ? `Best career: <b>${realRankText(cl, cMe.v)}</b>` : ''].filter(Boolean).join(' · ');
    return `<section class="card"><div class="head"><div><div class="eyebrow">${esc(lg)}</div><h2 class="h3">${esc(recLabel('season', bk))}</h2></div>${line ? `<p class="small">${line}</p>` : ''}${held.length ? held.map(h => `<span class="pill maize">${esc(h.n)}, ${esc(h.prog)}: ${rrFmt(h.v)}</span>`).join(' ') : ''}</div>
     <div class="grid2">${sl ? realTableHTML(sl, sMe, 'Single season') : ''}${cl ? realTableHTML(cl, cMe, 'Career') : ''}</div></section>`;
  }).join('');
  return `<section class="card"><div class="head"><div><div class="eyebrow">All-time ${lg}</div><h2 class="h3">The real record book</h2></div><p class="hint">The real ${lvl === 'nfl' ? 'NFL' : 'major college (FBS)'} records through the ${REAL_THRU} season, with your program's best placed among them. ${lvl === 'col' ? 'Career marks here count only the years a player spent with you.' : ''} Break one and it's news.</p></div></section>${cards}`;
}
function vRecords() {
  const v = TREC_VIEWS().some(x => x[0] === ui.recV) ? ui.recV : 'book';
  const body = v === 'broken' ? tRecBroken() : v === 'alltime' ? tRecAllTime() : v === 'trophies' ? vX2Trophy() : tRecBook();
  return `<section class="card"><div class="head"><div><div class="eyebrow">Records · ${esc(myName())}</div><h2 class="h2">Records</h2></div><p class="hint">The program's record book, every record broken under you, the real ${isPro() ? 'NFL' : 'FBS'} records${isComm() ? '' : ' and your rivalry trophies'}.</p></div>${seg('trecv', v, TREC_VIEWS())}</section>${body}`;
}
Object.assign(actions, { trecv(d) { ui.recV = d.v; render(); } });
document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || t.dataset.act !== 'trecbook') return; ui.recBook = +t.value; render(); });
