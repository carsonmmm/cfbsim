/* ===================== APPEARANCE: per-device display preferences ===================== */
// Theme, light/dark, navigation layout, animation and text size belong to the device, not to a
// career, so they live in their own storage key and survive switching save slots.
const PREFS_KEY = 'mfad-prefs';
const SKINS = {
  classic: { label: 'Classic', desc: 'Navy and gold with bold condensed headlines. Takes on your school\'s colors in AD mode.', fonts: 'Big+Shoulders+Display:wght@600;700;800;900&family=Public+Sans:wght@400;500;600;700' },
  broadcast: { label: 'Game Day Broadcast', desc: 'TV-style graphics: slanted type, a scorebug header and a news ticker.', fonts: 'Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,600;1,700;1,800&family=Barlow:wght@400;500;600;700' },
  gazette: { label: 'Front Office Gazette', desc: 'The sports section: serif headlines, ruled columns and newsprint.', fonts: 'Playfair+Display:wght@700;800;900&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400' },
  scoreboard: { label: 'Stadium Scoreboard', desc: 'Retro stadium: color blocks, pennant tabs and glowing scoreboard numbers.', fonts: 'Graduate&family=Zilla+Slab:wght@400;500;600;700&family=Share+Tech+Mono' },
  dashboard: { label: 'Front Office Dashboard', desc: 'A clean management app: soft cards, calm colors, easy to scan.', fonts: 'Poppins:wght@500;600;700&family=Inter:wght@400;500;600;700' },
  chalk: { label: 'Chalkboard Playbook', desc: 'Chalk on a green board, hand-drawn boxes and dashed lines. Light mode is a whiteboard.', fonts: 'Cabin+Sketch:wght@400;700&family=Patrick+Hand' },
  turf: { label: 'Turf', desc: 'Grass stripes, white yard lines and stencil numbers. Dark is a night game, light is a day game.', fonts: 'Saira+Stencil+One&family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600;700' },
  film: { label: 'Film Room', desc: 'A dark film-study room: tape strips, timecode numbers and orange highlights.', fonts: 'Oswald:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600' },
  locker: { label: 'Locker Room', desc: 'Gunmetal lockers and stenciled plates. Light mode is brushed steel.', fonts: 'Black+Ops+One&family=Roboto+Condensed:wght@400;500;600;700' },
  program: { label: 'Vintage Program', desc: 'A 1950s game-day program: cream paper, red and navy ink, slab headlines.', fonts: 'Alfa+Slab+One&family=Oswald:wght@500;600&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400' },
  arcade: { label: 'Arcade', desc: 'Pixel headings, chunky borders and scanlines in bright retro colors.', fonts: 'Press+Start+2P&family=VT323' },
};
const PREF_DEFAULTS = { skin: 'classic', mode: 'auto', nav: 'top', side: 'shown', anim: 'auto', size: 'normal', liveSpeed: 1, callPlays: false, field: 'on', playClock: 'off', keys: 'on', cb: 'off', compact: 'off', seen: 0 };
const PREF_CHOICES = { skin: Object.keys(SKINS), mode: ['auto', 'light', 'dark'], nav: ['top', 'side'], side: ['shown', 'hidden'], anim: ['auto', 'on', 'off'], size: ['normal', 'large'], liveSpeed: [1, 2, 3], callPlays: [false, true], field: ['on', 'off'], playClock: ['off', 'on'], cb: ['off', 'on'], compact: ['off', 'on'], keys: ['on', 'off'] };
function loadPrefs() {
  let p = {}; try { p = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {}; } catch (e) { p = {}; }
  const out = Object.assign({}, PREF_DEFAULTS);
  Object.keys(PREF_CHOICES).forEach(k => { if (PREF_CHOICES[k].includes(p[k])) out[k] = p[k]; });
  out.seen = +p.seen || 0; return out;
}
let prefs = loadPrefs();
function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) { } }
function setPref(k, v) {
  if (!(k in PREF_CHOICES)) return false;
  const val = PREF_CHOICES[k].find(x => String(x) === String(v)); if (val === undefined) return false;
  prefs[k] = val; savePrefs(); applyPrefs(); return true;
}
const mq = q => (window.matchMedia ? window.matchMedia(q) : { matches: false, addEventListener() { } });
const MQ_DARK = mq('(prefers-color-scheme: dark)'), MQ_MOTION = mq('(prefers-reduced-motion: reduce)');
function resolvedMode() { return prefs.mode === 'auto' ? (MQ_DARK.matches ? 'dark' : 'light') : prefs.mode; }
function motionOn() { return prefs.anim === 'on' || (prefs.anim === 'auto' && !MQ_MOTION.matches); }
function applyPrefs() {
  const r = document.documentElement; const d = r.dataset;
  d.skin = prefs.skin; d.mode = resolvedMode(); d.nav = prefs.nav; d.side = prefs.side; d.size = prefs.size; d.cb = prefs.cb; d.compact = prefs.compact;
  r.classList.toggle('fx', motionOn());
  const link = document.getElementById('fontlink');
  const href = 'https://fonts.googleapis.com/css2?family=' + SKINS[prefs.skin].fonts + '&display=swap';
  if (link && link.getAttribute('href') !== href) link.setAttribute('href', href);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', getComputedStyle(r).getPropertyValue('--band').trim() || '#0A1424');
}
[MQ_DARK, MQ_MOTION].forEach(m => m.addEventListener && m.addEventListener('change', () => { applyPrefs(); if (typeof render === 'function' && typeof state !== 'undefined' && state) render(); }));

