// Helicopters wandering the Vegas sky, usually in packs of 2 or 3. In holiday weeks they wear trim (HOL, js/holidays.js):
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

function chopper(t) {
  const trim = t && t.bulbs ? t.bulbs : ['#ff4fa0'];
  const lights = t && !t.quiet
    ? [[18, 33], [28, 34], [38, 35], [50, 44], [60, 50], [72, 52], [84, 51], [96, 46]]
        .map(([x, y], i) => `<circle class="hl-bulb" style="animation-delay:-${i * .17}s" cx="${x}" cy="${y}" r="2.8" fill="${trim[i % trim.length]}"/>`).join('') : '';
  return '<svg viewBox="0 -18 130 86">'
    + L('M52 58H98Q104 58 107 53M62 50L58 58M86 50L90 58', '#6ff', 2.5)
    + P('M52 27L8 30V35L52 43Z', '#2a1b55', 'stroke="#6ff" stroke-width="1.5"') + P('M6 33L2 16H11L18 32Z', trim[0])
    + P('M44 36Q46 21 72 21Q106 23 108 40Q106 52 80 52H62Q46 50 44 36Z', '#2a1b55', 'stroke="#6ff" stroke-width="2"')
    + P('M84 24Q103 28 105 40H84Z', '#cfe9ff') + L('M47 40H82', trim[0], 5) + lights
    + L('M72 22V13', '#9ff', 4)
    + '<g class="hl-rotor">' + L('M22 13H122', '#dff', 3) + '</g>'
    + '<g class="hl-tail">' + L('M10 22V44M-1 33H21', '#dff', 2) + '</g>'
    + (t && HATS[t.key] ? `<g transform="translate(72 12)">${HATS[t.key]}</g>` : '')
    + (t && t.key === 'christmas' ? C(109, 40, 4.5, '#ff2a1f') : '')
    + '</svg>';
}

const css = document.createElement('style');
css.textContent = `#choppers{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:6}
.hl-pack{position:absolute;left:0;top:0;will-change:transform}
.hl-one{position:absolute;width:104px;animation:hl-bob 2.4s ease-in-out infinite alternate}
.hl-one svg{display:block;width:100%;overflow:visible;filter:drop-shadow(0 0 6px #ff4fa0aa)}
.hl-left svg{transform:scaleX(-1)}
.hl-upside svg{transform:scaleY(-1)}.hl-left.hl-upside svg{transform:scale(-1)}
.hl-rotor{transform-origin:72px 13px;animation:hl-rotor .16s linear infinite}
.hl-tail{transform-origin:10px 33px;animation:hl-spin .25s linear infinite}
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
function launch() {
  const size = Math.random() < .1 ? 1 : Math.random() < .5 ? 2 : 3;   // nearly always a pack
  const right = Math.random() < .5;
  const scale = innerWidth < 600 ? .6 : rnd(.75, 1);
  const width = size * 105;
  const pack = document.createElement('div');
  pack.className = 'hl-pack';
  for (let i = 0; i < size; i++) {   // the leader is in front; the others hang back, above and below
    const t = themes.length ? themes[i % themes.length] : null;
    const back = i * rnd(85, 105), y = i === 0 ? 0 : (i === 1 ? -1 : 1) * rnd(34, 56);
    const one = document.createElement('div');
    one.className = 'hl-one' + (right ? '' : ' hl-left') + (t && t.key === 'aprilfools' ? ' hl-upside' : '');
    one.style.cssText = `left:${right ? width - 105 - back : back}px;top:${y}px;animation-delay:-${rnd(0, 2.4)}s`;
    one.innerHTML = chopper(t);
    pack.appendChild(one);
  }
  pack.style.width = width + 'px';
  pack.style.transformOrigin = '0 0';
  air.appendChild(pack);
  const y0 = rnd(.08, .6) * innerHeight, y1 = y0 + rnd(-.15, .15) * innerHeight;
  const off = width * scale + 60;
  const x0 = right ? -off : innerWidth + 60, x1 = right ? innerWidth + 60 : -off;
  pack.animate([
    {transform: `translate(${x0}px,${y0}px) scale(${scale})`},
    {transform: `translate(${(x0 + x1) / 2}px,${(y0 + y1) / 2 + rnd(-60, 60)}px) scale(${scale})`},
    {transform: `translate(${x1}px,${y1}px) scale(${scale})`},
  ], {duration: (innerWidth + off) / (HOL.main && HOL.main.quiet ? 70 : rnd(100, 170)) * 1000, fill: 'both'})
    .onfinish = () => pack.remove();
}
(function next(wait) {
  setTimeout(() => {
    if (!document.hidden && air.childElementCount < 2) launch();
    next(rnd(12000, 35000));
  }, wait);
})(rnd(1500, 4000));
})();
