/* ===================== 10.10: graduate assistant (Player Career, after college) =====================
 * A college player who is not headed for a real NFL career (undrafted, or picked in round 5 or later, or who walks
 * away at the draft) can stay at his school as a graduate assistant. A GA season is three assignments: each time you
 * pick one of three jobs (film, the scout team, the recruiting office, game-day charts, helping your position coach),
 * and it goes well or not by your football IQ and the reputation you have built. After each season the head coach
 * may promote you to position coach, and other schools call with jobs; you can also stay a second year. Taking a job
 * starts a Coach mode career there, at that job, with a reputation bonus from your playing days and your GA years.
 * Data: CX().ga = { tid, y0, yr, n, rep, sk: {off, def, rec, dev}, log, offers, promo, took }. cs.after = 'ga'. */
const GA_TASKS = {
  film: ['Break down film of the next opponent', 'Long nights with the tape. The coordinators use your cut-ups.', ['off', 'def']],
  scout: ['Run the scout team', 'Teach the backups the other team\'s plays every week.', ['dev']],
  recruit: ['Work in the recruiting office', 'Write to prospects, plan visits, keep the board current.', ['rec']],
  chart: ['Chart tendencies on game day', 'From the press box: down, distance, formation, call.', ['off', 'def']],
  room: ['Help your position coach', 'Run drills and meetings for the position you played.', ['dev', 'rec']],
  visits: ['Host recruits on official visits', 'Show families the campus and sell the program.', ['rec']],
};
const GA_PER_SEASON = 3, GA_MAX_YEARS = 2;
const gaOn = () => !!(cs && cs.after === 'ga' && CX().ga);
function gaRole() { const p = cs.p.pos; return ['K', 'P', 'LS'].includes(p) ? 'ST' : STAFF_ROLES.includes(p) ? p : p === 'EDGE' ? 'DE' : p === 'ATH' ? 'WR' : 'QB'; }
function gaSchool() { const t = cs.col && cs.col.tid; return t && CTEAMS0_AD[t] ? t : 'MICH'; }
// a college player who isn't headed for a real NFL career
function gaEligible() {
  if (!cs || cs.nfl || !cs.col) return false; if (cs.after && cs.after !== 'ga') return false;
  const d = cs.done && cs.done.draft; if (cs.phase === 'done') return !!(d && (d.udfa || d.round >= 5));
  return cs.phase === 'retired';
}
function gaStart() {
  if (!gaEligible()) return false; if (cs.phase === 'done' && !nflSkip()) return false;
  cs.after = 'ga'; const x = CX(); x.ga = { tid: gaSchool(), y0: cs.year, yr: 1, n: 0, rep: 0, sk: { off: 0, def: 0, rec: 0, dev: 0 }, log: [], offers: null, promo: false, took: null, pick: gaPickOpts(0) };
  cNews(`${cName(cs.p)} stays at ${cTeamName(x.ga.tid)} as a graduate assistant.`, 'big'); cSave(); return true;
}
function gaPickOpts(salt) { const ks = Object.keys(GA_TASKS); const h = k => hash(String(cs.seed || 0) + ':ga:' + salt + ':' + k); return ks.slice().sort((a, b) => h(a) - h(b)).slice(0, 3); }
function gaChance(k) { const G = CX().ga; const a = cs.p.a || {}; const iq = a[CREAD[cs.p.pos]] || a.iq || 60; return clamp(0.5 + (iq - 60) * 0.01 + G.rep * 0.004 + (k === 'room' ? 0.06 : 0), 0.25, 0.9); }
function gaDo(k) {
  const G = CX().ga; if (!G || G.offers || !G.pick.includes(k) || !GA_TASKS[k]) return null; const t = GA_TASKS[k];
  const ok = Math.random() < gaChance(k); const gain = ok ? 6 : 2; G.rep += gain; t[2].forEach(s => { G.sk[s] = (G.sk[s] || 0) + (ok ? 2 : 1); });
  const txt = ok ? `${t[0]}: it went well. The staff noticed.` : `${t[0]}: a rough stretch, but you learned from it.`;
  G.log.push({ yr: G.yr, k, ok, txt }); G.n++;
  if (G.n >= GA_PER_SEASON) gaSeasonEnd(); else G.pick = gaPickOpts(G.yr * 10 + G.n);
  cSave(); return txt;
}
// jobs at the end of a GA season: maybe a promotion at home, and two or three calls from other schools
function gaSeasonEnd() {
  const G = CX().ga; const home = G.tid; const role = gaRole(); const bar = G.yr === 1 ? 18 : 12;
  G.promo = G.rep >= bar; const r = hash(String(cs.seed || 0) + ':gajobs:' + G.yr);
  const pool = Object.keys(CTEAMS0_AD).filter(id => id !== home); const by = f => pool.filter(id => f(CTEAMS0_AD[id].base || 60));
  const bands = [by(x => x < 58), by(x => x >= 58 && x < 68), G.rep >= 20 ? by(x => x >= 68 && x < 80) : []].filter(b => b.length);
  G.offers = bands.map((b, i) => ({ tid: b[Math.floor(hash(r + ':' + i) * b.length) % b.length], role: i === 0 ? role : (G.rep >= 24 ? role : (hash(r + 'r' + i) < 0.5 ? role : 'ST')) }));
  cNews(G.promo ? `${cTeamName(home)} promote graduate assistant ${cName(cs.p)} to ${roleTitle(role).toLowerCase()}.` : `${cName(cs.p)} finishes year ${G.yr} as a graduate assistant at ${cTeamName(home)}.`);
}
function gaStay() { const G = CX().ga; if (!G || !G.offers || G.yr >= GA_MAX_YEARS) return false; G.yr++; G.n = 0; G.offers = null; G.promo = false; G.pick = gaPickOpts(G.yr * 10); cSave(); return true; }
async function gaTake(i) {
  const G = CX().ga; if (!G || !G.offers) return; const job = i === 'home' ? (G.promo ? { tid: G.tid, role: gaRole() } : null) : G.offers[+i]; if (!job) return;
  G.took = { tid: job.tid, role: job.role, s: cs.year }; cSave();
  const bonus = clamp((typeof careerRepBonus === 'function' ? careerRepBonus() : 0) + Math.min(8, Math.round(G.rep / 4)), 0, 20);
  ui.coForm = Object.assign(coForm(), { name: cName(cs.p), start: 'any', lvl: 'col', tid: job.tid, role: job.role, repBonus: bonus, fromPlayer: cName(cs.p), fromGA: { tid: G.tid, yrs: G.yr } });
  if (!(await leaveMode())) return; appMode = 'home'; rngOwner = null; cui.coSetup = true; render(); window.scrollTo(0, 0);
}
// the first Coach mode news says where he learned the job
{ const _n = newCoachCareer; newCoachCareer = function (o) { const r = _n.apply(this, arguments); try { const f = ui.coForm && ui.coForm.fromGA; if (f && state && state.co) { state.co.ga = { tid: f.tid, yrs: f.yrs }; addNews(`${state.co.name} spent ${f.yrs === 1 ? 'a year' : f.yrs + ' years'} as a graduate assistant at ${CTEAMS0_AD[f.tid] ? CTEAMS0_AD[f.tid].name : f.tid} before this job.`); } } catch (e) { } return r; }; }
function gaCardHTML() {
  const G = CX().ga; const home = cTeamName(G.tid); const role = roleTitle(gaRole()).toLowerCase();
  const hist = G.log.length ? `<details class="mt"><summary class="small">Your GA years (${G.log.length} assignment${G.log.length === 1 ? '' : 's'})</summary><ul class="plainlist small">${G.log.map(l => `<li>Year ${l.yr}: ${esc(l.txt)}</li>`).join('')}</ul></details>` : '';
  const sk = `<p class="small muted">Reputation with coaches: <b>${G.rep}</b> · film ${G.sk.off + G.sk.def}, teaching ${G.sk.dev}, recruiting ${G.sk.rec}</p>`;
  if (G.took) return `<section class="card"><div class="eyebrow">Next chapter</div><h2 class="h3">Coaching</h2><p>${esc(cName(cs.p))} left the GA job to be ${esc(roleTitle(G.took.role).toLowerCase())} at ${esc(cTeamName(G.took.tid))}.</p><button class="btn ghost" data-act="gatake" data-i="${G.promo && G.took.tid === G.tid ? 'home' : G.offers.findIndex(o => o.tid === G.took.tid)}">Set up the coaching career</button>${hist}</section>`;
  if (!G.offers) {
    return `<section class="card decision"><div class="eyebrow">Graduate assistant · ${esc(home)} · year ${G.yr} · assignment ${G.n + 1} of ${GA_PER_SEASON}</div><h2 class="h3">What do you take on?</h2><p class="small">Every assignment builds your reputation with the staff. Ones that go well build it faster, and your football IQ helps.</p>
     <div class="evopts">${G.pick.map(k => `<button class="evopt" data-act="gado" data-k="${k}"><b>${esc(GA_TASKS[k][0])}</b><span>${esc(GA_TASKS[k][1])} About ${Math.round(gaChance(k) * 100)}% to go well.</span></button>`).join('')}</div>${sk}${hist}</section>`;
  }
  const offers = G.offers.map((o, i) => `<button class="evopt" data-act="gatake" data-i="${i}"><b>${esc(roleTitle(o.role))} at ${esc(cTeamName(o.tid))}</b><span>${esc(CONFS[CTEAMS0_AD[o.tid].conf] ? CONFS[CTEAMS0_AD[o.tid].conf].name : '')} · ${esc(schoolTier(CTEAMS0_AD[o.tid].base || 60))}</span></button>`).join('');
  return `<section class="card decision"><div class="eyebrow">Graduate assistant · ${esc(home)} · end of year ${G.yr}</div><h2 class="h3">${G.promo ? `${esc(home)} want you as their ${esc(role)}` : 'Other schools are calling'}</h2><p class="small">${G.promo ? 'The head coach is promoting you. Or take a job somewhere else' : 'No promotion at home yet. Take a job somewhere else'}${G.yr < GA_MAX_YEARS ? ', or stay a second year and try again.' : '.'} Any job starts a Coach mode career, with a reputation bonus from your playing days and your GA years.</p>
   <div class="evopts">${G.promo ? `<button class="evopt" data-act="gatake" data-i="home"><b>${esc(roleTitle(gaRole()))} at ${esc(home)}</b><span>Stay home and move up the staff.</span></button>` : ''}${offers}${G.yr < GA_MAX_YEARS ? '<button class="evopt" data-act="gastay"><b>Stay a second year as a GA</b><span>Three more assignments; the bar for a promotion is lower.</span></button>' : ''}</div>${sk}${hist}</section>`;
}
{
  const _n = nextChapterHTML;
  nextChapterHTML = function () {
    if (gaOn()) return gaCardHTML();
    const h = _n.apply(this, arguments); if (cs.after || !gaEligible()) return h;
    const opt = `<button class="evopt" data-act="gastart"><b>Become a graduate assistant at ${esc(cTeamName(gaSchool()))}</b><span>Stay at your school, learn the job from the inside and work your way onto the staff, or take a job somewhere else.</span></button>`;
    return h.replace('<div class="evopts">', '<div class="evopts">' + opt);
  };
}
// while he is a GA, his GA card leads the page
{ const _v = vCRetired; vCRetired = function () { return gaOn() ? gaCardHTML() + vCRetiredBase() : _v.apply(this, arguments); }; }
// at the draft: a late pick or an undrafted player can skip camp and start coaching
{
  const _d = vCDone;
  vCDone = function () {
    const h = _d.apply(this, arguments); if (!gaEligible()) return h;
    const opt = `<button class="evopt" data-act="gastart"><b>Become a graduate assistant at ${esc(cTeamName(gaSchool()))}</b><span>Skip camp. Stay at your school, learn coaching from the inside and work your way onto the staff, or take a job somewhere else.</span></button>`;
    return h.replace('report to camp.</span></button>', 'report to camp.</span></button>' + opt);
  };
}
Object.assign(actions, {
  gastart() { if (gaStart()) { cui.tab = 'home'; cui.confirm = null; cAfter(`You're a graduate assistant at ${cTeamName(CX().ga.tid)}.`); window.scrollTo(0, 0); } },
  gado(d) { const t = gaDo(d.k); if (t) cAfter(t); },
  gastay() { if (gaStay()) cAfter('One more year as a graduate assistant.'); },
  gatake(d) { return gaTake(d.i); },
});
