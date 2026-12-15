/* ===================== 10.09: key plays (Player Career) =====================
 * Up to two of your snap decisions a game are key plays: a close game in the fourth quarter or overtime, or the
 * goal line. You pick the play as always, then time it yourself: a marker sweeps across a bar, and you stop it in
 * the green zone. The zone is wider when your reading skill is higher. A perfect stop makes the play more likely to
 * work, a good one a little more, a miss a little less. Simulated games and "Let the computer decide" never ask.
 * Data: the game in progress keeps g.kpN (key plays so far) and g.kpLog; CX().kpOff turns key plays off. */
const KP_MAX = 2, KP_PERIOD = 1300;
const kpOn = () => !CX().kpOff;
function kpIsKey(g, dec) {
  if (!dec || dec.step !== 1 || (g.kpN || 0) >= KP_MAX) return false;
  const diff = Math.abs(g.pts[g.mi] - g.pts[1 - g.mi]); const q = dec.clk ? dec.clk.qtr : 1;
  return (q >= 4 && diff <= 8) || (g.side === 'off' && dec.yl <= 3) || (g.side !== 'off' && dec.yl <= 3 && q >= 3);
}
{
  const _mk = mkDecision;
  mkDecision = function (g) {
    const d = _mk.apply(this, arguments);
    if (d && kpIsKey(g, d)) { d.key = true; g.kpN = (g.kpN || 0) + 1; }
    return d;
  };
}
{
  const _oc = optChance;
  optChance = function (g, dec) { const v = _oc.apply(this, arguments); return g && g.kpB && g.pending === dec ? clamp(v + g.kpB, 0.03, 0.97) : v; };
}
{
  const _ch = cgChoose;
  cgChoose = function (g, k) {
    const dec = g && g.pending; const b = g ? g.kpB : 0; const r = _ch.apply(this, arguments);
    if (g) g.kpB = 0;
    if (r && dec && dec.key && b) { const gr = b >= 0.12 ? 'Perfect timing.' : b > 0 ? 'Good timing.' : 'Your timing was off.'; r.txt = gr + ' ' + r.txt; (g.kpLog || (g.kpLog = [])).push({ q: dec.clk ? dec.clk.qtr : 4, b, kind: r.kind }); }
    return r;
  };
}
// the timing bar: the zone is wider with a better read of the field
function kpZone() { const p = cs.p; const a = (p.a && p.a[CREAD[p.pos]]) || 60; return clamp(0.12 + (a - 60) * 0.003, 0.08, 0.24); }
let kpAnim = null;
function kpStart(k) {
  const box = document.getElementById('cdec'); if (!box || !cg || !cg.pending) return false;
  const o = optDef(cs.p.pos, k); const w = kpZone(); const c = 0.25 + Math.random() * 0.5;
  kpAnim = { k, w, c, t0: performance.now(), raf: 0, x: 0 };
  box.innerHTML = `<div class="eyebrow">Key play · ${esc(o.label)}</div><h3 class="h3">Time it</h3><p class="small">Stop the marker in the green zone. Dead center is best.</p>
   <div class="kpbar" aria-hidden="true"><i class="kpz" style="left:${((c - w / 2) * 100).toFixed(1)}%;width:${(w * 100).toFixed(1)}%"></i><i class="kpzz" style="left:${((c - w * 0.175) * 100).toFixed(1)}%;width:${(w * 35).toFixed(1)}%"></i><i class="kpm" id="kpm"></i></div>
   <div class="row gap mt"><button class="btn primary" data-act="kpnow" id="kpnow">Now!</button><button class="btn ghost sm" data-act="kpskip">Just run the play</button><button class="btn ghost sm" data-act="kpoff">Turn key plays off</button></div>`;
  const step = t => { if (!kpAnim) return; const ph = ((t - kpAnim.t0) / KP_PERIOD) % 2; kpAnim.x = ph < 1 ? ph : 2 - ph; const m = document.getElementById('kpm'); if (m) m.style.left = (kpAnim.x * 100).toFixed(2) + '%'; kpAnim.raf = requestAnimationFrame(step); };
  kpAnim.raf = requestAnimationFrame(step);
  const b = document.getElementById('kpnow'); if (b) b.focus({ preventScroll: true });
  return true;
}
function kpStop() { if (kpAnim) cancelAnimationFrame(kpAnim.raf); const a = kpAnim; kpAnim = null; return a; }
function kpGrade(x, c, w) { const d = Math.abs(x - c), h = w / 2; return d <= h * 0.35 ? 0.15 : d <= h ? 0.07 : -0.06; }
{
  const _p = actions.cpick;
  actions.cpick = function (d) {
    if (cg && cg.pending && cg.pending.key && cg.pending.step === 1 && kpOn() && !kpAnim && cg.pending.opts.includes(d.k)) { if (kpStart(d.k)) return; }
    return _p.apply(this, arguments);
  };
}
Object.assign(actions, {
  kpnow() { const a = kpStop(); if (!a || !cg || !cg.pending) return; cg.kpB = kpGrade(a.x, a.c, a.w); actions.cpick({ k: a.k }); },
  kpskip() { const a = kpStop(); if (!a || !cg || !cg.pending) return; cg.kpB = 0; actions.cpick({ k: a.k }); },
  kpoff() { const a = kpStop(); CX().kpOff = true; cSave(); if (a && cg && cg.pending) { cg.kpB = 0; actions.cpick({ k: a.k }); } },
});
// the decision card says when a snap is a key play; Settings can turn them back on
{
  const _v = cgView;
  cgView = function () {
    const r = _v.apply(this, arguments); const dec = cg && cg.pending;
    if (dec && dec.key && dec.step === 1 && kpOn() && !kpAnim) { const e = document.querySelector('#cdec .eyebrow'); if (e && !e.querySelector('.kptag')) e.insertAdjacentHTML('afterbegin', '<span class="pill maize kptag">Key play</span> '); }
    return r;
  };
}
{
  const _s = vCSettings;
  vCSettings = function () {
    const h = _s.apply(this, arguments); if (!cs) return h; const row = setRow('Key plays', 'In a close fourth quarter or at the goal line, you time up to two of your snaps a game yourself.', seg('ckp', kpOn() ? 'on' : 'off', [['on', 'On'], ['off', 'Off']]));
    const at = h.indexOf('<div class="setrow"><div class="sl"><b>Game speed</b>'); return at > 0 ? h.slice(0, at) + row + h.slice(at) : h;
  };
}
Object.assign(actions, { ckp(d) { CX().kpOff = d.v === 'off'; cSave(); render(); refocus({ act: 'ckp', v: d.v }); } });
