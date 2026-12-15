/* ===================== 10.09: hubs (college Athletic Director and Coach) =====================
 * The college modes had 27 tabs. With the "Main" tabs setting (the default), the tab bar now shows the Office, six
 * hubs (Team, Recruiting, Game day, Business, League, History) and the Offseason when it is on. A hub opens the page
 * you last used in it, and every page in a hub shows a row with the hub's other pages. The sidebar and the More menu
 * are grouped by the same hubs. "All" in Settings still shows every tab. Nothing is saved: ui.hubLast remembers the
 * last page of each hub for this visit. */
const HUBS = [
  ['team', 'Team', ['roster', 'depth', 'staff', 'pbook', 'meet', 'awards']],
  ['recruit', 'Recruiting', ['recruit', 'draft']],
  ['game', 'Game day', ['schedule', 'pregame', 'adv', 'feed', 'reels']],
  ['biz', 'Business', ['money', 'payroll', 'fac', 'dept']],
  ['league', 'League', ['standings', 'poll', 'scores', 'post', 'lghist', 'rivals']],
  ['hist', 'History', ['history', 'records', 'career']],
];
const HUB_SOLO = ['office', 'off', 'file', 'settings', 'admin'];
// college modes only (not the NFL, not the commissioner), and only with the Main tabs setting
const hubsOn = () => !!(state && appMode === 'ad' && !isPro() && !isComm() && prefs.tabs !== 'all' && !(typeof fdOn === 'function' && fdOn()));
const hubOf = k => HUBS.find(h => h[2].includes(k)) || null;
const hubPages = h => h[2].filter(k => curTabs().some(t => t[0] === k) && tabVisible(k));
// the sidebar and More menu group by hub: TAB_GROUPS is rewritten in place, with any page not in a hub kept under Career
(function hubGroups() {
  const all = TAB_GROUPS.flatMap(g => g[1]); const used = new Set(HUBS.flatMap(h => h[2]).concat(HUB_SOLO));
  const extra = all.filter(k => !used.has(k));
  const next = [['Main', ['office', 'off']]].concat(HUBS.map(h => [h[1], h[2].slice()]), [['Career', ['file', 'settings', 'admin'].concat(extra)]]);
  TAB_GROUPS.length = 0; next.forEach(g => TAB_GROUPS.push(g));
})();
function hubBtn(h) {
  const pages = hubPages(h); if (!pages.length) return ''; const on = pages.includes(ui.tab);
  return `<button class="tab hubtab${on ? ' on' : ''}" data-act="hub" data-h="${h[0]}"${on ? ' aria-current="page"' : ''}>${esc(h[1])}</button>`;
}
{
  const _rt = renderTabs;
  renderTabs = function () {
    _rt.apply(this, arguments); if (!hubsOn() || prefs.nav === 'side') return; const t = $('#tabs'); if (!t) return;
    const solo = k => tabVisible(k) ? tabBtn(k, 'tab') : '';
    t.innerHTML = solo('office') + HUBS.map(hubBtn).join('') + solo('off') + `<button class="tab tmore" data-act="moremenu" aria-haspopup="dialog">More</button>`;
    tabFade(true);
  };
}
// the row of a hub's pages, at the top of each of them
function hubNavHTML() {
  if (!hubsOn()) return ''; const h = hubOf(ui.tab); if (!h) return ''; const pages = hubPages(h); if (pages.length < 2) return '';
  return `<nav class="hubnav" aria-label="${esc(h[1])}"><span class="hubname">${esc(h[1])}</span>${pages.map(k => `<button class="chip${k === ui.tab ? ' on' : ''}" data-act="tab" data-tab="${k}"${k === ui.tab ? ' aria-current="page"' : ''}>${esc(tabLabel(k))}</button>`).join('')}</nav>`;
}
{
  const _a = adViewFor;
  adViewFor = function () {
    const v = _a.apply(this, arguments); if (!hubsOn() || !hubOf(ui.tab)) return v;
    return function () { const html = v.apply(this, arguments); return hubNavHTML() + html; };
  };
}
{
  const _t = actions.tab;
  actions.tab = function (d) { const r = _t.apply(this, arguments); const h = hubOf(d && d.tab); if (h) (ui.hubLast || (ui.hubLast = {}))[h[0]] = d.tab; return r; };
}
Object.assign(actions, {
  hub(d) {
    const h = HUBS.find(x => x[0] === d.h); if (!h) return; const pages = hubPages(h); if (!pages.length) return;
    const last = ui.hubLast && ui.hubLast[h[0]]; const k = pages.includes(ui.tab) ? ui.tab : pages.includes(last) ? last : pages[0];
    actions.tab({ tab: k });
  },
});
