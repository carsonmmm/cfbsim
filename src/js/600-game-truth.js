/* ===================== WHAT YOU SEE IS WHAT GETS COUNTED (v10.05) =====================
 * Player Career games: the field view now draws each of your snaps from what that snap put in your stat line, and
 * shows your part in the other drives (your catches, carries, tackles, sacks, and the touchdown or takeaway when it
 * was yours). A game you leave halfway is saved where it was, not replayed from the kickoff. The draft runs in a real
 * order: one pick a club each round, worst club first. */

/* ---------- your snaps, drawn from the stats they credited ---------- */
const PF_GIVE = new Set(['give', 'rzgive']);
const pfNotMe = (role, a, b) => (role === a ? b : a); // someone else at a spot like yours
{ const _f = pfSnapPlay; pfSnapPlay = function (g, x) {
  const st = x && x.st; const pos = cs && cs.p ? cs.p.pos : null; const me = pf.me;
  // kicks, fakes, linemen and snaps saved before this update keep the old drawing
  if (!st || !me || x.kk || x.k === 'kfake' || x.k === 'pfake' || pos === 'OL' || pos === 'K' || pos === 'P') return _f.apply(this, arguments);
  const R_ = me.role; const los = clamp(100 - x.yl0, 1, 99); const y = Math.round(x.y || 0); const to = x.imm === 'to'; const k1 = x.k1 || x.k;
  const P = { o: x.s, dir: pfDir(x.s, x.qtr), los, fd: Math.min(100, los + (x.dist || 10)), y, key: 'cg:' + g.wk + ':' + x.i + ':' + x.k, down: x.down, togo: x.dist, td: x.imm === 'td' };
  if (g.side === 'off') {
    if (pos === 'QB') {
      if (st.int) Object.assign(P, { kind: 'int', tg: 'WR1', y: 0 });
      else if (st.cmp) Object.assign(P, { kind: 'pass', tg: 'WR1', call: y >= 16 ? 'deep' : '' });
      else if (st.car) Object.assign(P, { kind: 'run', carrier: 'QB' });
      else if (st.att) Object.assign(P, { kind: 'inc', tg: 'WR1', y: 0 });
      else if (PF_GIVE.has(k1) || PF_GIVE.has(x.k)) Object.assign(P, to ? { kind: 'fum', carrier: 'RB', y: 0 } : { kind: 'run', carrier: 'RB' }); // you handed it off
      else if (to || st.fum) Object.assign(P, { kind: 'fum', carrier: 'QB', y: 0 });
      else if (y < 0) Object.assign(P, { kind: 'sack' });
      else if (y > 0) Object.assign(P, { kind: 'run', carrier: 'RB' });
      else Object.assign(P, { kind: 'inc', tg: 'WR1', y: 0 });
    } else {
      if (st.rec) Object.assign(P, { kind: 'pass', tg: R_, n: cs.p.num, call: y >= 16 ? 'deep' : '' });
      else if (st.car) Object.assign(P, pos === 'RB' ? { kind: 'run', carrier: 'RB', n: cs.p.num } : { kind: 'rev' });
      else if (st.tgt) Object.assign(P, to ? { kind: 'int', tg: R_, y: 0 } : { kind: 'inc', tg: R_, y: 0 });
      else if (to || st.fum) Object.assign(P, { kind: 'fum', carrier: 'RB', y: 0 });
      else if (pos === 'RB') Object.assign(P, y < 0 ? { kind: 'sack' } : y > 0 || P.td ? { kind: 'pass', tg: 'WR1' } : { kind: 'inc', tg: 'WR1', y: 0 }); // you stayed in to block
      else Object.assign(P, { kind: 'run', carrier: 'RB' }); // you blocked and the back ran behind you
    }
  } else {
    const dk = 'D' + R_; const cover = pfCovered(R_); const runD = PF_DRUNK.has(k1) || PF_DRUNK.has(x.k);
    if (st.dint) Object.assign(P, { kind: 'int', pk: dk, tg: cover, p6: x.pick6, y: 0 });
    else if (st.sack) Object.assign(P, to && st.ff ? { kind: 'fum', tackler: dk, y: 0 } : { kind: 'sack', rush: dk, y: Math.min(-2, y || -6) });
    else if (st.ff) Object.assign(P, { kind: 'fum', tackler: dk, y: 0 });
    else if (st.pbu) Object.assign(P, { kind: 'inc', tg: cover, tackler: dk, y: 0 });
    else if (st.tkl) Object.assign(P, runD ? { kind: 'run', tackler: dk } : { kind: 'pass', tg: cover, tackler: dk });
    else if (st.hur) Object.assign(P, { kind: 'inc', tg: cover, y: 0 });
    else if (to) Object.assign(P, { kind: 'fum', y: 0 });
    else if (y > 0 || P.td) Object.assign(P, runD ? { kind: 'run' } : { kind: 'pass', tg: pfNotMe(cover, 'WR1', 'WR2') }); // the play went away from you
    else Object.assign(P, { kind: 'inc', tg: pfNotMe(cover, 'WR2', 'WR3'), y: 0 });
  }
  if (P.td) P.y = 100 - los;
  return P;
}; }

