/* ===================== 10.09: game sound =====================
 * Sound stays off until you turn it on (the AD and Coach setting, the Sound box in a live game, or the Player Career
 * setting). With it on, a live game now has a crowd underneath it the whole time, and your touchdowns get a horn on
 * top of the cheer. A Player Career game gets its own Sound box beside Field view, so it can be muted mid-game.
 * All of it is made in the browser (Web Audio); there are no sound files. Nothing new is saved. */
{
  const _s = sfx;
  sfx = function (kind) {
    if (kind !== 'horn') return _s.apply(this, arguments);
    const ac = actx(); if (!ac) return; const t = ac.currentTime + 0.25;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.06); g.gain.setValueAtTime(0.09, t + 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    f.connect(g).connect(ac.destination);
    [196, 246.94, 293.66].forEach(fq => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fq; o.connect(f); o.start(t); o.stop(t + 1.35); });
  };
}
// the crowd under a live game: quiet filtered noise that swells and falls slowly
const bed = { src: null, g: null, lfo: null };
function bedStart() {
  if (bed.src) return; const ac = actx(); if (!ac) return;
  try {
    const len = 3; const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate); const d = buf.getChannelData(0); let b = 0;
    for (let i = 0; i < d.length; i++) { b = b * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = b * 6; }
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 650; f.Q.value = 0.5;
    const g = ac.createGain(); const t = ac.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 1.5);
    const lfo = ac.createOscillator(); const lg = ac.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 0.015; lfo.connect(lg).connect(g.gain);
    src.connect(f).connect(g).connect(ac.destination); src.start(); lfo.start();
    Object.assign(bed, { src, g, lfo });
  } catch (e) { bedStop(); }
}
function bedStop() {
  if (!bed.src) return; const s = bed.src, g = bed.g, l = bed.lfo; bed.src = bed.g = bed.lfo = null;
  try { const t = AC.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); s.stop(t + 0.7); l.stop(t + 0.7); } catch (e) { }
}
// a game is on screen and still being played
function bedWanted() {
  if (typeof document === 'undefined' || document.hidden || !soundOn()) return false;
  const m = document.getElementById('modal'); if (!m || m.hidden) return false;
  if (appMode === 'career') return !!(cg && !cg.done && m.querySelector('.lscore'));
  if (appMode === 'ad') return !!(live.sim && !live.finished && m.querySelector('#livesnd'));
  return false;
}
setInterval(() => { try { if (bedWanted()) bedStart(); else bedStop(); } catch (e) { } }, 800);
document.addEventListener('visibilitychange', () => { if (document.hidden) bedStop(); });
// a Sound box in the Player Career game, beside Field view
{
  const _v = cgView;
  cgView = function () {
    const r = _v.apply(this, arguments);
    try { const fv = document.getElementById('cfield'); if (fv && cs && !document.getElementById('csnd')) { const lab = fv.closest('label'); if (lab) lab.insertAdjacentHTML('afterend', `<label class="chk small"><input type="checkbox" id="csnd" ${cs.sound ? 'checked' : ''}> Sound</label>`); } } catch (e) { }
    return r;
  };
}
document.addEventListener('change', e => {
  const t = e.target; if (!t || t.id !== 'csnd' || !cs) return;
  cs.sound = !!t.checked; cSave(); if (cs.sound) sfx('crowd'); else bedStop();
});
