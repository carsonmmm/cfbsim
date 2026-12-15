// 10.10: start at the bottom, promotion and relegation, the graduate assistant path, and the next chapter.
const fail = []; const need = (ok, msg) => { if (!ok) fail.push(msg); }; const out = {};
const view = () => document.getElementById('view').textContent;
const wide = () => document.documentElement.scrollWidth > window.innerWidth + 1;
const toOff = () => { simUntil(() => state.phase === 'offseason'); for (let i = 0; i < 40 && state.phase !== 'offseason'; i++) advance(); };

// ---- start at the bottom: an FCS program joins a Group of Five conference and climbs four steps
ui.nc.lvl = 'fcs'; cui.adPick = true; render();
need(/Start the climb/.test(view()), 'no start-at-the-bottom form'); need(!wide(), 'start-at-the-bottom form is too wide');
ui.nc.fcs = { name: '', ab: 'GS', conf: 'MAC' }; render(); await actions.adpickstart(); need(/name/.test(ui.nc.fcsErr || ''), 'a blank school name is not caught');
ui.nc.fcs = { name: 'Granite State', ab: 'GSU', conf: 'MAC', c1: '#123456', c2: '#ffcc00' }; render(); await actions.adpickstart();
need(state && myName() === 'Granite State', 'the climb did not start: ' + (state && myName()));
const me = T(ME); out.conf = me.conf; need(me.conf === 'MAC', 'not in the chosen conference: ' + me.conf);
const others = CONFS.MAC.teams.map(id => T(id)).filter(t => t && t.id !== ME).map(t => t.rating || t.base || 0);
out.rating = me.rating; need(others.filter(r => r < me.rating).length <= 2, 'the new program is not among the weakest three in its conference: ' + me.rating);
ui.tab = 'office'; render(); need(/climb/i.test(view()), 'no climb card on the office page'); need(!wide(), 'office is too wide with the climb card');
toOff(); const C = climbStore(); const h = state.history[state.history.length - 1];
h.w = 7; C.step = 0; C.log = []; climbCheck(); need(C.step === 1, 'six wins do not finish the move up');
(state.trophies = state.trophies || []).push({ k: 'conf', s: state.season }); h.rank = 19; climbCheck(); need(C.step === 3, 'a conference title and a Top 25 finish do not count: step ' + C.step);
T(ME).conf = 'SEC'; climbCheck(); need(C.step === 4, 'joining a power conference does not finish the climb'); out.climb = C.log.length;

// ---- promotion and relegation (college commissioner)
appMode = 'home'; render(); await actions.gocomm(); need(isComm(), 'commissioner did not start');
ui.tab = 'office'; render(); need(/Promotion and relegation/i.test(view()), 'no promotion and relegation card');
actions.prset({ v: '1' }); need(prStore().on && prStore().n === 1, 'cannot turn on promotion and relegation');
const conf0 = {}; Object.values(state.teams).forEach(t => conf0[t.id] = t.conf);
toOff(); ui.tab = 'office'; render();
const moved = Object.values(state.teams).filter(t => conf0[t.id] && conf0[t.id] !== t.conf);
out.prMoves = prStore().log.length; need(prStore().log.length === 4, 'one swap per power conference expected: ' + prStore().log.length); need(moved.length === 8, 'eight schools should change conference: ' + moved.length);
prStore().log.forEach(m => { need(T(m.up).conf === m.conf, m.up + ' did not move up'); need(T(m.down).conf === m.to, m.down + ' did not move down'); });
need(!wide(), 'commissioner office too wide');

