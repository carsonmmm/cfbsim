/* ===================== 10.09: the state of the league (Commissioner) =====================
 * A report on the League office: one small chart per meter (owners or presidents, fans, players, integrity),
 * league revenue, and competitive balance, season by season, with what moved this year. It is the full card in the
 * offseason and a folded one during the season. Data: the commissioner's yearly snapshots (cm2().yrs, kept since
 * 9.x); from 10.09 each snapshot also keeps the spread of win percentages (bal) and the number of winning teams. */
{
  const _r = cmReview;
  cmReview = function () {
    const r = _r.apply(this, arguments);
    try {
      const c = cm2(); const y = c.yrs[c.yrs.length - 1];
      if (y && y.s === state.season && y.bal == null) {
        const pct = cmTeams().filter(t => (t.w || 0) + (t.l || 0) > 0).map(t => t.w / (t.w + t.l));
        if (pct.length > 4) { const m = pct.reduce((a, b) => a + b, 0) / pct.length; y.bal = Math.round(Math.sqrt(pct.reduce((a, b) => a + (b - m) * (b - m), 0) / pct.length) * 1000) / 10; }
      }
    } catch (e) { console.error(e); }
    return r;
  };
}
const SOL_METERS = () => [['own', cmLvl() === 'nfl' ? 'Owners' : 'Presidents'], ['fan', 'Fans'], ['union', cmLvl() === 'nfl' ? 'Players' : 'Athletes'], ['integ', 'Integrity']];
// one small line chart: a single series in the theme's accent color, the last value labeled, a dot per season with its value on hover
function solSpark(rows, val, lo, hi, fmt) {
  const pts = rows.map(r => ({ s: r.s, v: val(r) })).filter(p => p.v != null && Number.isFinite(p.v)); if (!pts.length) return '<p class="small muted">Not enough seasons yet.</p>';
  const W = 260, H = 70, P = 8; const n = pts.length; const x = i => n === 1 ? W / 2 : P + (W - 2 * P) * i / (n - 1); const y = v => H - P - (H - 2 * P) * clamp((v - lo) / ((hi - lo) || 1), 0, 1);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' '); const last = pts[n - 1];
  return `<svg class="solsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(fmt(pts[0].v))} in ${pts[0].s}, ${esc(fmt(last.v))} in ${last.s}"><line x1="${P}" x2="${W - P}" y1="${H - P}" y2="${H - P}" class="solax"/>${n > 1 ? `<path d="${d}" class="solln"/>` : ''}${pts.map((p, i) => `<g class="solpt"><circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="${i === n - 1 ? 4 : 3}"/><circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="11" class="solhit"><title>${p.s}: ${esc(fmt(p.v))}</title></circle></g>`).join('')}</svg>`;
}
function solDelta(rows, val, fmt, up) {
  if (rows.length < 2) return ''; const a = val(rows[rows.length - 2]), b = val(rows[rows.length - 1]); if (a == null || b == null) return '';
  const dv = b - a; if (Math.abs(dv) < 0.05) return '<span class="small muted">no change</span>';
  const good = up ? dv > 0 : dv < 0; return `<span class="small ${good ? 'pos' : 'neg'}">${dv > 0 ? '▲' : '▼'} ${esc(fmt(Math.abs(dv)))}</span>`;
}
function solCardHTML() {
  if (!isComm()) return ''; const c = cm2(); const rows = (c.yrs || []).slice(-15); const nfl = cmLvl() === 'nfl';
  if (!rows.length) return `<section class="card"><div class="eyebrow">State of the league</div><p class="muted small">The first report comes after your first season.</p></section>`;
  const last = rows[rows.length - 1]; const H = lgHistOf(); const champs = (nfl ? H.nfl : H.col).slice(-10).map(e => e.champ).filter(Boolean); const nChamp = new Set(champs).size;
  const tile = (lbl, now, chart, delta, hint) => `<div class="soltile"><div class="row gap"><b>${esc(lbl)}</b><span class="solnow">${esc(now)}</span>${delta}</div>${chart}${hint ? `<p class="small muted">${hint}</p>` : ''}</div>`;
  const meters = SOL_METERS().map(([k, l]) => tile(l, String(last.m[k]), solSpark(rows, r => r.m && r.m[k], 0, 100, v => String(Math.round(v))), solDelta(rows, r => r.m && r.m[k], v => String(Math.round(v)), true))).join('');
  const revLo = Math.min(...rows.map(r => r.rev)) * 0.9, revHi = Math.max(...rows.map(r => r.rev)) * 1.05;
  const rev = tile('Revenue', fmB(last.rev), solSpark(rows, r => r.rev, revLo, revHi, v => fmB(v)), solDelta(rows, r => r.rev, v => fmB(v), true), 'League revenue for the season.');
  const balRows = rows.filter(r => r.bal != null);
  const bal = tile('Competitive balance', balRows.length ? String(balRows[balRows.length - 1].bal) : '—', balRows.length ? solSpark(balRows, r => r.bal, 0, 35, v => String(v)) : '<p class="small muted">Measured from this season on.</p>', balRows.length > 1 ? solDelta(balRows, r => r.bal, v => v.toFixed(1), false) : '', `The spread of win percentages: lower means more teams are close to .500. ${nChamp} different champion${nChamp === 1 ? '' : 's'} in the last ${champs.length} season${champs.length === 1 ? '' : 's'}.`);
  const table = `<details class="mt"><summary class="small">Season by season (table)</summary><div class="tw"><table class="tbl"><thead><tr><th>Season</th>${SOL_METERS().map(([, l]) => `<th class="num">${esc(l)}</th>`).join('')}<th class="num">Revenue</th><th class="num">Balance</th><th class="num">Legacy</th></tr></thead><tbody>${rows.slice().reverse().map(r => `<tr><td>${r.s}</td>${SOL_METERS().map(([k]) => `<td class="num">${r.m ? r.m[k] : ''}</td>`).join('')}<td class="num">${fmB(r.rev)}</td><td class="num">${r.bal != null ? r.bal : '—'}</td><td class="num">${r.legacy != null ? r.legacy : ''}</td></tr>`).join('')}</tbody></table></div></details>`;
  const moved = (last.top || []).length ? `<div class="eyebrow mt">What moved in ${last.s}</div><ul class="plainlist small">${last.top.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
  const inner = `<p class="hint">How your league has changed, season by season. The four meters run from 0 to 100; hover or tap a dot for that season.</p><div class="solgrid">${meters}${rev}${bal}</div>${moved}${table}`;
  return state.phase === 'offseason' ? `<section class="card solcard"><div class="eyebrow">State of the league · after ${last.s}</div><h2 class="h3">Your league in ${rows.length} season${rows.length === 1 ? '' : 's'}</h2>${inner}</section>`
    : `<section class="card solcard"><details><summary><span class="eyebrow">State of the league · after ${last.s}</span></summary>${inner}</details></section>`;
}
{
  const _o = vCmOffice;
  vCmOffice = function () {
    const h = _o.apply(this, arguments); let card = ''; try { card = solCardHTML(); } catch (e) { console.error(e); }
    return state.phase === 'offseason' ? card + h : h + card;
  };
}
