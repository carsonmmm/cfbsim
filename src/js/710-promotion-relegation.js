/* ===================== 10.10: promotion and relegation (college Commissioner) =====================
 * An option on the League office. When it is on, every offseason the worst team in each power conference (SEC,
 * Big Ten, Big 12, ACC), by conference record, drops to a Group of Five conference, and the best Group of Five
 * teams, by wins, move up and take their places: one swap per power conference, or two with "Two per conference".
 * Data: cm2().pr = { on, n, log: [{ s, up, down, conf }] }. Off by default, and in older saves. */
const PR_POWER = ['SEC', 'B1G', 'B12', 'ACC'];
function prStore() { const c = cm2(); if (!c.pr || typeof c.pr !== 'object') c.pr = { on: false, n: 1, log: [] }; if (!Array.isArray(c.pr.log)) c.pr.log = []; return c.pr; }
const prOn = () => isComm() && !isPro() && cmLvl() !== 'nfl' && prStore().on;
const prConfRec = t => [(t.cw || 0) - (t.cl || 0), (t.w || 0) - (t.l || 0), t.rating];
const prCmp = (a, b) => { const x = prConfRec(a), y = prConfRec(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
// the moves this offseason, worked out from the season just played
function prPlan() {
  const P = prStore(); const teams = cmTeams(); const out = []; const taken = new Set();
  const up = teams.filter(t => CONFS[t.conf] && !PR_POWER.includes(t.conf) && t.conf !== 'IND').sort((a, b) => ((b.w || 0) - (b.l || 0)) - ((a.w || 0) - (a.l || 0)) || b.rating - a.rating);
  PR_POWER.forEach(cf => {
    if (!CONFS[cf]) return; const mem = teams.filter(t => t.conf === cf).sort(prCmp);
    for (let k = 0; k < (P.n === 2 ? 2 : 1) && k < mem.length; k++) {
      const down = mem[k]; const u = up.find(t => !taken.has(t.id)); if (!u) return; taken.add(u.id);
      out.push({ down: down.id, up: u.id, conf: cf, to: u.conf });
    }
  });
  return out;
}
function prRun() {
  if (!prOn()) return []; const P = prStore(); const moves = prPlan();
  moves.forEach(m => {
    const d = T(m.down), u = T(m.up); if (!d || !u) return; d.conf = m.to; u.conf = m.conf;
    P.log.unshift({ s: state.season, up: m.up, down: m.down, conf: m.conf, to: m.to });
    COMM_LOG(`Promotion and relegation: ${u.name} moves up to the ${CONFS[m.conf].name}; ${d.name} drops to the ${CONFS[m.to].name}.`);
  });
  if (P.log.length > 80) P.log.length = 80;
  if (moves.length) { rebuildConfs(); addNews(`Promotion and relegation: ${moves.map(m => T(m.up).name).join(', ')} move${moves.length === 1 ? 's' : ''} up; ${moves.map(m => T(m.down).name).join(', ')} drop${moves.length === 1 ? 's' : ''} down.`, 'big'); cmFx({ fan: 2, own: -1 }); }
  return moves;
}
{ const _o = cmOffseason; cmOffseason = function () { const c = isComm() ? cm2() : null; const first = c && c.offS !== state.season; if (first) { try { prRun(); } catch (e) { console.error(e); } } return _o.apply(this, arguments); }; }
function prCardHTML() {
  if (!isComm() || isPro() || cmLvl() === 'nfl') return ''; const P = prStore();
  const plan = P.on && state.phase !== 'offseason' ? prPlan() : [];
  const nm = id => esc(T(id) ? T(id).name : id);
  return `<section class="card" id="prcard"><div class="head"><div><div class="eyebrow">Promotion and relegation</div><h2 class="h3">${P.on ? `On: ${P.n === 2 ? 'two teams' : 'one team'} per power conference` : 'Off'}</h2></div><p class="hint">When it is on, every offseason the worst team in each power conference (by conference record) drops to a Group of Five conference, and the best Group of Five teams (by wins) take their places. Fans love the drama; power-conference presidents do not.</p></div>
   <div class="row gap wrap">${seg('prset', P.on ? String(P.n === 2 ? 2 : 1) : '0', [['0', 'Off'], ['1', 'One per conference'], ['2', 'Two per conference']])}</div>
   ${plan.length ? `<div class="eyebrow mt">If the season ended today</div><ul class="plainlist small">${plan.map(m => `<li>${esc(CONFS[m.conf].name)}: <b>${nm(m.up)}</b> up, ${nm(m.down)} down</li>`).join('')}</ul>` : ''}
   ${P.log.length ? `<div class="eyebrow mt">Moves so far</div><ul class="plainlist small">${P.log.slice(0, 12).map(m => `<li>${m.s}: ${nm(m.up)} up to the ${esc(CONFS[m.conf] ? CONFS[m.conf].name : m.conf)}, ${nm(m.down)} down</li>`).join('')}</ul>` : ''}</section>`;
}
{ const _o = vCmOffice; vCmOffice = function () { const h = _o.apply(this, arguments); let c = ''; try { c = prCardHTML(); } catch (e) { console.error(e); } return h + c; }; }
Object.assign(actions, {
  prset(d) { const P = prStore(); const was = P.on; P.on = d.v !== '0'; if (P.on) P.n = d.v === '2' ? 2 : 1; if (P.on !== was) { cmLog(P.on ? 'You introduced promotion and relegation between the power conferences and the Group of Five.' : 'You ended promotion and relegation.', true); cmFx(P.on ? { fan: 3, own: -4 } : { own: 2, fan: -1 }); } save(); render(); refocus({ act: 'prset', v: d.v }); },
});