// ---- graduate assistant: an undrafted college player stays at his school
appMode = 'home'; render(); await enterCareer('new');
newCareer({ pos: 'LB', first: 'Gus', last: 'Ames', num: 44, home: 'OH', path: 'college', stars: 2, seed: 77, diff: 'normal' }); cslot = 1; cs.p.auto = true; let g = 0;
while (cs.phase !== 'done' && cs.phase !== 'retired' && g++ < 2000) { if (cs.phase === 'sign') { signWith(offersList()[0].id); continue; } const r = cSimUntil(null, { events: true, spend: true }); if (r === 'choice') { if (offStep() === 'draft') declareDraft(true); else offNext(); } }
need(cs.phase === 'done', 'player career did not reach the draft: ' + cs.phase);
cs.done.draft.udfa = true; cui.tab = 'home'; render(); need(/Become a graduate assistant/.test(view()), 'no graduate assistant option at the draft');
const home = gaSchool(); actions.gastart(); need(gaOn() && cs.phase === 'retired', 'graduate assistant did not start');
need(/What do you take on/.test(view()), 'no assignment card'); need(!wide(), 'GA card too wide');
for (let i = 0; i < 3; i++) actions.gado({ k: CX().ga.pick[0] });
need(CX().ga.offers && CX().ga.offers.length >= 2, 'no job offers after the first GA year'); need(/Other schools are calling|want you as/.test(view()), 'no end-of-year card');
actions.gastay(); need(CX().ga.yr === 2 && !CX().ga.offers, 'cannot stay a second year');
for (let i = 0; i < 3; i++) actions.gado({ k: CX().ga.pick[0] });
const G = CX().ga; out.gaRep = G.rep; need(!/Stay a second year/.test(view()), 'a third GA year is offered');
await actions.gatake({ i: G.promo ? 'home' : '0' }); need(cui.coSetup && ui.coForm && ui.coForm.fromGA, 'taking a job does not open the coach setup');
const wantTid = G.promo ? home : G.offers[0].tid; need(ui.coForm.tid === wantTid, 'the coach setup is not at the chosen school');
await actions.costart({}); need(isCoach() && state.co.ga && state.co.ga.yrs === 2, 'the coaching career does not remember the GA years');
need((state.news || []).some(n => /graduate assistant/.test(n.txt || n)), 'no news line about the GA years');

// ---- next chapter: a fired AD becomes a GM with a legacy bonus; the lineage shows on Home
try { localStorage.removeItem('fe-dynasty'); } catch (e) { }
appMode = 'home'; render(); ui.nc.lvl = 'col'; ui.nc.tid = 'IU'; cui.adPick = true; render(); await actions.adpickstart();
need(state && !isPro() && !isComm(), 'AD did not start');
state.gameOver = { reason: 'Test firing.' }; ui.overHide = false; render();
need(/What's next/.test(document.getElementById('over').textContent), 'no next-chapter button on the fired screen');
actions.ncopen(); need(document.getElementById('nccard'), 'no next chapter card in the office'); need(!wide(), 'next chapter card too wide');
await actions.ncgo({ v: 'gm' }); need(cui.adPick && ui.nc.lvl === 'nfl', 'GM setup not opened'); need(dynList().length === 1 && dynList()[0].next === 'gm', 'career not added to the lineage');
await actions.adpickstart(); render(); need(isPro() && X().legacy && X().legacy.b >= 2, 'no legacy bonus on the new GM career'); out.sec = PS().gm && PS().gm.sec;
need(PS().gm.sec >= 62 + 2, 'owner trust not raised: ' + PS().gm.sec);
appMode = 'home'; render(); need(document.getElementById('dyncard') && /Athletic director/.test(document.getElementById('dyncard').textContent), 'no lineage on Home'); need(!wide(), 'Home too wide with the lineage');
// a fired GM can go into coaching: the coach setup names the bonus
appMode = 'ad'; state.gameOver = { reason: 'Test firing.' }; ui.tab = 'office'; render(); await actions.ncgo({ v: 'coach' });
need(cui.coSetup && ui.coForm.fromCareer && ui.coForm.repBonus >= 2, 'coach setup without the legacy bonus'); need(/Next chapter/.test(view()), 'coach setup does not mention the bonus');
need(dynList().length === 2, 'second career not in the lineage');
cui.coSetup = false; try { localStorage.removeItem('fe-dynasty'); } catch (e) { }
out.fail = fail; return out;
