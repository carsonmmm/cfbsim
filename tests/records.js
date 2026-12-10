// Records and fewer pages (v10.07). Run with: node tests/run.js tests/records.js
// The real FBS and NFL records, all-time ranks, the record books of teams you left, and the pages that moved:
// Pick'em into the Pregame show, the Front page into the Fan feed, the story into History, Rivalry trophies into
// Records, Game day & business into Facilities, and Camp & goals onto the Depth chart and the Roster.
const out = { fail: [] }; const need = (c, m) => { if (!c) out.fail.push(m); };
appMode = 'ad'; saveBlocked = true;
const vis = () => curTabs().filter(([k]) => tabVisible(k)).map(t => t[0]);
newGame('normal', null, 3, 'MICH'); out.ad = vis();
const drawAll = tag => { for (const [k] of curTabs()) { if (!tabVisible(k)) continue; ui.tab = k; try { const v = adViewFor(); const h = v(); if (typeof h !== 'string') out.fail.push(tag + ' ' + k + ' not a string'); } catch (e) { out.fail.push(tag + ' ' + k + ': ' + e.message); } } ui.tab = 'office'; };
drawAll('ad');
for (const r of ['book', 'broken', 'alltime', 'trophies']) { ui.recV = r; ui.tab = 'records'; try { adViewFor()(); } catch (e) { out.fail.push('records ' + r + ': ' + e.message); } }
// old tab names go to the new pages
for (const [old, now] of [['pickem', 'pregame'], ['paper', 'feed'], ['story', 'history'], ['trophy', 'records'], ['biz', 'fac'], ['camp', 'depth']]) { ui.tab = old; renderAD(); need(ui.tab === now, old + ' went to ' + ui.tab); }
ui.histV = 'main'; ui.recV = 'book';
ui.tab = 'fac'; out.facHasBiz = /Game day &amp; business|Game day & business/.test(adViewFor()()); ui.tab = 'depth'; out.depthHasCamp = /Position battles/.test(adViewFor()()); ui.tab = 'roster'; out.rosterHasGoals = /Growth goals/.test(adViewFor()());
ui.tab = 'feed'; ui.histV = 'story'; ui.tab = 'history'; out.histStory = /The story so far/.test(adViewFor()()); ui.histV = 'main';
// pregame picks
ui.tab = 'pregame'; const sh = pgEnsure(); if (sh) { const g = sh.games[0]; need(pgYouPick(g.id, 'h'), 'could not pick'); need(/Beat the hosts/.test(adViewFor()()), 'no picks card'); }
const wk0 = state.week; simUntil(() => state.week > wk0); { const S = pgStore(); need(S.me && S.me[0] + S.me[1] === 1, 'your pick was not scored: ' + JSON.stringify(S.me)); }
// the season, then a real record by hand
simUntil(() => state.phase === 'offseason'); drawAll('ad-off');
const qb = state.roster.find(p => p.pos === 'QB'); qb.st = Object.assign({}, qb.st, { py: 6100 }); teamRealCheck();
out.realLog = (state.recLog || []).filter(x => x.tbl === 'real').length; need(out.realLog === 1, 'real FBS record not logged'); teamRealCheck(); need((state.recLog || []).filter(x => x.tbl === 'real').length === 1, 'logged twice');
ui.tab = 'records'; ui.recV = 'alltime'; const at = adViewFor()(); need(/Bailey Zappe/.test(at), 'all-time list missing'); ui.recV = 'broken'; need(/FBS single-season record/.test(adViewFor()()), 'broken list missing the real record');
// a job change keeps the old book
const n0 = (X().pastBooks || []).length; const other = Object.keys(state.teams).find(id => id !== ME && T(id).conf !== T(ME).conf); switchProgram(other); out.pastBooks = (X().pastBooks || []).length; need(out.pastBooks === n0 + 1, 'old book not kept');
ui.recV = 'book'; ui.recBook = 0; ui.tab = 'records'; need(/Your old program/.test(adViewFor()()), 'old book view'); ui.recBook = null;
newCoachCareer({ tid: 'MICH', role: 'HC', name: 'C', diff: 'normal' }); out.coach = vis(); drawAll('coach');
newGame('normal', null, 4, 'MICH'); goPro('DET', { role: 'gm' }); out.gm = vis(); drawAll('gm');
newComm2({ lvl: 'col' }); out.commCol = vis(); drawAll('commCol');
// Player Career
await enterCareer('new'); newCareer({ pos: 'QB', first: 'N', last: 'F', num: 7, home: 'TX', path: 'hs', stars: 4, seed: 11, diff: 'normal' }); cslot = 1; cs.p.auto = true;
out.career = CTABS.map(t => t[0]);
// a real college record by hand
const e = { year: cs.year, lvl: 'col', team: 'TEX', st: { pyd: 6200, ptd: 40 } }; cs.p.seasons.push(e); cRealCheck(e);
out.cLog = (cs.crLog || []).map(x => x.tb + ':' + x.k); need(out.cLog.includes('fbs:pyd'), 'FBS season record not logged'); cs.p.seasons.pop();
for (const v of ['mine', 'books', 'col', 'nfl', 'pb']) { cui.recV = v; try { const h = vCRecords(); if (v === 'col') need(/Case Keenum/.test(h), 'college list'); if (v === 'mine') need(/FBS record book/.test(h), 'mine lacks FBS group'); } catch (err) { out.fail.push('crec ' + v + ': ' + err.message); } }
cui.recV = 'mine';
for (const [k] of CTABS) { try { const f = cViewFor(k); if (f) f(); } catch (err) { out.fail.push('career ' + k + ': ' + err.message); } }
cui.statsV = 'story'; try { need(/The story so far/.test(cViewFor('stats')()), 'career story'); } catch (err) { out.fail.push('cstory ' + err.message); } cui.statsV = 'main';
need(NFL_SEASON_REC.sack === 23, 'NFL sack record should be 23');
need(cRetiredRecordsHTML().includes('FBS record book'), 'the retirement card lacks the real record');
// ranks: a mark between two places, and one off the list
const L = realList('nfl', 'career', 'pyd'); need(realRank(L, 70000) === 5, 'rank of 70,000 career NFL passing yards: ' + realRank(L, 70000)); need(realRank(L, 1000) === null, 'off the list'); need(/short of the top/.test(realRankText(L, 1000)), 'distance text');
// an older save's log (no team names on real records, no real records at all) still draws
cs.crLog = [{ y: 2030, wk: 3, lvl: 'col', team: 'TEX', tb: 'season', k: 'pyd', v: 4000, pv: 3900, pn: 'A B', py: 1990 }, { y: 2034, wk: 5, lvl: 'nfl', team: 'NFL', tb: 'league', k: 'pyd', v: 5600, pv: 5477 }];
cui.recV = 'mine'; try { const h = vCRecords(); need(/NFL record book/.test(h) && /Texas/.test(h), 'old log groups'); } catch (err) { out.fail.push('old log: ' + err.message); }
delete out.ad; delete out.coach; delete out.gm; delete out.commCol; delete out.career; delete out.cLog;
return out;
