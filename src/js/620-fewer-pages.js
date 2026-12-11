/* ===================== 10.07: fewer pages ===================== */
// Pages that were small or overlapped now live inside the page they belong to. Nothing in a save is dropped: the
// old tab names still work in links and send you to the new place.
//   Pick'em            -> the Pregame show (make your picks against the three hosts; beating them counts toward legacy)
//   Front page         -> the top of the Fan feed (the headline, with the full page a tap away)
//   The story so far   -> History (Player Career: Stats)
//   Rivalry trophies   -> Records
//   Game day & business -> Facilities, renamed Stadium & facilities
//   Camp & goals       -> position battles on the Depth chart, growth goals on the Roster
const GONE_TABS = { pickem: 'pregame', paper: 'feed', story: 'history', trophy: 'records', biz: 'fac', camp: 'depth' };
const GONE_CTABS = { cpaper: 'cfeed', cstory: 'stats' };
(function slimTabs() { const fac = TABS.find(t => t[0] === 'fac'); if (fac) fac[1] = 'Stadium & facilities'; })();
// where an old tab name goes now, and which part of that page to open
function slimTarget(k) {
  if (k === 'story') { ui.histV = 'story'; return isComm() ? 'clegacy' : 'history'; }
  if (k === 'trophy') ui.recV = 'trophies';
  if (k === 'biz' && !bizOn()) return 'office';
  return GONE_TABS[k] || k;
}
{
  const _t = actions.tab; actions.tab = function (d) { return _t.call(this, d && GONE_TABS[d.tab] ? Object.assign({}, d, { tab: slimTarget(d.tab) }) : d); };
  const _c = actions.ctab; actions.ctab = function (d) { if (d && d.tab === 'cstory') cui.statsV = 'story'; return _c.call(this, d && GONE_CTABS[d.tab] ? Object.assign({}, d, { tab: GONE_CTABS[d.tab] }) : d); };
  const _r = renderAD; renderAD = function () { if (ui && GONE_TABS[ui.tab]) ui.tab = slimTarget(ui.tab); return _r.apply(this, arguments); };
  const _v = cViewFor; cViewFor = function (k) { if (GONE_CTABS[k]) { if (k === 'cstory') cui.statsV = 'story'; k = GONE_CTABS[k]; cui.tab = k; } return _v.call(this, k); };
}

/* ---------- the front page, at the top of the Fan feed ---------- */
function fpTopHTML() {
  let F; try { F = fpStore(); } catch (e) { return ''; } const p = F && F.list && F.list[0]; if (!p) return '';
  return `<article class="card x2paper fptop" aria-label="Front page"><div class="eyebrow">${esc(fpPaper())} · ${esc(p.wl)}, ${p.s}</div><h2 class="x2head">${esc(p.h)}</h2><p class="x2sub">${esc(p.sub)}</p>
   ${p.pog || (p.st && p.st.length) ? `<details><summary class="small">Read the front page</summary>${p.pog ? `<p class="x2pog"><b>Player of the game:</b> ${esc(p.pog.n)}, ${esc(p.pog.pos)}${p.pog.line ? ' · ' + esc(p.pog.line) : ''}</p>` : ''}${p.st && p.st.length ? `<div class="x2cols">${p.st.map(s => `<section><h3>${esc(s.h)}</h3><p>${esc(s.t)}</p></section>`).join('')}</div>` : ''}${p.rec ? `<p class="x2foot">Record: ${esc(p.rec)}</p>` : ''}</details>` : ''}</article>`;
}
{ const _f = vXFeed; vXFeed = function () { return fpTopHTML() + _f.apply(this, arguments); }; }

