/* ===================== 10.08: fantasy draft for owners =====================
 * The general manager's fantasy draft start (440) offered to a new owner who buys a club or takes over one of the
 * owner scenarios. The setup form keeps the choice in cui.own.f.fd; the draft itself lives in PS().fd as for a GM.
 * An owner who acts as their own GM picks; an owner with a hired GM watches the draft run to the end. */
const OWN_FD_PATHS = ['buy', 'worst', 'family'];
{
  const _h = ownSetupHTML;
  ownSetupHTML = function () {
    const html = _h.apply(this, arguments); const S = cui.own;
    if (!S || S.step !== 'intro' || !OWN_FD_PATHS.includes(S.f.path)) return html;
    const mark = '<div class="eyebrow mt">Difficulty</div>'; if (!html.includes(mark)) return html;
    const card = `<div class="eyebrow mt">Rosters</div>${seg('owsfd', S.f.fd ? '1' : '0', [['0', 'Keep the current rosters'], ['1', 'Fantasy draft']])}<p class="hint">${S.f.fd ? (S.f.gm === 'self' ? 'Every player in the league goes into one pool and all 32 clubs draft a new roster. You make your club\'s picks.' : 'Every player in the league goes into one pool and all 32 clubs draft a new roster. Your GM makes your club\'s picks.') : 'Every club keeps the players it has.'}</p>`;
    return html.replace(mark, card + mark);
  };
}
{
  const _f = ownFinishSetup;
  ownFinishSetup = function (msg) {
    const S = cui.own; const fd = !!(S && S.f && S.f.fd && OWN_FD_PATHS.includes(S.f.path));
    const r = _f.apply(this, arguments);
    if (fd && state && isPro() && !PS().fd) {
      fdStart();
      if (!fdOn()) ui.tab = 'office';
      else if (state.own && state.own.gm !== 'self') { PS().fd.auto = true; fdRun(); ui.tab = 'office'; }
      else ui.tab = 'off';
      save(); if (fdOn()) ui.flash = 'Fantasy draft: make your picks. The rest of the club opens when the draft is done.'; else ui.flash = (msg ? msg + ' ' : '') + 'The fantasy draft is done and every roster is new.';
      render(); window.scrollTo(0, 0);
    }
    return r;
  };
}
Object.assign(actions, {
  owsfd(d) { ownReadIntro(); cui.own.f.fd = d.v === '1'; render(); refocus({ act: 'owsfd', v: d.v }); },
});
// the owner's offseason pages come before the GM's: during the draft, the draft page wins
{ const _v = ownViewFor; ownViewFor = function (tab) { if (tab === 'off' && fdOn()) return fdView; return _v.apply(this, arguments); }; }
