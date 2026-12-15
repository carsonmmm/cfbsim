// 10.09: hubs in the college modes, key plays in Player Career, the state of the league, game sound.
const fail = []; const need = (ok, msg) => { if (!ok) fail.push(msg); }; const out = {};
const view = () => document.getElementById('view').textContent;
const wide = () => document.documentElement.scrollWidth > window.innerWidth + 1;

// ---- hubs: the AD tab bar shows the Office and six hubs; each hub page has the hub's row
ui.nc.lvl = 'col'; ui.nc.tid = 'OSU'; cui.adPick = true; render(); await actions.adpickstart();
prefs.nav = 'top'; prefs.tabs = 'main'; render();
const tabs = [...document.querySelectorAll('#tabs [data-act]')].map(b => b.textContent.trim());
out.tabs = tabs; need(tabs.length <= 10, 'too many tabs in the bar: ' + tabs.length);
['Office', 'Team', 'Recruiting', 'Game day', 'Business', 'League', 'History'].forEach(t => need(tabs.includes(t), 'hub missing from the bar: ' + t));
actions.hub({ h: 'biz' }); need(ui.tab === 'money', 'Business hub opens Finances, got ' + ui.tab);
need(document.querySelector('#view .hubnav'), 'no hub row on Finances');
actions.tab({ tab: 'fac' }); actions.hub({ h: 'team' }); actions.hub({ h: 'biz' }); need(ui.tab === 'fac', 'hub does not reopen the last page: ' + ui.tab);
// every page in every hub draws
for (const h of HUBS) for (const k of hubPages(h)) { actions.tab({ tab: k }); need(!/could not be shown/.test(view()), 'hub page broken: ' + k); need(!!document.querySelector('#view .hubnav') || hubPages(h).length < 2, 'no hub row on ' + k); }
// every visible tab is in a hub or stands alone
curTabs().map(t => t[0]).filter(tabVisible).forEach(k => need(hubOf(k) || HUB_SOLO.includes(k), 'tab in no hub: ' + k));
prefs.tabs = 'all'; render(); need(document.querySelectorAll('#tabs [data-act=tab]').length > 15, '"All" no longer shows every tab'); prefs.tabs = 'main';
prefs.nav = 'side'; render(); need(/Game day/.test(document.getElementById('tabs').textContent), 'sidebar not grouped by hub'); prefs.nav = 'top'; render();

// ---- the state of the league
appMode = 'home'; render(); await actions.gocomm();
simUntil(() => state.phase === 'offseason'); if (state.phase !== 'offseason') { for (let i = 0; i < 40 && state.phase !== 'offseason'; i++) advance(); }
ui.tab = 'office'; render();
need(/State of the league/.test(view()), 'no state of the league report in the offseason');
const y = cm2().yrs[cm2().yrs.length - 1]; out.bal = y && y.bal; need(y && Number.isFinite(y.bal), 'balance not measured');
need(document.querySelectorAll('#view .solsvg').length >= 5, 'report charts missing');

// ---- key plays
await enterCareer('new');
newCareer({ pos: 'WR', first: 'K', last: 'P', num: 11, home: 'TX', path: 'hs', stars: 4, seed: 91, diff: 'normal' }); cslot = 1; cs.p.auto = false;
let keys = 0, bonusOk = true, perGame = [];
for (let wk = 0; wk < 8; wk++) {
  if (cs.event) cResolveEvent(0); const g = cStartGame(); if (!g) { cSimWeek(); continue; }
  let guard = 0, n = 0;
  while (!g.done && guard++ < 400) {
    if (g.pending) {
      const d = g.pending; if (d.key && d.step === 1) { keys++; n++; const k = d.opts[0]; const a = optChance(g, d, k); g.kpB = 0.15; const b = optChance(g, d, k); g.kpB = 0; if (!(b > a || a >= 0.97)) bonusOk = false; }
      cgChoose(g, g.pending.opts[0]);
    } else cgStep(g);
  }
  perGame.push(n); cFinishGame(g); cEndWeek();
}
out.keys = keys; out.perGame = perGame;
need(perGame.every(n => n <= KP_MAX), 'more than two key plays in a game');
need(bonusOk, 'timing does not change the chance of the play');
need(kpGrade(0.5, 0.5, 0.2) > kpGrade(0.58, 0.5, 0.2) && kpGrade(0.58, 0.5, 0.2) > kpGrade(0.9, 0.5, 0.2), 'timing grades out of order');
// the timing bar in a real game window
{
  let g = null; for (let i = 0; i < 6 && !g; i++) { if (cs.event) cResolveEvent(0); g = cStartGame(); if (!g) cSimWeek(); }
  if (g) {
    cg = g; let guard = 0; while (!g.done && !(g.pending && g.pending.step === 1) && guard++ < 400) cgStep(g);
    if (g.pending) {
      g.pending.key = true; openModal('<div id="cgwrap"></div>', 'Game'); cgView();
      need(/Key play/.test(document.getElementById('modal').textContent), 'decision card has no Key play tag');
      const k = g.pending.opts[0]; actions.cpick({ k }); need(!!document.querySelector('#modal .kpbar'), 'timing bar did not open');
      await new Promise(r => setTimeout(r, 300)); actions.kpnow(); need(!document.querySelector('#modal .kpbar') || !g.pending || g.pending.step !== 1, 'Now! did not run the play');
    }
    hideModal(); cg = null;
  }
}
// settings row
cui.tab = 'settings'; render(); need(/Key plays/.test(view()), 'no Key plays setting');
actions.ckp({ v: 'off' }); need(!kpOn(), 'key plays did not turn off'); actions.ckp({ v: 'on' });

// ---- sound: the new sounds play without errors when sound is on
cs.sound = true; try { sfx('horn'); sfx('crowd'); bedStart(); bedStop(); } catch (e) { fail.push('sound: ' + e.message); } cs.sound = false;
return { fail, out };
