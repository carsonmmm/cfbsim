/* ===================== 10.10: next chapter (dynasty handoff) =====================
 * When a career ends (fired as AD, coach or GM, voted out as commissioner, or retired as owner), the office shows a
 * "Next chapter" card, and the fired screen has a button to it. It offers the other jobs. Picking one adds this career
 * to your lineage (kept in this browser, shown on Home) and opens that job's setup; the new career starts in a fresh
 * league with a small legacy bonus: board trust (AD), owner trust (GM), owner support (commissioner) or reputation (coach).
 * Data: localStorage 'fe-dynasty' = [{ k, role, who, team, yrs, rec, why, s0, s1, next }]; X().legacy on the new career. */
const DYN_KEY = 'fe-dynasty';
const NC_ROLES = [['ad', 'Athletic director', 'Run a college athletic department.'], ['coach', 'Coach', 'Start on a staff and climb to head coach.'], ['gm', 'NFL general manager', 'Build an NFL roster.'], ['comm', 'Commissioner', 'Run the whole sport.'], ['own', 'Owner', 'Buy an NFL club.']];
function dynList() { try { const v = JSON.parse(lsGet(DYN_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function dynSave(l) { lsSet(DYN_KEY, JSON.stringify(l.slice(-30))); }
function ncKind() { return !state ? null : isComm() ? 'comm' : isOwner() ? 'own' : isCoach() ? 'coach' : isPro() ? 'gm' : 'ad'; }
function ncEnded() { return !!(appMode === 'ad' && state && (state.gameOver || (isOwner() && OWN().done))); }
function ncSummary() {
  const k = ncKind(); const role = (NC_ROLES.find(r => r[0] === k) || [, 'Career'])[1]; const h = state.history || [];
  const w = h.reduce((a, x) => a + (+x.w || 0), 0), l = h.reduce((a, x) => a + (+x.l || 0), 0);
  const who = k === 'coach' && state.co ? state.co.name : k === 'own' ? OWN().name : '';
  const team = k === 'comm' ? (isPro() ? 'The NFL' : 'College football') : myName();
  const why = state.gameOver ? state.gameOver.reason || '' : k === 'own' && OWN().out ? OWN().out.txt : '';
  const s1 = state.season, s0 = h.length ? h[0].season : s1;
  return { k, role, who, team, yrs: Math.max(1, h.length), rec: w + l ? `${w}-${l}` : '', why, s0, s1, key: `${slot}:${k}:${s0}:${team}` };
}
// a small head start, bigger for a long career
function ncBonus(s) { return clamp(2 + Math.floor((s.yrs || 1) / 2), 2, 8); }
function ncCardHTML() {
  const s = ncSummary(); const b = ncBonus(s); const opts = NC_ROLES.filter(r => r[0] !== s.k || s.k === 'coach' || s.k === 'ad');
  return `<section class="card decision" id="nccard"><div class="eyebrow">Next chapter</div><h2 class="h3">${s.who ? esc(s.who) + ': what' : 'What'} comes after ${esc(s.team)}?</h2>
   <p class="small">${s.yrs} season${s.yrs === 1 ? '' : 's'} as ${esc(s.role.toLowerCase())}${s.rec ? `, ${esc(s.rec)}` : ''}. Pick the next job. This career goes into your lineage on the Home screen, and the new one starts in a fresh league with a legacy bonus of +${b}. This save stays where it is.</p>
   <div class="evopts">${opts.map(r => `<button class="evopt" data-act="ncgo" data-v="${r[0]}"><b>${esc(r[1])}</b><span>${esc(r[2])}${r[0] === 'own' ? ' No bonus: a club is bought with money.' : ''}</span></button>`).join('')}</div></section>`;
}
function dynCardHTML() {
  const l = dynList(); if (!l.length) return '';
  return `<section class="card" id="dyncard"><div class="eyebrow">Your lineage</div><h2 class="h3">One career after another</h2><ol class="dynlist">${l.slice().reverse().map(e => `<li><b>${esc(e.role)}${e.who ? ' · ' + esc(e.who) : ''}</b> <span class="muted">${esc(e.team)} · ${e.s0 === e.s1 ? e.s0 : e.s0 + '–' + e.s1}${e.rec ? ' · ' + esc(e.rec) : ''}</span>${e.next ? `<span class="small muted"> → then ${esc((NC_ROLES.find(r => r[0] === e.next) || [, e.next])[1])}</span>` : ''}</li>`).join('')}</ol>
   <div class="row gap"><button class="btn ghost sm" data-act="dynclear">Clear the lineage</button></div></section>`;
}
// apply the legacy bonus once, to the first new career of the chosen kind
function ncApply() {
  const H = ui.handoff; if (!H || !state || appMode !== 'ad' || state === H.ref) return; const k = ncKind(); if (k !== H.to) return;
  if ((state.history || []).length) return; const x = X(); if (x.legacy) { ui.handoff = null; return; }
  const b = H.b; x.legacy = { from: H.from, b, team: H.team };
  if (k === 'ad' && state.meters) state.meters.board = clamp((state.meters.board || 50) + b, 0, 100);
  if (k === 'gm' && PS() && PS().gm) PS().gm.sec = clamp((PS().gm.sec || 60) + b, 0, 100);
  if (k === 'comm') { const m = cm2().m; m.own = clamp(m.own + b, 0, 100); }
  addNews(`A familiar name: formerly ${H.from.toLowerCase()} of ${H.team}.${k === 'own' ? '' : ` Legacy bonus +${b}.`}`, 'good'); ui.handoff = null; try { save(); } catch (e) { }
}
{ const _r = render; render = function () { try { ncApply(); } catch (e) { } return _r.apply(this, arguments); }; }
{
  const _h = renderHome;
  renderHome = function () {
    const r = _h.apply(this, arguments);
    if (!cui.coSetup && !cui.adPick && !cui.ownSetup && !document.getElementById('dyncard')) { const v = document.getElementById('view'); const c = dynCardHTML(); if (v && c) v.insertAdjacentHTML('beforeend', c); }
    return r;
  };
}
// the card on the office page of an ended career
{
  const _a = renderAD;
  renderAD = function () {
    const r = _a.apply(this, arguments);
    try { if (ncEnded() && ui.tab === 'office' && !document.getElementById('nccard')) { const v = document.getElementById('view'); if (v) v.insertAdjacentHTML('afterbegin', ncCardHTML()); } } catch (e) { }
    return r;
  };
}
Object.assign(actions, {
  async ncgo(d) {
    if (!ncEnded()) return; const s = ncSummary(); const to = d.v; if (!NC_ROLES.some(r => r[0] === to)) return;
    const l = dynList(); const i = l.findIndex(e => e.k === s.key); const e = { k: s.key, role: s.role, who: s.who, team: s.team, yrs: s.yrs, rec: s.rec, why: s.why, s0: s.s0, s1: s.s1, next: to };
    if (i >= 0) l[i] = e; else l.push(e); dynSave(l);
    const b = to === 'own' ? 0 : ncBonus(s); ui.handoff = { to, b, from: s.role, team: s.team, ref: state };
    if (!saveBlocked && !(await saveNow())) return notify(AD_SAVE_FAIL);
    ui.overHide = true; const ov = document.getElementById('over'); if (ov) ov.hidden = true; hideModal();
    if (to === 'coach') { ui.coForm = Object.assign(coForm(), { name: s.who || '', repBonus: b, fromCareer: `${s.role.toLowerCase()} of ${s.team}` }); appMode = 'home'; rngOwner = null; cui.coSetup = true; render(); window.scrollTo(0, 0); return; }
    if (to === 'own') return actions.owsnew();
    if (to === 'comm') { ui.commLvl = s.k === 'gm' || s.k === 'own' ? 'nfl' : 'col'; return actions.gocomm(); }
    appMode = 'home'; rngOwner = null; ui.nc.lvl = to === 'gm' ? 'nfl' : 'col'; cui.adPick = true; ui.newDiff = ui.newDiff || 'normal'; render(); window.scrollTo(0, 0);
  },
  ncopen() { ui.overHide = true; ui.tab = 'office'; render(); window.scrollTo(0, 0); },
  dynclear() { if (cui.confirm !== 'dynclear') { cui.confirm = 'dynclear'; cui.flash = 'Press "Clear the lineage" again to clear it. Saved careers are not touched.'; return render(); } cui.confirm = null; dynSave([]); cui.flash = 'Lineage cleared.'; render(); },
});