/* ---------- the other drives: your part in them ---------- */
pfCareerDrive = function (g, x, fast) {
  const s = x.s, dir = pfDir(s, x.qtr || 1); const key = 'cgd:' + g.wk + ':' + x.i; const h = k => hash(key + ':' + k); let P = null;
  const start = pf.next[s] || 25; const end = clamp(start + (x.yds || 0), 1, 99);
  const me = pf.me && !pf.me.spec ? pf.me : null; const ml = (me && x.ml) || {}; const R_ = me ? me.role : null; const pos = cs.p.pos; const num = cs.p.num;
  const onO = !!(me && me.o && s === g.mi), onD = !!(me && !me.o && s !== g.mi);
  let rec = ml.rec || 0, recyd = ml.recyd || 0, car = ml.car || 0, ryd = ml.ryd || 0, cmp = ml.cmp || 0, pyd = ml.pyd || 0;
  if (x.out === 'td' && !(x.dec && x.snapTd)) {
    const yy = 3 + Math.round(h('y') * 38); let los = clamp(100 - yy, 1, 99); P = { o: s, dir, los, fd: 100, kind: h('k') < 0.5 ? 'run' : 'pass', y: 100 - los, td: true, key };
    if (onO && ml.rectd) { const ty = clamp(Math.round(recyd / Math.max(1, rec)), 1, 75); los = 100 - ty; Object.assign(P, { los, y: ty, kind: 'pass', tg: R_, n: num }); rec--; recyd -= ty; }
    else if (onO && ml.rtd) { const ty = clamp(Math.round(ryd / Math.max(1, car)), 1, 60); los = 100 - ty; Object.assign(P, { los, y: ty, kind: 'run', carrier: pos === 'QB' ? 'QB' : 'RB', n: num }); car--; ryd -= ty; }
    else if (onO && ml.ptd) Object.assign(P, { kind: 'pass', tg: 'WR1' });
    else if (onO) { // somebody else scored: never draw it as yours
      if (pos === 'QB') Object.assign(P, { kind: 'run', carrier: 'RB' });
      else if (pos === 'RB') Object.assign(P, { kind: 'pass', tg: 'WR1' });
      else if (P.kind === 'pass') P.tg = pfNotMe(R_, 'WR1', 'WR2'); else P.carrier = 'RB';
    }
  } else if (x.out === 'fg') { const los = end >= 60 ? clamp(end, 60, 92) : 62 + Math.round(h('fl') * 22); P = { o: s, dir, los, fd: null, kind: 'fg', dist: 117 - los, good: true, key }; }
  else if (x.out === 'to' && !x.dec) {
    P = { o: s, dir, los: end, fd: Math.min(100, end + 10), kind: h('k') < 0.6 ? 'int' : 'fum', y: 0, p6: !!x.pick6, key };
    if (onD && ml.dint) Object.assign(P, { kind: 'int', pk: 'D' + R_, tg: pfCovered(R_) });
    else if (onD && ml.ff) Object.assign(P, { kind: 'fum', tackler: 'D' + R_ });
    else if (onD) { if (P.kind === 'int') P.pk = pfNotMe('D' + R_, 'DS1', 'DS2'); else P.tackler = pfNotMe('D' + R_, 'DLB1', 'DLB3'); }
    else if (onO && pos === 'QB') Object.assign(P, ml.fum ? { kind: 'fum', carrier: 'QB' } : { kind: 'int', tg: 'WR1' });
    else if (onO && ml.fum) Object.assign(P, { kind: 'fum', carrier: pos === 'RB' ? 'RB' : R_ });
    else if (onO) { if (P.kind === 'int') P.tg = pfNotMe(R_, 'WR1', 'WR2'); else P.carrier = pos === 'RB' ? 'QB' : 'RB'; }
  } else if (x.out === 'punt' && x.dec) { P = { o: s, dir, los: end, fd: null, kind: 'punt', dist: 38 + Math.round(h('d') * 12), ret: Math.round(h('r') * 9), key }; }
  const grp = pf.gid = (pf.gid || 0) + 1;
  // your other plays on this drive, as the box score has them (two at most, so the game keeps moving)
  if (!fast && !x.dec && (onO || onD)) {
    const mine = [];
    if (onO && pos === 'QB') { if (cmp > 0) mine.push({ kind: 'pass', tg: 'WR1', y: Math.round(pyd / cmp) }); if (car > 0) mine.push({ kind: 'run', carrier: 'QB', y: Math.round(ryd / car), n: num }); }
    else if (onO) { if (rec > 0) mine.push({ kind: 'pass', tg: R_, n: num, y: Math.round(recyd / rec) }); if (car > 0) mine.push(pos === 'RB' ? { kind: 'run', carrier: 'RB', n: num, y: Math.round(ryd / car) } : { kind: 'rev', y: Math.round(ryd / car) }); if (rec > 1 && mine.length < 2) mine.push({ kind: 'pass', tg: R_, n: num, y: Math.round(recyd / rec) }); }
    else { const dk = 'D' + R_; if (ml.sack) mine.push({ kind: 'sack', rush: dk, y: -6 }); const tk = (ml.tkl || 0) - (ml.sack || 0); if (tk > 0) mine.push(['LB', 'DT', 'DE'].includes(pos) ? { kind: 'run', tackler: dk, y: 3 } : { kind: 'pass', tg: pfCovered(R_), tackler: dk, y: 6 }); if (ml.pbu && mine.length < 2) mine.push({ kind: 'inc', tg: pfCovered(R_), tackler: dk, y: 0 }); if (tk > 1 && mine.length < 2) mine.push({ kind: 'run', tackler: dk, y: 2 }); }
    const span = Math.max(4, (P && P.los ? P.los : end) - start - 4);
    mine.slice(0, 2).forEach((m, i) => { const l = clamp(start + Math.round(span * (i + 1) / 3), 1, 90); const yy = clamp(m.y, -12, 99 - l); pfQueue(Object.assign({ o: s, dir, los: l, fd: Math.min(100, l + 10), key: key + ':m' + i, down: 1 + (i % 3), togo: 10 }, m, { y: m.kind === 'inc' ? 0 : yy }), null, 0.8, grp); });
  }
  if (P && !(fast && !x.dec)) pfQueue(P, pfCap(null, P), x.dec ? 1 : 0.6, grp);
  pf.next[1 - s] = x.out === 'td' || x.out === 'fg' ? 25 : x.out === 'punt' ? clamp(100 - Math.min(end + 40, 100), 10, 40) || 20 : clamp(100 - end, 1, 99);
  if (!fast && !pf.replay && (x.out === 'td' || x.out === 'fg')) { if (x.out === 'td') pfQueue(pfXP(s, dir, true, key + ':xp'), null, 0.6, grp); pfQueue(pfKO(s, dir, key + ':ko'), null, 0.6, grp); }
};

