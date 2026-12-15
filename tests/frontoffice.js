// 10.08: save slots of their own for each kind of career, the owner's fantasy draft, your own draft board, the trade finder.
const fail = []; const out = {};
const wait = ms => new Promise(r => setTimeout(r, ms));
const view = () => document.getElementById('view').textContent;

// ---- save slots: a GM, a commissioner and an owner each start in their own five
ui.nc.lvl = 'col'; ui.nc.tid = 'OSU'; cui.adPick = true; render(); await actions.adpickstart(); await flushSave();
const adSlot = slot;
if (!(adSlot >= 1 && adSlot <= 5)) fail.push('AD career not in slots 1-5: ' + adSlot);
ui.nc.lvl = 'nfl'; ui.nc.nfl = 'DET'; cui.adPick = true; render(); await actions.adpickstart(); await flushSave();
out.gm = slot; if (!(slot >= 6 && slot <= 10) || !isPro()) fail.push('GM career not in slots 6-10: ' + slot);
ui.tab = 'file'; render(); if (!/Five general manager careers/.test(view())) fail.push('GM save page heading');
if (/Slot 6/.test(view())) fail.push('GM save page shows the raw slot number');
appMode = 'home'; render(); await actions.gocomm(); await flushSave();
out.comm = slot; if (!(slot >= 11 && slot <= 15) || !isComm()) fail.push('commissioner not in slots 11-15: ' + slot);
// a GM career saved in the shared slots before 10.08 still shows on the GM page
await actions.homeopen({ slot: out.gm }); setActiveSlot(3); save(); await flushSave(); ui.tab = 'file'; render();
if (!/Shared slot 3/.test(view())) fail.push('old GM save in a shared slot is not listed on the GM page');
await deleteSlot(3); setActiveSlot(out.gm);
out.saved = AD_ALL.filter(i => lsGet(SLOT_KEY(i)));
await actions.homeopen({ slot: out.gm }); if (slot !== out.gm || !isPro()) fail.push('Home could not reopen the GM slot');

// ---- owner: buy a club with a fantasy draft, acting as your own GM
let own = null;
for (let tryN = 0; tryN < 4 && !own; tryN++) {
  await actions.owsnew(); const nm = document.getElementById('ows-name'); if (nm) nm.value = 'Test Owner';
  actions.owspath({ v: 'buy' }); actions.owsgm({ v: 'self' }); actions.owsfd({ v: '1' });
  if (tryN === 0 && !/Fantasy draft/.test(view())) fail.push('owner setup has no fantasy draft choice');
  document.getElementById('ows-name').value = 'Test Owner'; actions.owsgo();
  if (cui.own && cui.own.step === 'buy') {
    for (let i = 0; i < 12 && cui.own && cui.own.step === 'buy'; i++) {
      const t = ownMarket()[0]; actions.owpick({ v: t.tid });
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      set('ow-bid', Math.round(t.ask * (1 + i * 0.06))); set('ow-debt', 900); set('ow-mine', Math.round(Math.min(OWN().cash, (t.ask * 1.2 - 900) * 0.5)));
      actions.owsbid();
    }
    if (cui.own && cui.own.step === 'vote' && cui.own.vote.ok) { actions.owsfinish(); own = slot; }
    else { cui.ownSetup = false; cui.own = null; }
  }
}
if (!own) out.ownSkipped = "lost the owners' vote four times";
else {
  out.own = own; if (!(own >= 16 && own <= 20) || !isOwner()) fail.push('owner not in slots 16-20: ' + own);
  if (!fdOn()) fail.push('owner fantasy draft did not start');
  else {
    render(); if (!/on the clock/.test(view())) fail.push('owner draft page not shown: ' + ui.tab + ' fd=' + fdOn() + ' ' + view().slice(200, 900));
    actions.fdbest(); actions.fdauto();
    if (fdOn()) fail.push('owner fantasy draft did not finish');
    if (state.roster.length < 40) fail.push('owner roster after the draft: ' + state.roster.length);
  }
}

// ---- your own draft board and the trade finder, in the GM career
await actions.homeopen({ slot: out.gm }); if (!isPro() || isOwner()) fail.push('GM career did not reopen');
const L = PS(); ui.tab = 'draft'; render();
if (!/your board/.test(view())) fail.push('draft page has no board card');
const pool = L.dc.list.filter(p => !p.taken).sort((a, b) => b.cr - a.cr); // the lowest-ranked prospects
const want = pool[0], no = L.dc.list.filter(p => !p.taken).sort((a, b) => myDraftScore(b) - myDraftScore(a))[0];
actions.mbadd({ id: want.id }); actions.mbdnd({ id: no.id });
const best = draftAvail().reduce((b, p) => (myDraftScore(p) > myDraftScore(b) ? p : b), draftAvail()[0]);
if (best.id !== want.id) fail.push('your board does not lead the pick: ' + best.n + ' vs ' + want.n);
if (best.id === no.id) fail.push('do-not-draft player still taken');
render(); if (!/No\. 1/.test(view())) fail.push('board rank not shown on the list');
actions.mbmove({ id: want.id, v: 1 }); actions.mbdel({ id: want.id }); if (X().mb.ids.length) fail.push('board player not removed');
// trade finder
ui.tab = 'trades'; render(); if (!/Trade finder/.test(view())) fail.push('no trade finder on Trades');
const pos = 'WR'; actions.tfpos({ v: pos });
const tgt = NFL.filter(t => t.id !== ME).flatMap(t => proRoster(t.id).filter(p => p.pos === pos).map(p => ({ p, tid: t.id }))).sort((a, b) => a.p.ovr - b.p.ovr)[3];
const deals = tfFindDeals(tgt.tid, tgt.p.id); out.findDeals = deals.length;
deals.forEach(d => { if (!tradeCheck(tgt.tid, d.give, { pl: [tgt.p.id], pk: [] }).ok) fail.push('finder showed a deal the club turns down'); });
actions.tffind({ id: tgt.p.id, tid: tgt.tid }); render();
if (deals.length) { const b = document.querySelector('#view [data-act=tfload]'); if (!b) fail.push('no Load it button'); else { actions.tfload(b.dataset); if (ui.tr.tid !== tgt.tid || !ui.tr.get.pl.includes(tgt.p.id)) fail.push('Load it did not fill the trade desk'); else { render(); if (!/They would take this deal/.test(view())) fail.push('loaded deal not accepted on the desk'); } } }
actions.tfmode({ v: 'move' }); const mineP = state.roster.slice().sort((a, b) => b.ovr - a.ovr)[8]; ui.tf.mine = mineP.id; render();
const mv = tfMoveDeals(mineP.id); out.moveClubs = mv.length;
mv.forEach(d => d.opts.forEach(o => { if (!tradeCheck(d.tid, { pl: [mineP.id], pk: [] }, o.get).ok) fail.push('move deal turned down'); }));
if (document.documentElement.scrollWidth > window.innerWidth + 1) fail.push('trades page wider than the screen');
return { fail, out };
