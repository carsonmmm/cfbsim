/* ===================== 10.08: your own draft board (NFL general manager, and an owner acting as GM) =====================
 * Put prospects on your board in the order you want them and mark the ones you will not draft. Your board then leads
 * "Your board", "Take the best player on your board", "Auto-draft the rest" and the autopilot: every pick of yours made
 * by the game takes the highest player still on your board, never a player marked "Do not draft" while anyone else is
 * left. Data: X().mb = { yr, ids: [prospect ids in order], dnd: { id: 1 } }, started over for each draft class. */
const MB_MAX = 40;
const mbOn = () => isPro() && !aiGM() && !!(PS() && PS().dc);
function mbStore() {
  const L = PS(); if (!L || !L.dc) return null; const x = X();
  if (!x.mb || x.mb.yr !== L.dc.yr || !Array.isArray(x.mb.ids)) x.mb = { yr: L.dc.yr, ids: [], dnd: {} };
  if (!x.mb.dnd || typeof x.mb.dnd !== 'object') x.mb.dnd = {};
  return x.mb;
}
const mbPlayer = id => (PS().dc.list || []).find(p => p.id === id) || null;
{
  const _s = myDraftScore;
  myDraftScore = function (p) {
    let v = _s.apply(this, arguments);
    if (!mbOn()) return v; const B = X().mb; if (!B || B.yr !== PS().dc.yr) return v;
    if (B.dnd && B.dnd[p.id]) v -= 500;
    const i = B.ids.indexOf(p.id); if (i >= 0) v += 400 - i;
    return v;
  };
}
function mbCardHTML() {
  const B = mbStore(); if (!B) return ''; const L = PS(); const D = L.draft;
  const took = id => { const p = mbPlayer(id); return p && p.taken ? (p.taken === ME ? 'Yours' : p.taken === 'fa' ? 'Undrafted' : 'Taken by the ' + teamName(p.taken)) : ''; };
  const rows = B.ids.map((id, i) => { const p = mbPlayer(id); if (!p) return ''; const t = took(id); const v = scoutView(p);
    return `<li class="mbrow${t ? ' muted' : ''}"><span class="ord">${i + 1}</span><span class="mbn"><b>${esc(p.n)}</b> · ${p.pos} · ${esc(p.col)} <span class="small muted">${effSc(p) >= 3 ? p.ovr + ' / ' + p.pot : v.lo + '–' + v.hi}</span>${t ? ` <span class="pill">${esc(t)}</span>` : ''}</span><span class="mbb"><button class="btn ghost sm" data-act="mbmove" data-id="${p.id}" data-v="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move ${esc(p.n)} up">↑</button><button class="btn ghost sm" data-act="mbmove" data-id="${p.id}" data-v="1" ${i === B.ids.length - 1 ? 'disabled' : ''} aria-label="Move ${esc(p.n)} down">↓</button><button class="btn ghost sm" data-act="mbdel" data-id="${p.id}" aria-label="Take ${esc(p.n)} off your board">✕</button></span></li>`; }).join('');
  const dnd = Object.keys(B.dnd).map(mbPlayer).filter(Boolean);
  return `<section class="card mbcard"><div class="head"><div><div class="eyebrow">${L.dc.yr} draft · your board</div><h2 class="h3">${B.ids.length ? `${B.ids.length} player${B.ids.length === 1 ? '' : 's'} in your order` : 'Rank the players you want'}</h2></div><p class="hint">Add players with <b>+ Board</b> on the list below and put them in the order you want. Any pick the game makes for you (autopilot, "Take the best player on your board", "Auto-draft the rest") takes the highest one still there. Players marked <b>Do not draft</b> are only taken if nobody else is left.${D && !D.done ? '' : ' Your board is kept until this draft is over.'}</p></div>
   ${rows ? `<ol class="plainlist mblist">${rows}</ol>` : '<p class="muted small">Your board is empty, so the game picks the best player for your needs, the way it always has.</p>'}
   ${dnd.length ? `<div class="eyebrow mt">Do not draft</div><div class="row gap wrap">${dnd.map(p => `<button class="chip" data-act="mbdnd" data-id="${p.id}" title="Allow him again">${esc(p.n)} · ${p.pos} ✕</button>`).join('')}</div>` : ''}
   ${B.ids.length || dnd.length ? `<div class="row gap mt">${cui.confirm === 'mbclear' ? '<button class="btn danger sm" data-act="mbclear">Confirm: clear your board</button>' : '<button class="btn ghost sm" data-act="cask2" data-k="mbclear">Clear your board</button>'}</div>` : ''}</section>`;
}
{
  const _vd = vProDraft;
  vProDraft = function () {
    const h = _vd.apply(this, arguments); if (!mbOn()) return h;
    const at = h.indexOf('NFL Draft · scouting board'); const s = at > 0 ? h.lastIndexOf('<section', at) : -1;
    const card = mbCardHTML(); return s >= 0 ? h.slice(0, s) + card + h.slice(s) : card + h;
  };
}
{
  const _r = prospectRow;
  prospectRow = function (p) {
    const h = _r.apply(this, arguments); if (!mbOn() || p.taken) return h; const B = mbStore(); if (!B) return h;
    const i = B.ids.indexOf(p.id); const no = !!B.dnd[p.id];
    const btns = `${i >= 0 ? `<span class="pill maize" title="On your board">No. ${i + 1}</span>` : `<button class="btn ghost sm" data-act="mbadd" data-id="${p.id}" ${B.ids.length >= MB_MAX ? 'disabled' : ''}>+ Board</button>`} <button class="btn ghost sm${no ? ' on' : ''}" data-act="mbdnd" data-id="${p.id}" title="${no ? 'Allow him again' : 'Never take him while anyone else is left'}">${no ? 'Allow' : 'Do not draft'}</button>`;
    const k = h.lastIndexOf('</td></tr>'); return k < 0 ? h : h.slice(0, k) + ' ' + btns + h.slice(k);
  };
}
Object.assign(actions, {
  mbadd(d) { const B = mbStore(); if (!B || B.ids.includes(d.id) || B.ids.length >= MB_MAX) return render(); B.ids.push(d.id); delete B.dnd[d.id]; save(); render(); },
  mbdel(d) { const B = mbStore(); if (!B) return; B.ids = B.ids.filter(x => x !== d.id); save(); render(); },
  mbmove(d) { const B = mbStore(); if (!B) return; const i = B.ids.indexOf(d.id), j = i + (+d.v || 0); if (i < 0 || j < 0 || j >= B.ids.length) return; [B.ids[i], B.ids[j]] = [B.ids[j], B.ids[i]]; save(); render(); refocus({ act: 'mbmove', id: d.id, v: d.v }); },
  mbdnd(d) { const B = mbStore(); if (!B) return; if (B.dnd[d.id]) delete B.dnd[d.id]; else { B.dnd[d.id] = 1; B.ids = B.ids.filter(x => x !== d.id); } save(); render(); },
  mbclear() { const B = mbStore(); cui.confirm = null; if (B) { B.ids = []; B.dnd = {}; } save(); after('Your board is clear.'); },
});
