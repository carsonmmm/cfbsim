/* ===================== 10.08: the trade finder (NFL general manager, and an owner acting as GM) =====================
 * Two questions on the Trades page. "Get a player": pick a position, pick a player on another club, and see packages
 * of your players and picks that club would accept. "Move a player": pick one of yours and see which clubs want him
 * and what they would give back. Every package is checked with tradeCheck, the same check the trade desk uses, so a
 * deal shown here goes through. "Load it" fills the trade desk. Nothing is saved: the finder lives in ui.tf. */
const TF_SHOW = 3;
const tfEmpty = () => ({ pl: [], pk: [] });
const tfMyPicks = () => PS().picks.map((pk, i) => ({ pk, i })).filter(x => x.pk.own === ME).sort((a, b) => pickPts(a.pk) - pickPts(b.pk));
const tfTheirPicks = tid => PS().picks.map((pk, i) => ({ pk, i })).filter(x => x.pk.own === tid).sort((a, b) => pickPts(b.pk) - pickPts(a.pk));
// the extra value a deal gives the other club over what it asks: smaller is a better deal for you
function tfSurplus(tid, give, get) { const v = tradeValues(tid, give, get); return v.inV - (v.outV * 1.05 + 15); }
function tfOk(tid, give, get) { try { return tradeCheck(tid, give, get).ok; } catch (e) { return false; } }
// packages of yours that the club would take for one of its players
function tfFindDeals(tid, pid) {
  const get = { pl: [pid], pk: [] }; const out = []; const seen = {};
  const add = give => { const k = give.pl.join(',') + '|' + give.pk.join(','); if (seen[k]) return; seen[k] = 1; if (tfOk(tid, give, get)) out.push({ give, sur: tfSurplus(tid, give, get) }); };
  const target = tradeValues(tid, tfEmpty(), get).outV * 1.05 + 15;
  const mine = state.roster.filter(p => !(p.k && p.k.nt)).map(p => ({ p, v: tradeValues(tid, { pl: [p.id], pk: [] }, tfEmpty()).inV })).sort((a, b) => Math.abs(a.v - target) - Math.abs(b.v - target));
  mine.slice(0, 12).forEach(x => add({ pl: [x.p.id], pk: [] }));
  const pks = tfMyPicks(); pks.forEach(x => add({ pl: [], pk: [x.i] }));
  for (let a = 0; a < pks.length; a++) for (let b = a + 1; b < pks.length && b < a + 4; b++) add({ pl: [], pk: [pks[a].i, pks[b].i] });
  mine.filter(x => x.v < target).slice(0, 6).forEach(x => { const c = tradeCheck(tid, { pl: [x.p.id], pk: [] }, get); if (c.need) { const sw = sweetener(tid, c.need); if (sw != null) add({ pl: [x.p.id], pk: [sw] }); } });
  return out.sort((a, b) => a.sur - b.sur).slice(0, TF_SHOW);
}
// clubs that want one of your players, and the most they would give back for him
function tfMoveDeals(pid) {
  const p = P(pid); if (!p) return []; const give = { pl: [pid], pk: [] }; const res = [];
  NFL.forEach(t => {
    const tid = t.id; if (tid === ME) return; const opts = [];
    const pk = tfTheirPicks(tid).find(x => tfOk(tid, give, { pl: [], pk: [x.i] })); if (pk) opts.push({ get: { pl: [], pk: [pk.i] }, val: pickPts(pk.pk) });
    const need = needList(ME).slice(0, 4).map(n => n.pos);
    const pl = proRoster(tid).filter(x => need.includes(x.pos)).map(x => ({ x, v: tradeValue(x) })).sort((a, b) => b.v - a.v).find(o => tfOk(tid, give, { pl: [o.x.id], pk: [] }));
    if (pl) opts.push({ get: { pl: [pl.x.id], pk: [] }, val: pl.v });
    if (!opts.length) return;
    const want = tradeValues(tid, give, tfEmpty()).inV; res.push({ tid, want, opts: opts.sort((a, b) => b.val - a.val), fills: posNeed(tid, p.pos) > 0.5 });
  });
  return res.sort((a, b) => b.opts[0].val - a.opts[0].val).slice(0, 5);
}
function tfDesc(tid, side) {
  const L = PS(); const pl = side.pl.map(id => P(id) || proRoster(tid).find(x => x.id === id)).filter(Boolean).map(p => `${p.pos} ${p.n} (${p.ovr})`);
  return pl.concat(side.pk.map(i => L.picks[i] ? pickLabel(L.picks[i]) : '')).filter(Boolean).join(' + ');
}
const tfCode = s => s.pl.join(',') + '|' + s.pk.join(',');
const tfParse = c => { const [a, b] = String(c || '|').split('|'); return { pl: a ? a.split(',') : [], pk: b ? b.split(',').map(Number) : [] }; };
function tfCardHTML() {
  const f = ui.tf || (ui.tf = { mode: 'find', pos: needList(ME)[0].pos, pick: null, mine: null });
  let body = '';
  if (f.mode === 'find') {
    const list = NFL.filter(t => t.id !== ME).flatMap(t => proRoster(t.id).filter(p => p.pos === f.pos).map(p => ({ p, tid: t.id }))).sort((a, b) => b.p.ovr - a.p.ovr || a.p.age - b.p.age).slice(0, 12);
    const pick = f.pick && proRoster(f.pick.tid).some(x => x.id === f.pick.pid) ? f.pick : null;
    body = `<div class="row gap wrap mt">${seg('tfpos', f.pos, POS_ORDER.filter(x => !['LS'].includes(x)).map(x => [x, x]))}</div>
     <ul class="plainlist tflist">${list.map(x => `<li class="${pick && pick.pid === x.p.id ? 'on' : ''}"><span><b>${esc(x.p.n)}</b> · ${x.p.age} · ${ovrTag(x.p.ovr)} <span class="small muted">${esc(teamName(x.tid))} · ${x.p.k && x.p.k.yrs > 0 ? fmM(capHit(x.p)) + ' × ' + x.p.k.yrs : 'expiring'}</span></span><button class="btn ghost sm" data-act="tffind" data-id="${x.p.id}" data-tid="${x.tid}">Find a deal</button></li>`).join('') || '<li class="muted">Nobody at this position.</li>'}</ul>`;
    if (pick) {
      const deals = tfFindDeals(pick.tid, pick.pid); const them = proRoster(pick.tid).find(x => x.id === pick.pid);
      body += `<div class="tfres"><div class="eyebrow mt">What the ${esc(teamName(pick.tid))} would take for ${esc(them ? them.n : 'him')}</div>${deals.length ? deals.map(d => `<div class="offerrow"><div>${esc(tfDesc(pick.tid, d.give))}</div><button class="btn sm" data-act="tfload" data-tid="${pick.tid}" data-give="${tfCode(d.give)}" data-get="${tfCode({ pl: [pick.pid], pk: [] })}">Load it</button></div>`).join('') : `<p class="small muted">Nothing you have gets this done${capRoom(ME) < (them ? capHit(them) : 0) ? ', and he would not fit under your cap' : ''}. Try a cheaper player or clear cap room.</p>`}</div>`;
    }
  } else {
    const mine = state.roster.slice().sort((a, b) => b.ovr - a.ovr);
    const pid = f.mine && P(f.mine) ? f.mine : null;
    body = `<label class="fld mt"><span>Your player</span><select id="tfmine" data-tfchg="mine"><option value="">Pick a player</option>${mine.map(p => `<option value="${p.id}" ${pid === p.id ? 'selected' : ''}>${esc(p.pos + ' ' + p.n + ' (' + p.ovr + ', age ' + p.age + ')')}</option>`).join('')}</select></label>`;
    if (pid) {
      const deals = tfMoveDeals(pid);
      body += `<div class="tfres">${deals.length ? deals.map(d => `<div class="tfclub"><div><b>${esc(teamName(d.tid))}</b> <span class="small muted">${T(d.tid).w}-${T(d.tid).l}${d.fills ? ' · fills a need' : ''}</span></div>${d.opts.map(o => `<div class="offerrow"><div>${esc(tfDesc(d.tid, o.get))}</div><button class="btn sm" data-act="tfload" data-tid="${d.tid}" data-give="${tfCode({ pl: [pid], pk: [] })}" data-get="${tfCode(o.get)}">Load it</button></div>`).join('')}</div>`).join('') : '<p class="small muted">No club would give anything back for him right now. His contract may cost more than he plays.</p>'}</div>`;
    }
  }
  return `<section class="card tfcard"><div class="head"><div><div class="eyebrow">Trade finder</div><h2 class="h3">${f.mode === 'find' ? 'Get a player' : 'Move a player'}</h2></div><p class="hint">${f.mode === 'find' ? 'Pick a position and a player, and see what of yours his club would take. ' : 'Pick one of your players and see which clubs want him and what they would give back. '}Every deal shown passes the same check as the trade desk, cap and roster limits included. "Load it" puts it on the trade desk below.</p></div>
   ${seg('tfmode', f.mode, [['find', 'Get a player'], ['move', 'Move a player']])}${body}</section>`;
}
{
  const _v = vProTrades;
  vProTrades = function () {
    const h = _v.apply(this, arguments); if (state.phase !== 'offseason' && state.week > 9) return h;
    const at = h.indexOf('<div class="eyebrow">Trade desk</div>'); const s = at > 0 ? h.lastIndexOf('<section', at) : -1;
    let card = ''; try { card = tfCardHTML(); } catch (e) { console.error(e); }
    return s >= 0 ? h.slice(0, s) + card + h.slice(s) : card + h;
  };
}
Object.assign(actions, {
  tfmode(d) { tfCardHTML(); ui.tf.mode = d.v === 'move' ? 'move' : 'find'; render(); refocus({ act: 'tfmode', v: ui.tf.mode }); },
  tfpos(d) { tfCardHTML(); ui.tf.pos = d.v; ui.tf.pick = null; render(); refocus({ act: 'tfpos', v: d.v }); },
  tffind(d) { tfCardHTML(); ui.tf.pick = { pid: d.id, tid: d.tid }; render(); const el = document.querySelector('#view .tfres'); if (el) el.scrollIntoView({ block: 'nearest' }); },
  tfload(d) {
    const tr = tradeDraft(); tr.tid = d.tid; tr.give = tfParse(d.give); tr.get = tfParse(d.get); tr.msg = ''; tr.cf = false; tr.pv = picksSig();
    render(); const el = document.getElementById('trtid'); if (el) { el.scrollIntoView({ block: 'start' }); el.focus({ preventScroll: true }); }
  },
});
document.addEventListener('change', e => {
  const t = e.target; if (!t || !t.dataset || t.dataset.tfchg !== 'mine' || typeof state === 'undefined' || !state) return;
  tfCardHTML(); ui.tf.mine = t.value || null; render(); const el = document.getElementById('tfmine'); if (el) el.focus();
});