/* ---------- a game you leave halfway stays where it was ---------- */
// The game in progress is saved with the career. Coming back opens it right where you left it, with your snaps and
// your stats as you played them. Before, the whole game was played again from the kickoff by the computer.
function cgOk(g) { return !!(g && !g.done && Array.isArray(g.pts) && Array.isArray(g.log) && g.line && typeof g.line === 'object' && Array.isArray(g.ids) && g.spec && Array.isArray(g.plan) && Array.isArray(g.q) && g.F); }
{ const _f = cSave; cSave = function () {
  try { if (cs) { if (typeof cg !== 'undefined' && cg && !cg.done && cs.liveWk != null && cs.liveWk === cs.week) CX().cgl = { wk: cs.week, y: cs.year, g: cg }; else if (cs.x && cs.x.cgl) delete cs.x.cgl; } } catch (e) { }
  return _f.apply(this, arguments);
}; }
{ const _f = cSettle; cSettle = function () {
  try { const p = cs.p; if (p && typeof p.xp === 'number' && p.xp % 1) { const fr = p.xp % 1; p.xp = Math.floor(p.xp); const X_ = CX(); X_.xpf = Math.round(((X_.xpf || 0) + fr) * 100) / 100; } } catch (e) { } // skill points are whole numbers
  try { const L = cs.x && cs.x.cgl; if (L) { delete cs.x.cgl; if (cs.liveWk != null && cs.liveWk === cs.week && L.wk === cs.week && L.y === cs.year && cInSeason() && cgOk(L.g)) { cg = L.g; return; } } } catch (e) { }
  return _f.apply(this, arguments);
}; }
// every decision you make is saved, and nothing starts another game while one is going
{ const _f = actions.cpick; actions.cpick = function () { const r = _f.apply(this, arguments); try { if (cg && !cg.done) cSave(); } catch (e) { } return r; }; }
['csim', 'csimto'].forEach(k => { const _f = actions[k]; if (_f) actions[k] = function () { if (typeof gameLocked === 'function' && gameLocked()) { openGame(); return; } return _f.apply(this, arguments); }; });

/* ---------- the draft runs in a real order ---------- */
// Worst club first, one pick a club in each round. The clubs' strength is the same one your NFL world uses.
function cDraftOrder(year) { const pw = nflInitPow(year); const sc = t => pw[t.id] + (hash((cs.seed || 0) + ':dord:' + year + ':' + t.id) - 0.5) * 14; return NFL.slice().sort((a, b) => sc(a) - sc(b)).map(t => t.name); }
function cDraftTeam(year, pk) { const o = cDraftOrder(year); return o[(Math.max(1, pk) - 1) % o.length]; }
