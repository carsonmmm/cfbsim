// Player Career game truth, skill points and the draft (v10.05). Run with: node tests/run.js tests/gametruth.js
const fail = []; const need = (ok, msg) => { if (!ok) fail.push(msg); };
await enterCareer('new');
const mk = (pos, seed) => { newCareer({ pos, first: 'G', last: 'T', num: 11, home: 'TX', path: 'hs', stars: 4, seed, diff: 'normal' }); cslot = 1; cs.p.auto = false; };
const pickA = (g) => cgChoose(g, g.pending.opts.includes(g.pending.fav) ? g.pending.fav : g.pending.opts[0]);
// 1. every snap's drawing matches what it put in your stat line
for (const [pos, seed] of [['WR', 61], ['RB', 62], ['QB', 63], ['LB', 64], ['CB', 65], ['TE', 66]]) {
  mk(pos, seed); let wk = 0;
  while (wk++ < 4) {
    if (cs.event) cResolveEvent(0); const g = cStartGame(); if (!g) { cSimWeek(); continue; }
    pf.me = { side: g.mi, o: g.side === 'off', role: pfMyRole(cs.p.pos, g.rank) };
    let guard = 0; while (!g.done && guard++ < 400) { if (g.pending) pickA(g); else cgStep(g); }
    const tot = {}; (g.snaps || []).forEach(x => {
      Object.entries(x.st || {}).forEach(([k, v]) => tot[k] = (tot[k] || 0) + v);
      const P = pfSnapPlay(g, x); const a = x.st || {}; const mine = P.n === cs.p.num || P.tg === pf.me.role || P.carrier === pf.me.role;
      if (g.side === 'off' && pos !== 'QB') {
        if (mine && P.kind === 'pass') need(a.rec, pos + ' a catch drawn without a catch counted');
        if (a.rec) need(P.kind === 'pass' && (P.td || P.y === (a.recyd || 0)), pos + ' a counted catch drawn as ' + P.kind + ' ' + P.y + ' vs ' + a.recyd);
        if (mine && P.td) need(a.rectd || a.rtd, pos + ' a touchdown drawn as yours but not counted');
        if (a.rectd || a.rtd) need(P.td, pos + ' a counted touchdown not drawn');
      }
      if (pos === 'QB') { if (P.kind === 'pass') need(a.cmp, 'QB a completion drawn without one counted'); if (a.cmp) need(P.kind === 'pass', 'QB a counted completion drawn as ' + P.kind); }
      if (g.side === 'def') { if (a.dint) need(P.kind === 'int' && P.pk === 'D' + pf.me.role, pos + ' a counted interception not drawn as yours'); if (P.tackler === 'D' + pf.me.role && P.kind !== 'inc') need(a.tkl || a.ff, pos + ' a tackle drawn as yours but not counted'); if (a.sack && !a.ff) need(P.kind === 'sack', pos + ' a counted sack drawn as ' + P.kind); }
    });
    // your snaps add up to the stats your decisions earned in the game line
    ['rec', 'recyd', 'car', 'cmp', 'tkl', 'dint'].forEach(k => { if (tot[k]) need((g.line[k] || 0) >= tot[k], pos + ' snap ' + k + ' ' + tot[k] + ' more than the game line ' + g.line[k]); });
    cFinishGame(g); cEndWeek();
  }
}
// 2. a game left halfway comes back as it was, not replayed
mk('WR', 70); let g = null; for (let i = 0; i < 6 && !g; i++) { if (cs.event) cResolveEvent(0); g = cStartGame(); if (!g) cSimWeek(); }
need(!!g, 'a game should start'); cg = g;
let guard = 0, picks = 0; while (!g.done && !g.pending && guard++ < 300) { if (g.pending) { pickA(g); picks++; } else cgStep(g); }
need(!g.done && g.pending, 'the test game should still be going');
cSave(); const saved = JSON.parse(JSON.stringify(cs)); need(saved.x && saved.x.cgl && saved.x.cgl.g, 'the game in progress should be in the save');
const line0 = JSON.stringify(g.line), snaps0 = (g.snaps || []).length, pts0 = JSON.stringify(g.pts), xp0 = cs.p.xp;
cAdopt(saved);
need(cg && !cg.done && JSON.stringify(cg.line) === line0 && (cg.snaps || []).length === snaps0 && JSON.stringify(cg.pts) === pts0, 'the game should come back where it was left: ' + (cg ? [JSON.stringify(cg.line), line0, snaps0] : 'none'));
need(cs.p.xp === xp0 && !(cs.x && cs.x.cgl), 'nothing else changes on loading');
guard = 0; while (cg && !cg.done && guard++ < 400) { if (cg.pending) pickA(cg); else cgStep(cg); }
need(cg && cg.done, 'the game should play on to the end'); const rec = cFinishGame(cg); cEndWeek(); need(!!rec, 'the finished game is recorded');
cSave(); need(!(cs.x && cs.x.cgl), 'a finished game is not kept as in progress');
// an old save with no saved game still settles the week the old way
mk('RB', 71); g = null; for (let i = 0; i < 6 && !g; i++) { if (cs.event) cResolveEvent(0); g = cStartGame(); if (!g) cSimWeek(); }
const old = JSON.parse(JSON.stringify(cs)); delete (old.x || {}).cgl; const w0 = old.week; cAdopt(old); need(!cg && cs.liveWk == null && (cs.week !== w0 || cs.settled), 'an old save without the game still finishes the week');
// 3. skill points: the price on the button is the price you pay, and small grants add up
mk('WR', 72); const p = cs.p; const k = CATTR.WR[0][0]; p.ceil = cOvr(p) - 2; cs.balV = 2;
need(ceilF(p) > 1, 'near the ceiling upgrades cost more');
const c = cUpCost(p, p.a[k]); p.xp = c; const v0 = p.a[k]; upgrade(k); need(p.a[k] === v0 + 1 && p.xp === 0, 'with exactly the price shown, the upgrade goes through: price ' + c + ', left ' + p.xp);
ctab = 'player'; const html = typeof vCPlayer === 'function' ? vCPlayer() : ''; if (html) need(html.includes('close to your ceiling'), 'the page explains the higher price');
p.xp = 0; delete CX().xpf; let got = 0; for (let i = 0; i < 10; i++) got += grantXP(0.4); need(p.xp === got && got >= 3 && Number.isInteger(p.xp), 'ten small grants should add up to whole points: ' + p.xp);
const s2 = JSON.parse(JSON.stringify(cs)); s2.p.xp = 9.75; delete (s2.x || {}).xpf; cAdopt(s2); need(cs.p.xp === 9 && Math.abs(CX().xpf - 0.75) < 1e-9, 'an old save with part of a point keeps it for later: ' + cs.p.xp + ' ' + CX().xpf);
// 4. the draft runs in order: one pick a club per round
const ord = cDraftOrder(2030); need(ord.length === 32 && new Set(ord).size === 32, 'every club picks once a round');
need(cDraftTeam(2030, 1) === ord[0] && cDraftTeam(2030, 33) === ord[0] && cDraftTeam(2030, 4) === ord[3], 'pick numbers follow the order');
for (const pk of [5, 9, 40]) {
  mk('WR', 80 + pk); const r = { year: 2030, pick: pk, round: Math.ceil(pk / 32), team: cDraftTeam(2030, pk) }; const sc = cDraftNightScript(r).filter(x => x.k === 'pick').map(x => x.txt);
  const clubs = sc.map(t => t.match(/the (.+?) take/)[1]); need(new Set(clubs).size === clubs.length && !clubs.includes(r.team), 'no club picks twice on the board: ' + clubs);
  const ps = sc.map(t => t.match(/take (\w+) /)[1]); need(ps.every((x, i) => i === 0 || x !== ps[i - 1]) && ps.filter(x => x === 'WR').length <= 1, 'the board mixes positions: ' + ps);
}
return { fail };