/* ---------- Pick'em, on the Pregame show ---------- */
// Your picks are kept with the week's show (show.you); your season record against the hosts is S.me. Old Pick'em
// seasons stay in the save (X().pk) and are listed at the bottom.
{ const _ps = pgStore; pgStore = function () {
  const X_ = xCareer() ? CX() : X(); const yr = xCareer() ? cs.year : state.season; const old = X_.pg;
  if (old && old.s !== yr && old.me && (old.me[0] + old.me[1]) > 0) { const h = old.hist || (old.hist = []); if (!h.some(x => x.s === old.s && x.me)) { h.unshift({ s: old.s, me: old.me.slice(), rec: old.rec.map(r => r.slice()) }); if (h.length > 30) h.length = 30; } }
  return _ps.apply(this, arguments); }; }
{ const _sc = pgScore; pgScore = function (wk) {
  _sc.apply(this, arguments); const S = pgStore(); const show = S.wk[wk]; if (!show || !show.scored || show.youScored || !show.you) return; show.youScored = true;
  const me = S.me || (S.me = [0, 0]); let w = 0, n = 0; show.games.forEach(g => { const p = show.you[g.id]; if (g.hw == null || !p) return; n++; if ((p === 'h') === g.hw) { me[0]++; w++; } else me[1]++; });
  if (n >= 3 && w === n && !xCareer()) addNews(`The pregame show: you went ${w}-0 on your picks this week. The hosts want a rematch.`, 'win'); }; }
function pgYouPick(gid, side) {
  const show = pgEnsure(); if (!show || show.scored || !['h', 'a'].includes(side)) return false; const g = show.games.find(x => x.id === gid); if (!g) return false;
  if (!xCareer()) { const gm = state.games.find(x => x.id === gid); if (gm && gm.done) return false; }
  const Y = show.you || (show.you = {}); Y[gid] = side; return true;
}
// seasons you finished ahead of all three hosts, for the legacy score
function pgBeatHosts(h) { return h && h.me && (h.me[0] + h.me[1]) >= 10 && h.rec.every(r => h.me[0] > r[0]); }
function pgYouHTML() {
  const show = pgEnsure(); const S = pgStore(); const me = S.me || [0, 0]; const first = PG_HOSTS.map(h => h.n.split(' ')[0]);
  const stand = [{ n: 'You', w: me[0], l: me[1], me: true }].concat(PG_HOSTS.map((h, i) => ({ n: h.n, w: S.rec[i][0], l: S.rec[i][1] }))).sort((a, b) => b.w - a.w || a.l - b.l);
  const rows = show ? show.games.map(g => { const p = (show.you || {})[g.id]; const done = show.scored || (!xCareer() && (state.games.find(x => x.id === g.id) || {}).done);
    const btn = side => `<button class="btn sm${p === side ? ' primary' : ' ghost'}" data-act="x2you" data-g="${esc(String(g.id))}" data-v="${side}" aria-pressed="${p === side}" ${done ? 'disabled' : ''}>${esc(side === 'h' ? g.hn : g.an)}</button>`;
    const hosts = g.picks.map((x, i) => `${esc(first[i])}: ${esc(x.side === 'h' ? g.hn : g.an)}`).join(' · ');
    return `<tr><td>${btn('a')} <span class="muted">at</span> ${btn('h')}${g.mine ? ' <span class="pill maize">Your game</span>' : ''}<div class="small muted">${hosts}</div></td></tr>`; }).join('') : '';
  const hist = (S.hist || []).filter(h => h.me); const beat = hist.filter(pgBeatHosts).length;
  const pk = !xCareer() && state.x && state.x.pk && state.x.pk.hist && state.x.pk.hist.length ? state.x.pk : null;
  return `<section class="card" id="x2you"><div class="head"><div><div class="eyebrow">Your picks</div><h2 class="h3">Beat the hosts</h2></div><p class="hint">Pick the winners of this week's show games before they're played. Your record against the hosts is kept all season${xCareer() ? '' : ', and each season you finish ahead of all three adds to your legacy score'}.</p></div>
   ${rows ? `<div class="tw"><table class="tbl"><tbody>${rows}</tbody></table></div>` : '<p class="muted small">Picks open when the season starts.</p>'}
   <ol class="xrank mt">${stand.map(e => `<li class="${e.me ? 'me' : ''}"><b>${esc(e.n)}</b><span class="v">${e.w}-${e.l}</span></li>`).join('')}</ol>
   ${hist.length ? `<p class="small mt"><b>Past seasons:</b> ${hist.slice(0, 8).map(h => `${h.s}: ${h.me[0]}-${h.me[1]}${pgBeatHosts(h) ? ' (beat the hosts)' : ''}`).join(' · ')}${beat ? ` · ${beat} season${beat === 1 ? '' : 's'} ahead of all three` : ''}</p>` : ''}
   ${pk ? `<p class="small muted mt"><b>Pick'em, before it joined the show:</b> ${pk.hist.map(h => `${h.s}: ${h.pts} pts, ${rrOrd(h.rank)}`).join(' · ')}</p>` : ''}</section>`;
}
{ const _s = vX2Show; vX2Show = function () { const h = _s.apply(this, arguments); const add = pgYouHTML(); let i = h.indexOf('</section>'); if (i >= 0) { const j = h.indexOf('</section>', i + 10); if (j >= 0) i = j; } return i < 0 ? h + add : h.slice(0, i + 10) + add + h.slice(i + 10); }; }
{ const _ls = legacyScore; legacyScore = function () { const base = _ls.apply(this, arguments); try { const S = state.x && state.x.pg; const n = S ? (S.hist || []).filter(pgBeatHosts).length : 0; return base + Math.round(n * 5 * (LEGACY_MULT[state.settings.diff] || 1)); } catch (e) { return base; } }; }
Object.assign(actions, { x2you(d) { xAfter(pgYouPick(d.g, d.v) ? '' : 'That game is already played.'); } });

