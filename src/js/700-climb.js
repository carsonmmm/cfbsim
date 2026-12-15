/* ===================== 10.10: start at the bottom (Athletic Director) =====================
 * A new AD career can start at an FCS program moving up to FBS: your own school (name, abbreviation, colors) in a
 * Group of Five conference, one of the weakest rosters in it, the smallest stadium and level-1 facilities. The climb has
 * four steps, each with a goal and a reward, shown on the Office:
 *   1. Finish the move to FBS: win 6 games in a season (until then the conference holds back part of its TV money).
 *   2. Win the conference.
 *   3. Finish a season ranked in the Top 25.
 *   4. Join a power conference: accept an invitation (conference raids, 510) or win 11 games in a season.
 * It is a tier of the custom program ("FCS program moving up"), so it also shows on the Save file's custom form.
 * Data: state.me.tier === 'fcs', and X().climb = { step, log: [[season, text]] }. */
TIERS.fcs = { label: 'FCS program moving up', base: 55 };
const CLIMB_CONFS = ['SBC', 'CUSA', 'MAC', 'MW', 'AAC'];
const POWER_CONFS = ['SEC', 'B1G', 'B12', 'ACC'];
const CLIMB_STEPS = [
  ['Finish the move to FBS', 'Win 6 games in a season. Until then the conference holds back part of its TV money.', 'Full conference TV money, boosters +8.'],
  ['Win the conference', 'Win your conference title.', 'Fans +8, boosters +6, a bigger recruiting pitch.'],
  ['Finish in the Top 25', 'End a season ranked in the final AP poll.', 'Boosters +8, the board +6.'],
  ['Join a power conference', 'Accept an invitation from the SEC, Big Ten, Big 12 or ACC, or win 11 games in a season.', 'The climb is complete.'],
];
const climbOn = () => !!(state && !isPro() && !isComm() && state.me && state.me.tier === 'fcs');
function climbStore() { const x = X(); if (!x.climb || typeof x.climb !== 'object') x.climb = { step: 0, log: [] }; if (!Array.isArray(x.climb.log)) x.climb.log = []; return x.climb; }
{
  const _a = applyCustom;
  applyCustom = function (c) {
    if (!c || c.tier !== 'fcs') return _a.apply(this, arguments);
    const r = _a.call(this, Object.assign({}, c, { tier: 'rebuild', cap: +c.cap || 22000 }));
    state.me.tier = 'fcs'; state.me.cfg = c; state.me.cap = clamp(+c.cap || 22000, 15000, 40000);
    const mates = Object.values(state.teams).filter(x => x.conf === c.conf && x.id !== ME); const lo = mates.length ? Math.min(...mates.map(x => x.rating)) : 50;
    state.me.base = Math.round(clamp(lo - 7, 34, 60)); const t = state.teams[ME]; t.rating = state.me.base; t.elo = 1500 + (t.rating - 70) * 12;
    state.facilities.forEach(f => f.lvl = 1); state.deals.forEach(d => { d.amt = r1(d.amt * 0.6); });
    climbStore();
    return r;
  };
}
function climbMeters(m) { Object.entries(m).forEach(([k, v]) => { if (state.meters[k] != null) state.meters[k] = clamp(state.meters[k] + v, 0, 100); }); }
// checked when the season ends: every step reached that season counts, in order
function climbCheck() {
  if (!climbOn()) return; const C = climbStore(); const h = state.history[state.history.length - 1]; if (!h) return; const t = T(ME);
  const done = txt => { C.log.push([state.season, txt]); addNews(`${myName()}: ${txt}`, 'big'); C.step++; };
  for (let guard = 0; guard < 4 && C.step < 4; guard++) {
    const s = C.step;
    if (s === 0 && h.w >= 6) { done(`${h.w} wins. The move up is finished: ${myName()} is a full FBS member, with full conference TV money.`); climbMeters({ boost: 8 }); continue; }
    if (s === 1 && (state.trophies || []).some(x => x.k === 'conf' && x.s === state.season)) { done('Conference champions.'); climbMeters({ fan: 8, boost: 6 }); continue; }
    if (s === 2 && (h.rank || h.ap || 0) > 0 && (h.rank || h.ap) <= 25) { done(`Finished No. ${h.rank || h.ap} in the final poll.`); climbMeters({ boost: 8, board: 6 }); continue; }
    if (s === 3 && (POWER_CONFS.includes(t.conf) || h.w >= 11)) { done(POWER_CONFS.includes(t.conf) ? `Now a member of the ${CONFS[t.conf].name}. The climb is complete.` : `${h.w} wins. The power conferences can't ignore ${myName()} any longer. The climb is complete.`); continue; }
    break;
  }
}
{ const _s = startOffseason; startOffseason = function () { const r = _s.apply(this, arguments); try { climbCheck(); } catch (e) { console.error(e); } return r; }; }
// the conference holds back TV money until the move up is finished
const CLIMB_HOLD = 0.35;
function climbCardHTML() {
  if (!climbOn()) return ''; const C = climbStore();
  const rows = CLIMB_STEPS.map(([t, goal, reward], i) => `<li class="${i < C.step ? 'done' : i === C.step ? 'now' : ''}"><b>${i < C.step ? '✓ ' : ''}${esc(t)}</b><div class="small muted">${esc(goal)} ${i < C.step ? '' : 'Reward: ' + esc(reward)}</div></li>`).join('');
  return `<section class="card"><div class="head"><div><div class="eyebrow">The climb · step ${Math.min(C.step + 1, 4)} of 4</div><h2 class="h3">${C.step >= 4 ? 'You made it' : esc(CLIMB_STEPS[C.step][0])}</h2></div><p class="hint">${myName()} started as an FCS program moving up to FBS.${C.step === 0 ? ` Until the move is finished, the conference holds back ${Math.round(CLIMB_HOLD * 100)}% of its TV money.` : ''}</p></div><ol class="climb">${rows}</ol>${C.log.length ? `<p class="small muted">${C.log.map(([s, t]) => `${s}: ${esc(t)}`).join(' · ')}</p>` : ''}</section>`;
}
{ const _o = vOffice; vOffice = function () { const h = _o.apply(this, arguments); let c = ''; try { c = climbCardHTML(); } catch (e) { console.error(e); } return c + h; }; }
// the Home screen's school picker gets a third choice
{
  const _p = adPickHTML;
  adPickHTML = function () {
    const f = ui.nc; if (f.lvl !== 'fcs') { const h = _p.apply(this, arguments); return h.replace(/(data-act="adpicklvl" data-v="nfl"[^>]*>[^<]*<\/button>)/, '$1<button class="" data-act="adpicklvl" data-v="fcs" aria-pressed="false">Start at the bottom</button>'); }
    const c = f.fcs || (f.fcs = { name: '', ab: '', conf: 'SBC', c1: '#7a1f2b', c2: '#f0c419' });
    return `<section class="card newcareer"><div class="head"><div><div class="eyebrow">Athletic Director · start at the bottom</div><h1 class="h2">An FCS program moving up</h1></div><p class="hint">Your own school joins a Group of Five conference as the newest FBS program: one of the weakest rosters in the conference, a 22,000-seat stadium and the most basic facilities. Climb four steps: finish the move to FBS, win the conference, finish in the Top 25, and join a power conference.</p></div>
     <div>${seg('adpicklvl', 'fcs', [['col', 'College athletic director'], ['nfl', 'NFL general manager'], ['fcs', 'Start at the bottom']])}</div>
     <div class="fgrid mt"><label class="fld"><span>School name</span><input id="fcs-name" maxlength="30" value="${esc(c.name)}" placeholder="e.g. Granite State"></label><label class="fld"><span>Abbreviation (2 to 5 letters)</span><input id="fcs-ab" maxlength="5" value="${esc(c.ab)}" placeholder="GSU"></label>
     <label class="fld"><span>Conference</span><select id="fcs-conf">${CLIMB_CONFS.map(k => `<option value="${k}" ${c.conf === k ? 'selected' : ''}>${esc(CONFS[k] ? CONFS[k].name : k)}</option>`).join('')}</select></label>
     <label class="fld"><span>Main color</span><input id="fcs-c1" type="color" value="${esc(c.c1)}"></label><label class="fld"><span>Second color</span><input id="fcs-c2" type="color" value="${esc(c.c2)}"></label></div>
     ${f.fcsErr ? `<p class="flash bad">${esc(f.fcsErr)}</p>` : ''}
     <div class="eyebrow mt">Difficulty</div><div class="diffs">${Object.entries(DIFF).map(([k, d]) => `<button class="evopt${ui.newDiff === k ? ' on' : ''}" data-act="adpickdiff" data-v="${k}"><b>${d.label}</b><span>${esc(d.desc)}</span></button>`).join('')}</div>
     <div class="row gap mt"><button class="btn primary" data-act="adpickstart">Start the climb</button><button class="btn ghost" data-act="adpickcancel">Back</button></div></section>`;
  };
}
function readFcsForm() { const f = ui.nc; const c = f.fcs || (f.fcs = {}); const v = id => { const el = document.getElementById(id); return el ? el.value : null; }; ['name', 'ab', 'conf', 'c1', 'c2'].forEach(k => { const x = v('fcs-' + k); if (x != null) c[k] = x; }); return c; }
{
  const _l = actions.adpicklvl; actions.adpicklvl = function (d) { if (ui.nc.lvl === 'fcs') readFcsForm(); return _l.apply(this, arguments); };
  const _d = actions.adpickdiff; actions.adpickdiff = function () { if (ui.nc.lvl === 'fcs') readFcsForm(); return _d.apply(this, arguments); };
  const _s = actions.adpickstart;
  actions.adpickstart = async function () {
    if (ui.nc.lvl !== 'fcs') return _s.apply(this, arguments);
    const c = readFcsForm(); const name = plainName(c.name || '').trim().slice(0, 30); const ab = String(c.ab || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
    if (!name) { ui.nc.fcsErr = 'Give your school a name.'; return render(); } if (ab.length < 2) { ui.nc.fcsErr = 'The abbreviation needs 2 to 5 letters.'; return render(); }
    if (Object.values(CTEAMS0_AD).some(t => t.name.toLowerCase() === name.toLowerCase())) { ui.nc.fcsErr = 'An FBS school already has that name.'; return render(); }
    ui.nc.fcsErr = ''; cui.adPick = false; if (appMode === 'career' && !(await leaveMode())) return;
    switchNS('ad'); appMode = 'ad'; rngOwner = 'ad'; hideModal();
    if (state && !saveBlocked && AD_ALL.some(i => lsGet(SLOT_KEY(i))) && !(await saveNow())) return notify(AD_SAVE_FAIL);
    const free = firstFreeSlot('ad'); if (!free) { state = null; await boot(); ui.tab = 'file'; ui.flash = slotsFullMsg('ad', 'start the climb from the Home screen'); render(); return; }
    newGame(ui.newDiff || 'normal', { name, ab, conf: CLIMB_CONFS.includes(c.conf) ? c.conf : 'SBC', tier: 'fcs', c1: c.c1, c2: c.c2, cap: 22000, stadium: name + ' Stadium' }, null, null);
    setActiveSlot(free); resetUi(); applyTheme(); save(); ui.nc.lvl = 'col'; ui.tab = 'office'; render(); window.scrollTo(0, 0);
  };
}
{ const _b = annualBudget; annualBudget = function () { const b = _b.apply(this, arguments); try { if (climbOn() && climbStore().step === 0 && b && b.media) b.media = r1(b.media * (1 - CLIMB_HOLD)); } catch (e) { } return b; }; }
