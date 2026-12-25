// Made-up flyers: flamingos all year, plus something for the holiday. They are scenery, never counted or listed as aircraft.
// Preview with ?holiday=christmas (or any key in SHOW) on either copy.
const DAY = 864e5
function holiday() { // the public page already knows (window.HOL); at home, the same main dates
  const q = new URLSearchParams(location.search).get('holiday'); if (q) return q
  if (window.HOL) return window.HOL.main?.key
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date()).split('-').map(Number), t = Date.UTC(y, m - 1, d)
  const near = (mm, dd, before = 7, after = 1) => t >= Date.UTC(y, mm - 1, dd) - before * DAY && t <= Date.UTC(y, mm - 1, dd) + after * DAY
  const turkeyDay = 22 + (11 - new Date(Date.UTC(y, 10, 1)).getUTCDay()) % 7
  return near(12, 25) ? 'christmas' : near(12, 31) || near(1, 1, 7, 1) ? 'newyear' : near(10, 31, 9) ? 'halloween' : near(11, turkeyDay) ? 'thanksgiving' : near(7, 4) ? 'july4' : near(2, 14) ? 'valentine' : near(3, 17) ? 'stpatrick' : undefined
}

export default function flyers(X, scene, { gy, at, cam }) {
  const mats = {}, lam = c => mats[c] ??= new X.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .6, side: X.DoubleSide })
  const add = (g, geo, c, x = 0, y = 0, z = 0) => { const m = new X.Mesh(geo, lam(c)); m.position.set(x, y, z); g.add(m); return m }
  const ball = (g, c, r, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = add(g, new X.SphereGeometry(r, 10, 8), c, x, y, z); m.scale.set(sx, sy, sz); return m }
  const box = (g, c, w, h, d, x, y, z) => add(g, new X.BoxGeometry(w, h, d), c, x, y, z)
  const rod = (g, c, a, b, r = .025) => { const v = new X.Vector3(...b).sub(new X.Vector3(...a)), m = add(g, new X.CylinderGeometry(r, r, v.length(), 6), c, ...a); m.position.addScaledVector(v, .5); m.quaternion.setFromUnitVectors(new X.Vector3(0, 1, 0), v.normalize()); return m }
  const wing = (g, side, c, tip, span, z = 0) => { const w = new X.Group(); w.position.set(.08 * side, .04, z); box(w, c, span, .02, .2, side * span / 2, 0, 0); box(w, tip, span * .4, .018, .13, side * span * 1.15, 0, .03); g.add(w); return w }

  // every model faces -z and is about one unit long
  function flamingo() {
    const g = new X.Group(), pink = '#ff6f9c'; ball(g, pink, .16, 0, 0, .02, .85, .8, 1.6)
    let prev = [0, .03, -.2]; for (const p of [[0, .13, -.34], [0, .11, -.46], [0, .14, -.57]]) { rod(g, pink, prev, p, .035); prev = p }
    ball(g, pink, .06, 0, .15, -.6); rod(g, '#ffe3c2', [0, .14, -.64], [0, .1, -.71], .025); rod(g, '#17131a', [0, .1, -.71], [0, .06, -.74], .018)
    for (const x of [-.04, .04]) rod(g, '#e0567f', [x, -.06, .18], [x, -.1, .68], .012)
    g.userData.wings = [-1, 1].map(s => wing(g, s, pink, '#c2305f', .38)); return g
  }
  function deer(red) {
    const g = new X.Group(), fur = '#a8692f'; ball(g, fur, .12, 0, 0, 0, .8, .85, 1.5); rod(g, fur, [0, .03, -.13], [0, .17, -.23], .045); ball(g, fur, .07, 0, .2, -.26, .9, .9, 1.3); ball(g, red ? '#ff2b2b' : '#3a2416', red ? .038 : .025, 0, .2, -.35)
    for (const s of [-1, 1]) { rod(g, '#f0dcae', [s * .03, .25, -.24], [s * .12, .4, -.2], .012); rod(g, '#f0dcae', [s * .08, .33, -.22], [s * .09, .4, -.29], .01)
      for (const [z, dz] of [[-.11, -.12], [.11, .12]]) rod(g, fur, [s * .05, -.06, z], [s * .06, -.22, z + dz], .018) }
    return g
  }
  function sleigh() {
    const g = new X.Group(), team = []
    box(g, '#c4122f', .36, .2, .46, 0, -.02, .05); box(g, '#c4122f', .36, .2, .07, 0, .12, .29); box(g, '#ffd54a', .38, .025, .5, 0, .09, .04)
    for (const x of [-.2, .2]) { rod(g, '#ffd54a', [x, -.19, -.28], [x, -.19, .3], .02); rod(g, '#ffd54a', [x, -.19, -.28], [x, -.08, -.38], .02); rod(g, '#ffd54a', [x, -.19, .05], [x, -.08, .05], .015) }
    ball(g, '#d81e3a', .11, 0, .18, .08); ball(g, '#f2c7a5', .065, 0, .33, .07); ball(g, '#fff', .055, 0, .29, .02); add(g, new X.ConeGeometry(.06, .14, 8), '#d81e3a', 0, .43, .08); ball(g, '#fff', .025, 0, .5, .08); ball(g, '#2f7d46', .11, .04, .16, .25)
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const d = deer(i === 3 && s === -1); d.position.set(s * .17, .02, -.75 - i * .55); g.add(d); team.push(d) }
    for (const x of [-.17, .17]) rod(g, '#5a3a20', [x, .03, -.2], [x, .03, -2.4], .007)
    g.userData.team = team; return g
  }
  function witch() {
    const g = new X.Group(); rod(g, '#8a5a2a', [0, -.08, -.5], [0, -.08, .45], .02); const b = add(g, new X.ConeGeometry(.11, .28, 8), '#d8a63c', 0, -.08, .55); b.rotation.x = -Math.PI / 2
    const robe = add(g, new X.ConeGeometry(.15, .36, 8), '#4a1a8a', 0, .08, .05); robe.rotation.x = .25; ball(g, '#7ed957', .08, 0, .31, -.01); add(g, new X.CylinderGeometry(.14, .14, .015, 14), '#15101f', 0, .37, 0); add(g, new X.ConeGeometry(.075, .24, 10), '#15101f', 0, .49, 0); return g
  }
  function ghost() {
    const g = new X.Group(); ball(g, '#f4f6ff', .18, 0, .1, 0); add(g, new X.CylinderGeometry(.18, .22, .3, 12, 1, true), '#f4f6ff', 0, -.05, 0)
    for (const x of [-.06, .06]) ball(g, '#15101f', .032, x, .14, -.17); ball(g, '#15101f', .035, 0, .04, -.18, 1, 1.4, 1); return g
  }
  function bat() { const g = new X.Group(); ball(g, '#2a2036', .09, 0, 0, 0, 1, 1, 1.4); for (const x of [-.04, .04]) add(g, new X.ConeGeometry(.025, .08, 4), '#2a2036', x, .1, -.07); g.userData.wings = [-1, 1].map(s => wing(g, s, '#3d2b55', '#3d2b55', .3)); return g }
  function balloon(c, basket = '#8a5a2a') { const g = new X.Group(); ball(g, c, .34, 0, .42, 0, 1, 1.15, 1); for (const x of [-.09, .09]) rod(g, '#ddd', [x * 2, .14, 0], [x, -.16, 0], .006); box(g, basket, .2, .14, .2, 0, -.23, 0); return g }
  function turkey() {
    const g = new X.Group(); ball(g, '#6b3a1a', .2, 0, 0, 0, 1, .95, 1.2); ['#8a4a1f', '#d8701f', '#e8b02a', '#b83a1f', '#7a3a14'].forEach((c, i) => { const a = (i - 2) * .45; const f = ball(g, c, .12, Math.sin(a) * .3, .08 + Math.cos(a) * .3, .2, .7, 1.7, .25); f.rotation.z = -a })
    rod(g, '#6b3a1a', [0, .08, -.18], [0, .28, -.28], .04); ball(g, '#b9785a', .065, 0, .31, -.29); ball(g, '#d81e3a', .03, 0, .24, -.34, 1, 1.8, 1); add(g, new X.ConeGeometry(.025, .08, 6), '#ffc23a', 0, .31, -.37).rotation.x = -Math.PI / 2
    g.userData.wings = [-1, 1].map(s => wing(g, s, '#8a4a1f', '#d8701f', .3)); return g
  }
  function heart() { const g = new X.Group(); for (const s of [-1, 1]) { ball(g, '#ff3d7f', .17, s * .12, .1, 0); const c = add(g, new X.CylinderGeometry(.17, .002, .36, 12), '#ff3d7f', s * .07, -.11, 0); c.rotation.z = s * .5 } return g }
  function clover() { const g = new X.Group(); for (const [x, y] of [[-.13, .1], [.13, .1], [0, -.13]]) ball(g, '#2fbf5f', .15, x, y, 0, 1, 1, .3); rod(g, '#1c7a3c', [0, 0, 0], [.12, -.38, 0]); return g }
  function firework(c) { const p = [], g = new X.Group(); for (let i = 0; i < 90; i++) { const y = 1 - 2 * (i + .5) / 90, k = Math.sqrt(1 - y * y), a = i * 2.39996; p.push(Math.cos(a) * k, y, Math.sin(a) * k) } const geo = new X.BufferGeometry(); geo.setAttribute('position', new X.Float32BufferAttribute(p, 3))
    g.add(new X.Points(geo, new X.PointsMaterial({ color: c, size: 2.5, sizeAttenuation: false, transparent: true, depthWrite: false }))); return g }

  const [cx, cz] = at(36.114, -115.172), floor = gy(cx, cz), movers = []
  // circle the Strip: r km out, h units up, lap seconds; start = where on the circle
  const loop = (obj, { r, h, lap, start = 0, label, size = 1, burst }) => { scene.add(obj); movers.push({ obj, r, h, lap, start, label, size, burst }) }
  // flamingos in a V, always
  for (let i = 0; i < 7; i++) { const row = Math.ceil(i / 2), s = i % 2 ? 1 : -1; loop(flamingo(), { r: 1.2 + s * row * .12, h: .75 - row * .016, lap: 140, start: -row * .11, label: i ? '' : 'Flamingos', size: .9 }) }
  loop(flamingo(), { r: .8, h: .55, lap: -95, start: 2, size: .8 })
  const SHOW = {
    christmas: () => loop(sleigh(), { r: 1.7, h: 1.0, lap: 80, start: 1.5, label: 'Santa · not on radar', size: 1.3 }),
    halloween: () => { loop(witch(), { r: 2.3, h: 1.1, lap: 90, label: 'Witch', size: 1.3 }); for (let i = 0; i < 4; i++) loop(ghost(), { r: 1 + i * .45, h: .6 + i * .13, lap: -(150 + i * 20), start: i * 1.7 }); for (let i = 0; i < 9; i++) loop(bat(), { r: 1.3 + (i % 3) * .2, h: .9 + (i % 4) * .08, lap: 55 + i, start: i * .09, size: .55 }) },
    thanksgiving: () => { for (let i = 0; i < 3; i++) loop(turkey(), { r: 2.2 + i * .25, h: .8 + i * .1, lap: 130, start: 3 - i * .2, label: i ? '' : 'Turkeys on the run' }) },
    valentine: () => { for (let i = 0; i < 8; i++) loop(heart(), { r: .7 + i * .25, h: .6 + (i % 3) * .2, lap: (i % 2 ? -1 : 1) * 200, start: i }) },
    stpatrick: () => { for (let i = 0; i < 8; i++) loop(clover(), { r: .7 + i * .25, h: .6 + (i % 3) * .2, lap: (i % 2 ? -1 : 1) * 200, start: i }) },
    easter: () => ['#ffc4dd', '#b8f0d8', '#fff0a8', '#cdb8ff'].forEach((c, i) => loop(balloon(c), { r: 1 + i * .5, h: .7 + i * .1, lap: 320, start: i * 1.6, size: 1.2 })),
    july4: () => ['#ff3b4f', '#ffffff', '#4a8fff', '#ff3b4f', '#4a8fff'].forEach((c, i) => loop(firework(c), { r: .3 + i * .35, h: .7 + (i % 3) * .2, lap: 1e9, start: i * 1.3, burst: i * .57 })),
    newyear: () => ['#ffd54a', '#ff4fa0', '#6ff', '#b9ff6a', '#c9a0ff'].forEach((c, i) => loop(firework(c), { r: .3 + i * .35, h: .7 + (i % 3) * .2, lap: 1e9, start: i * 1.3, burst: i * .57 })),
  }
  SHOW[holiday()]?.()

  // New Year's Eve: rockets from the roofs of eight resorts at midnight, Vegas time. Our own show, not a copy of the real one. Preview ?nye
  const ROOFS = [[36.1024, -115.1702, 90], [36.1071, -115.1768, 180], [36.1100, -115.1712, 120], [36.1163, -115.1750, 130], [36.1247, -115.1721, 115], [36.1215, -115.1697, 145], [36.1345, -115.1665, 205], [36.14742, -115.1555, 350]]
  const PT = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' })
  const preview = new URLSearchParams(location.search).has('nye'), N = 120, shots = [], sign = document.createElement('div'); sign.id = 'nye'; sign.className = 'p'; sign.hidden = true; document.body.append(sign)
  const phase = () => { if (preview) return { show: true }
    const p = Object.fromEntries(PT.formatToParts(new Date()).map(x => [x.type, +x.value]))
    if (p.month === 12 && p.day === 31 && p.hour === 23 && p.minute >= 50) return { left: 3600 - p.minute * 60 - p.second }
    return p.month === 1 && p.day === 1 && p.hour === 0 && p.minute < 8 ? { show: true } : {} }
  let now = {}, checked = -1e9
  function rockets(s) {
    if (!shots.length) ROOFS.forEach(([la, lo, m], i) => { for (let k = 0; k < 2; k++) { const geo = new X.BufferGeometry(); geo.setAttribute('position', new X.BufferAttribute(new Float32Array(N * 3), 3))
      const o = new X.Points(geo, new X.PointsMaterial({ color: ['#ffd54a', '#ff4fa0', '#66ffff', '#b9ff6a', '#c9a0ff', '#ffffff'][(i + k * 3) % 6], size: 3, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false })); o.frustumCulled = false
      const [x, z] = at(la, lo); scene.add(o); shots.push({ o, x, z, y: gy(x, z) + m / 500, offset: i * .37 + k * 1.3, rise: .25 + ((i * 7 + k * 5) % 4) * .07 }) } })
    for (const f of shots) {
      const u = (s / 2.6 + f.offset) % 1, p = f.o.geometry.attributes.position, burst = u > .3, v = burst ? (u - .3) / .7 : u / .3, r = .22 * Math.sqrt(v)
      for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, k = Math.sqrt(1 - y * y), a = i * 2.39996
        if (burst) p.setXYZ(i, f.x + Math.cos(a) * k * r, f.y + f.rise + y * r - .12 * v * v, f.z + Math.sin(a) * k * r); else p.setXYZ(i, f.x, f.y + f.rise * v - (i % 12) * .006, f.z) }
      p.needsUpdate = true; f.o.material.opacity = burst ? 1 - v * v : .9; f.o.visible = true
    }
  }

  const labels = []
  return {
    labels, movers,
    update(ms) {
      const s = ms / 1000; labels.length = 0
      if (ms - checked > 500) { checked = ms; now = phase(); sign.hidden = !(now.left || (now.show && !preview))
        if (!sign.hidden) sign.textContent = now.left ? `Midnight in ${Math.floor(now.left / 60)}:${String(now.left % 60).padStart(2, '0')}` : '🎆 Happy New Year from Vegas 🎆' }
      if (now.show) rockets(s); else for (const f of shots) f.o.visible = false
      for (const m of movers) {
        const a = m.start + Date.now() / 1000 % (Math.abs(m.lap) * 1000) / m.lap * 6.283185, o = m.obj
        o.position.set(cx + Math.cos(a) * m.r, floor + m.h + Math.sin(s * 1.3 + m.start * 7) * .012, cz + Math.sin(a) * m.r)
        const d = cam.position.distanceTo(o.position)
        if (m.burst !== undefined) { const u = (s / 2.6 + m.burst) % 1; o.scale.setScalar(.03 + .3 * Math.sqrt(u)); o.children[0].material.opacity = 1 - u * u; continue }
        o.rotation.y = m.lap > 0 ? Math.PI - a : -a
        o.scale.setScalar(Math.max(.09, Math.min(d * .045, .3)) * m.size)
        o.userData.wings?.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.sin(s * (o.userData.wings.length && m.size < .6 ? 14 : 6) + m.start * 9) * .5 })
        o.userData.team?.forEach((t, i) => { t.position.y = .02 + Math.sin(s * 4 - (i >> 1) * .9) * .05 })
        if (m.label) labels.push([m.label, o.position])
      }
    },
  }
}