/* ---------- The story so far, inside History ---------- */
const histSeg = (cur, own) => seg('histv', cur, [['main', own], ['story', 'The story so far']]);
{
  const wrap = (f, own) => function () { const v = ui.histV === 'story' ? 'story' : 'main'; return `<div class="card slimseg">${histSeg(v, typeof own === 'function' ? own() : own)}</div>` + (v === 'story' ? vX3Story() : f.apply(this, arguments)); };
  vHistory = wrap(vHistory, 'Program history'); vProHistory = wrap(vProHistory, 'Team history'); vCmLegacy = wrap(vCmLegacy, 'Legacy');
  const _st = vCStats; vCStats = function () { const v = cui.statsV === 'story' ? 'story' : 'main'; return `<div class="card slimseg">${histSeg(v, 'Stats')}</div>` + (v === 'story' ? vX3CStory() : _st.apply(this, arguments)); };
}
Object.assign(actions, { histv(d) { if (appMode === 'career') cui.statsV = d.v; else ui.histV = d.v; render(); } });

/* ---------- Game day & business on Facilities; camp battles on the Depth chart, growth goals on the Roster ---------- */
function campParts() { let h = ''; try { h = vXCamp(); } catch (e) { return ['', '']; } const i = h.indexOf('<section class="card"><div class="eyebrow">Growth goals'); return i < 0 ? [h, ''] : [h.slice(0, i), h.slice(i)]; }
const campShown = () => !isComm() && !(typeof isOwner === 'function' && isOwner());
{ const _a = adViewFor; adViewFor = function () {
  const v = _a.apply(this, arguments); if (typeof state === 'undefined' || !state) return v;
  if (ui.tab === 'fac' && !isPro() && !isCoach() && bizOn()) return function () { return v.apply(this, arguments) + vXBiz(); };
  if ((ui.tab === 'depth' || ui.tab === 'roster') && campShown()) return function () { const parts = campParts(); return v.apply(this, arguments) + (ui.tab === 'depth' ? parts[0] : parts[1]); };
  return v; }; }
