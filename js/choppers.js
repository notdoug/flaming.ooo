// Helicopters crossing the skyline banner, usually in packs of 2 or 3, and never while the plane is up (js/city.js waits
// for them in turn). In holiday weeks they wear trim (HOL, js/holidays.js):
// preview with ?holiday=christmas. When two holidays overlap, the pack mixes them. Grounded for reduced motion (calm, js/fx.js).
'use strict';
(()=>{
if (calm) return;
const rnd = (a, b) => a + Math.random() * (b - a);
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const L = (d, s, w) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const flag = L('M0 0V-26', '#c9ced6', 2) + P('M0-26H26V-10H0Z', '#fff') + L('M1-23H25M1-18H25M1-13H25', '#d81e3a', 2.5) + P('M0-26H12V-17H0Z', '#2a5bd7');
// What sits on the rotor hub. Drawn upward from (0,0).
const HATS = {
  christmas: P('M-15-2Q-8-28 12-24Q24-20 22-6Q14-18 8-15L15-2Z', '#d81e3a') + L('M-15-2H15', '#fff', 6) + C(22, -6, 4.5, '#fff'),
  newyear: P('M-12 0L0-28L12 0Z', '#ffd54a') + L('M-8-9L6-14M-10-3L9-8', '#ff4fa0', 3) + C(0, -28, 4, '#66ffff'),
  lunar: L('M0 0V-6', '#ffd54a', 2) + '<ellipse cy="-16" rx="13" ry="10" fill="#e8222a"/>' + L('M-6-26H6M-6-6H6', '#ffd54a', 3.5) + L('M0-25V-7', '#ffd54a', 1.5),
  mardigras: P('M-12 0Q-26-6-22-20Q-10-16-5-6Z', '#8a2be2') + P('M-7-2Q-6-26 4-30Q4-14 8-2Z', '#ffc400') + P('M5 0Q10-18 24-18Q22-4 12 0Z', '#1aa35a') + C(-22, -20, 3, '#ffd54a') + C(4, -30, 3, '#ffd54a') + C(24, -18, 3, '#ffd54a'),
  valentine: P('M0 0C-24-14-16-32 0-20C16-32 24-14 0 0Z', '#ff2e83'),
  stpatrick: P('M-10-2L-9-22H9L10-2Z', '#1aa35a') + L('M-17-1H17', '#1aa35a', 5) + L('M-10-7H10', '#111', 5) + P('M-3-10H3V-4H-3Z', '#ffd54a'),
  easter: '<g fill="#fff"><ellipse cx="-7" cy="-15" rx="5" ry="15" transform="rotate(-12 -7 -15)"/><ellipse cx="7" cy="-15" rx="5" ry="15" transform="rotate(12 7 -15)"/></g>' + L('M-6-8L-9-23M6-8L9-23', '#ff9fc4', 3.5),
  aprilfools: L('M0 0V-18', '#c9ced6', 2) + P('M0-18L-16-26V-12ZM0-18L16-10V-24Z', '#ff8a1f') + C(0, -18, 3, '#7dff4a'),
  cinco: '<ellipse cy="-3" rx="24" ry="5" fill="#e8b02a"/>' + P('M-9-4Q-7-26 0-26Q7-26 9-4Z', '#e8b02a') + L('M-8-8H8', '#d81e3a', 4) + L('M-20-3H20', '#1aa35a', 2),
  memorial: flag,
  flamingoday: L('M-4 0C-16-10-14-26 0-24', '#ff7aa2', 6) + C(2, -23, 7, '#ff7aa2') + P('M7-27L19-21L16-13L12-20L7-19Z', '#ffd2c4') + P('M16-13L19-21L13-20Z', '#111') + C(3, -25, 1.6, '#111'),
  july4: P('M-9-2L-11-26H11L9-2Z', '#fff') + L('M-6-23V-7M1-23V-7M7-23V-7', '#d81e3a', 3) + L('M-16-1H16', '#2a5bd7', 5) + P('M-10-10H10V-3H-10Z', '#2a5bd7') + C(0, -6.5, 2.5, '#fff'),
  laborday: P('M-15-1Q-15-20 0-20Q15-20 15-1Z', '#ffd54a') + L('M-19 0H19', '#ffd54a', 4) + L('M0-20V-8', '#e8a21a', 4),
  halloween: P('M-10-2L2-30L14-27L6-22L10-2Z', '#17101f', 'stroke="#c9a0ff" stroke-width="1.5"') + L('M-20 0H20', '#17101f', 5) + L('M-9-6H9', '#ff8a1f', 4),
  veterans: flag,
  thanksgiving: P('M-13-2L-9-22H9L13-2Z', '#2a2018', 'stroke="#c9a06a" stroke-width="1.5"') + L('M-20-1H20', '#2a2018', 5) + L('M-11-8H11', '#b83a1f', 4) + P('M-4-11H4V-5H-4Z', '#ffd54a'),
  hanukkah: L('M0-26V-20', '#ffd54a', 3) + P('M-10-20H10V-8L0 0L-10-8Z', '#4a8fff', 'stroke="#fff" stroke-width="1.5"') + L('M-4-17H3V-10H-4M3-17V-10', '#fff', 2),
};

const VB = '0 -18 130 86';
// a drawing for Art.mount: still parts get light on them, .live parts (rotor, tail, bulbs) keep moving
function chopper(t) {
  const trim = (t && t.bulbs ? t.bulbs : ['#ff4fa0']).map(c => c.length === 4 ? '#' + [1, 2, 3].map(i => c[i] + c[i]).join('') : c), quiet = t && t.quiet;
  const lights = t && !quiet
    ? [[18, 33], [28, 34], [38, 35], [50, 45], [60, 50], [72, 52], [84, 51], [96, 47]]
        .map(([x, y], i) => `<g class="live hl-bulb" style="animation-delay:-${i * .17}s">${C(x, y, 4.6, trim[i % trim.length] + '55')}${C(x, y, 2.2, trim[i % trim.length])}${C(x - .6, y - .7, .7, '#fff')}</g>`).join('') : '';
  const bubble = 'M80 23Q102 25 108 41Q104 47 96 49H80Q77 36 80 23Z';
  return L('M50 60H100Q107 60 109 54', '#aeb6c6', 3) + L('M62 50L58 60M88 50L93 60', '#7c8598', 2.4)
    + P('M54 25L8 29.500V35L54 44Z', '#3a2378') + L('M12 31.500L52 28', '#ffffff55', 1.2) + P('M4 35L0 15H10L19 32Z', trim[0]) + P('M10 35L4 44H12L20 36Z', trim[0])
    + P('M42 36Q45 20 70 20Q104 22 108 41Q105 52 80 53H62Q45 50 42 36Z', '#3a2378') + P('M43 39Q60 45 80 43V48Q58 50 45 43Z', trim[0])
    + P('M55 27H72V38H54Z', '#120d26') + P('M55 27H72V38H54Z', 'url(#glass)') + L('M76 23V51', '#0005', 1)
    + P(bubble, '#120d26') + `§88,51,.13,${quiet ? '-' : 'auto'},79:22:28:27§` + P(bubble, 'url(#glass)', 'stroke="#d7dce6" stroke-width="1"')
    + P('M60 20Q62 14 72 14Q84 14 86 21Z', '#54389c') + L('M72 16V11', '#c3cad3', 4)
    + `<g class="live"><ellipse cx="72" cy="11" rx="52" ry="3.600" fill="#dfeaff" opacity=".2"/><g class="hl-rotor">${L('M20 11H124', '#eef4ff', 2.2)}</g></g>`
    + `<g class="live"><circle cx="10" cy="32" r="12" fill="#dfeaff" opacity=".18"/><g class="hl-tail">${L('M10 21V43M-1 32H21', '#eef4ff', 1.6)}</g></g>`
    + (t && HATS[t.key] ? `<g transform="translate(72 12)">${HATS[t.key]}</g>` : '')
    + lights + `<g class="live hl-bulb">${C(4, 14, 3.5, '#ff2a1f66')}${C(4, 14, 1.6, '#ff5a4a')}</g>`
    + (t && t.key === 'christmas' ? '<g class="twinkle">' + C(110, 42, 8, '#ff2a1f55') + C(110, 42, 4.2, '#ff2a1f') + C(108.8, 40.6, 1.3, '#fff') + '</g>' : '');
}
if (window.RIDES) RIDES.HELI = t => [VB, chopper(t)];

const css = document.createElement('style');
css.textContent = `#choppers{position:absolute;left:0;right:0;top:0;overflow:hidden;pointer-events:none;z-index:6}
.hl-pack{position:absolute;left:0;top:0;will-change:transform}
.hl-one{position:absolute;width:104px;animation:hl-bob 2.4s ease-in-out infinite alternate}
.hl-left>svg{transform:scaleX(-1)}
.hl-upside>svg{transform:scaleY(-1)}.hl-left.hl-upside>svg{transform:scale(-1)}
.hl-rotor{transform-origin:72px 11px;animation:hl-rotor .16s linear infinite}
.hl-tail{transform-origin:10px 32px;animation:hl-spin .25s linear infinite}
.hl-bulb{animation:hl-blink 1.1s steps(2,jump-none) infinite}
@keyframes hl-bob{from{translate:0 -5px;rotate:-1.5deg}to{translate:0 6px;rotate:2.5deg}}
@keyframes hl-rotor{50%{transform:scaleX(.12)}}
@keyframes hl-spin{to{transform:rotate(360deg)}}
@keyframes hl-blink{50%{opacity:.25}}`;
document.head.appendChild(css);
const air = document.createElement('div');
air.id = 'choppers';
air.setAttribute('aria-hidden', 'true');
document.body.appendChild(air);

// a quiet day leads: then only its own flag flies
const themes = HOL.main ? (HOL.main.quiet ? [HOL.main] : [HOL.main, ...HOL.extras.filter(t => !t.quiet)]) : [];
async function launch() {
  const size = Math.random() < .1 ? 1 : Math.random() < .5 ? 2 : 3;   // nearly always a pack
  const right = Math.random() < .5;
  const banner = document.querySelector('.sky').getBoundingClientRect(), top = banner.top + scrollY, tall = banner.height;
  air.style.height = top + tall + 'px';
  const scale = Math.min(innerWidth < 600 ? .5 : rnd(.65, .85), tall / 150);
  const width = size * 105;
  const pack = document.createElement('div'), ready = [];
  pack.className = 'hl-pack';
  for (let i = 0; i < size; i++) {   // the leader is in front; the others hang back, above and below
    const t = themes.length ? themes[i % themes.length] : null;
    const back = i * rnd(85, 105), y = i === 0 ? 0 : (i === 1 ? -1 : 1) * rnd(16, 26);
    const one = document.createElement('div');
    one.className = 'hl-one' + (right ? '' : ' hl-left') + (t && t.key === 'aprilfools' ? ' hl-upside' : '');
    one.style.cssText = `left:${right ? width - 105 - back : back}px;top:${y}px;animation-delay:-${rnd(0, 2.4)}s`;
    ready.push(Art.mount(one, VB, chopper(t), {flip: !right}));
    pack.appendChild(one);
  }
  pack.style.width = width + 'px';
  pack.style.transformOrigin = '0 0';
  pack.style.visibility = 'hidden';
  air.appendChild(pack);
  try { await Promise.all(ready); } catch (e) { return pack.remove(); }
  pack.style.visibility = '';
  const low = Math.max(30 * scale, tall - 110 * scale), y0 = top + rnd(30 * scale, low), y1 = top + rnd(30 * scale, low);
  const off = width * scale + 60;
  const x0 = right ? -off : innerWidth + 60, x1 = right ? innerWidth + 60 : -off;
  const ms = (innerWidth + off) / (HOL.main && HOL.main.quiet ? 70 : rnd(100, 170)) * 1000;
  Sound.rotor(ms / 1000, right ? 1 : -1);
  pack.animate([
    {transform: `translate(${x0}px,${y0}px) scale(${scale})`},
    {transform: `translate(${(x0 + x1) / 2}px,${(y0 + y1) / 2}px) scale(${scale})`},
    {transform: `translate(${x1}px,${y1}px) scale(${scale})`},
  ], {duration: ms, fill: 'both'})
    .onfinish = () => pack.remove();
}
(function next(wait) {
  setTimeout(() => {
    // one pack at a time, and it lets the plane finish first
    if (document.hidden || air.childElementCount || document.querySelector('.plane')) return next(2000);
    launch();
    next(rnd(12000, 35000));
  }, wait);
})(innerWidth <= 600 ? 9000 : rnd(1500, 4000));
})();
