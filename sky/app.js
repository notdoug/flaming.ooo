// Vegas Sky, the 3D view. One clock T drives everything, so live and replay are the same code. Units: km, y up, north = -z. Doc: README.md
import * as X from './sky-lib.js'
import flyers from './flyers.js'
const $ = i => document.getElementById(i), Q = new URLSearchParams(location.search), TV = Q.has('tv'), PUB = window.SKY?.pub, EMBED = Q.has('embed'), PHONE = matchMedia('(pointer: coarse)').matches, UP = 2, FT = .0003048, DELAY = PUB ? 30 : 14, V3 = X.Vector3
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), get = async u => { const r = await fetch(u); if (!r.ok) throw Error(r.status); return r.json() }
const clamp = X.MathUtils.clamp, lerp = X.MathUtils.lerp, rad = Math.PI / 180
const KIND = { heli: ['#ff8fc0', 'Helicopter'], police: ['#6fb1ff', 'Police helicopter'], mil: ['#9bd06a', 'Military'], jet: ['#ffffff', 'Airliner'], biz: ['#ffd166', 'Private jet'], prop: ['#7fe0d0', 'Small plane'], other: ['#b9bec8', 'Aircraft'] }
if (TV) document.body.classList.add('tv')
const say = (t, ms = 5000) => { $('msg').textContent = t; $('msg').hidden = !t; clearTimeout(say.h); if (ms) say.h = setTimeout(() => { $('msg').hidden = true }, ms) }

// ---------- scene ----------
let ren; try { ren = new X.WebGLRenderer({ antialias: !TV && !EMBED, powerPreference: 'high-performance' }) } catch { say('This browser cannot show 3D graphics.', 0); throw Error('webgl') }
ren.setPixelRatio(Math.min(devicePixelRatio, TV || PHONE && EMBED ? 1 : EMBED || PHONE ? 1.5 : 2)); document.body.prepend(ren.domElement)
const scene = new X.Scene(), cam = new X.PerspectiveCamera(50, 1, .01, 900), ctl = new X.OrbitControls(cam, ren.domElement); scene.fog = new X.Fog('#9ab', 40, 190)
const size = () => { ren.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix() }; addEventListener('resize', size); size()
ctl.enableDamping = true; const hemi = new X.HemisphereLight('#bcd', '#765', 1), sun = new X.DirectionalLight('#fff', 2); scene.add(hemi, sun)
const [M, tb] = await Promise.all([get('map.json'), fetch('terrain.bin').then(r => r.arrayBuffer())]), G = new Int16Array(tb), N = M.n, ST = 2 * M.half / (N - 1)
const at = (la, lo) => [(lo - M.lon0) * M.klon, -(la - M.lat0) * M.klat], back = (x, z) => [M.lat0 - z / M.klat, M.lon0 + x / M.klon]
const metres = (x, z) => { const c = clamp((x + M.half) / ST, 0, N - 1.001), r = clamp((z + M.half) / ST, 0, N - 1.001), i = c | 0, j = r | 0, u = c - i, v = r - j; return lerp(lerp(G[j * N + i], G[j * N + i + 1], u), lerp(G[(j + 1) * N + i], G[(j + 1) * N + i + 1], u), v) }
const gy = (x, z) => metres(x, z) / 1000 * UP

{ // terrain, coloured by height and slope: valley floor, desert, rock, snow line
  const p = new Float32Array(N * N * 3), c = new Float32Array(N * N * 3), ix = [], col = new X.Color(), low = new X.Color('#c4bdb0'), des = new X.Color('#cda981'), red = new X.Color('#b8674a'), rock = new X.Color('#8a7a6e'), wat = new X.Color('#3c6f8c'), snow = new X.Color('#e8edf2')
  for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) {
    const k = r * N + q, x = q * ST - M.half, z = r * ST - M.half, h = G[k], sl = Math.hypot(G[k + (q < N - 1 ? 1 : 0)] - G[k - (q ? 1 : 0)], G[Math.min(N - 1, r + 1) * N + q] - G[Math.max(0, r - 1) * N + q]) / (ST * 2000)
    p.set([x, h / 1000 * UP, z], k * 3); col.copy(low).lerp(des, clamp((h - 620) / 300, 0, 1)).lerp(rock, clamp((h - 1300) / 900, 0, 1)).lerp(red, x < -14 && z > -16 && z < 22 && h > 1000 && h < 1700 ? .7 : 0).lerp(rock, clamp(sl * 1.6 - .2, 0, .8)).lerp(snow, clamp((h - 2700) / 300, 0, 1))
    if (h < 345 && sl < .02) col.copy(wat); c.set([col.r, col.g, col.b], k * 3)
    if (r < N - 1 && q < N - 1) ix.push(k, k + N, k + 1, k + 1, k + N, k + N + 1)
  }
  const g = new X.BufferGeometry(); g.setAttribute('position', new X.BufferAttribute(p, 3)); g.setAttribute('color', new X.BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new X.Mesh(g, new X.MeshLambertMaterial({ vertexColors: true })); m.name = 'ground'; scene.add(m)
}
const ground = scene.getObjectByName('ground')
const segs = (lines, col, dy) => { const p = []; for (const l of lines) for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], [bx, by] = l[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / .4)); for (let k = 0; k < n; k++) for (const u of [k / n, (k + 1) / n]) { const x = lerp(ax, bx, u), z = -lerp(ay, by, u); p.push(x, gy(x, z) + dy, z) } } const g = new X.BufferGeometry(); g.setAttribute('position', new X.Float32BufferAttribute(p, 3)); const o = new X.LineSegments(g, new X.LineBasicMaterial({ color: col })); scene.add(o); return o }
const road = segs(M.roads, '#5d564e', .03)
for (const r of M.runways) { const [a, b] = r.p, L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = -(a[1] + b[1]) / 2, m = new X.Mesh(new X.BoxGeometry(L, .006, Math.max(.05, r.w)), new X.MeshLambertMaterial({ color: '#5a5f68' })); m.position.set(x, Math.max(gy(a[0], -a[1]), gy(x, z), gy(b[0], -b[1])) + .015, z); m.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]); scene.add(m) }

const cityMat = new X.MeshLambertMaterial({ vertexColors: true, side: X.DoubleSide }), cityNight = { value: 0 }
cityMat.onBeforeCompile = s => { // floors and window bays on every wall; some windows light up after dark
  s.uniforms.night = cityNight
  s.vertexShader = 'attribute vec3 wall,glow;varying vec3 vW,vG;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=wall;vG=glow;')
  s.fragmentShader = 'uniform float night;varying vec3 vW,vG;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
    if (vW.y > 0.) { vec2 g = vec2(vW.x / .0055, vW.y / .0072), f = fract(g), id = floor(g), w = fwidth(g);
      float near = 1. - smoothstep(.3, .8, max(w.x, w.y)), glass = step(.18, f.x) * step(.3, f.y);
      outgoingLight *= 1. - .28 * mix(.55, glass, near);
      float on = step(.62, fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453));
      float lit = max(vG.r, max(vG.g, vG.b)), up = clamp(vW.y / max(vW.z, .001), 0., 1.);
      outgoingLight += night * diffuseColor.rgb * .32 * (1. - .6 * lit);
      outgoingLight += night * vG * mix(.62, .3, up);                                             // floodlights, strongest at the foot
      outgoingLight += night * vG * .9 * step(.05, vW.z) * step(vW.z - .0045, vW.y);               // the crown of a tower
      outgoingLight += night * mix(vec3(1., .72, .4), mix(vec3(1.), vG, .55), lit) * .75 * mix(.08, on * glass, near); }
    else outgoingLight += night * vG * .22;
    #include <opaque_fragment>`)
}
// each resort's own colour after dark: lat, lon, then the colours its buildings take
const LIT = [[36.0920, -115.1752, '#ffb21e'], [36.0988, -115.1755, '#ff2b3d', '#2f6bff', '#ffd23a'], [36.1022, -115.1745, '#ff5a36', '#3f8cff', '#ffc24a'], [36.1024, -115.1702, '#12d86a'], [36.1045, -115.1757, '#ffa23a'],
  [36.1071, -115.1768, '#7fb4ff'], [36.1097, -115.1741, '#9b4dff'], [36.1100, -115.1712, '#ff2fc0'], [36.1128, -115.1765, '#ffd08a'], [36.1122, -115.1706, '#ffb340'], [36.1142, -115.1710, '#ff7a2a'],
  [36.1163, -115.1750, '#b8ccff', '#dfe8ff'], [36.1150, -115.1718, '#ff3b6b'], [36.1162, -115.1707, '#ff1f86'], [36.1175, -115.1710, '#b05cff'], [36.1192, -115.1712, '#ff8a1e'], [36.1215, -115.1697, '#ffbe6a'], [36.1243, -115.1688, '#ffbe6a'],
  [36.1247, -115.1721, '#ff4a2a'], [36.1267, -115.1657, '#e8862a'], [36.1290, -115.1650, '#e8862a'], [36.1345, -115.1665, '#ff2424'], [36.1376, -115.1593, '#2f7bff'], [36.1372, -115.1640, '#ff4a6a'], [36.1424, -115.1566, '#ffac2a'],
  [36.1356, -115.1520, '#4ac8ff'], [36.1170, -115.1875, '#ff2a70', '#8a3cff'], [36.1143, -115.1945, '#1ee0c0'], [36.1700, -115.1454, '#ffc62a'], [36.1719, -115.1457, '#ff5a1a'],
  [36.1090, -115.1776, '#5aa0ff'], [36.1066, -115.1745, '#ffd08a'], [36.1284, -115.1727, '#ffc21e'], [36.1133, -115.1772, '#ffd08a'], [36.1117, -115.1773, '#ffd08a']]
const dist = (a, b, c, d) => { const h = Math.sin((c - a) * rad / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin((d - b) * rad / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)) }
{ // the Strip and downtown: real footprints, heights, stacked parts and roofs
  const p = [], c = [], w = [], gl = [], lamp = new X.Color(), col = new X.Color(), grey = new X.Color('#a9a49c'), tint = ['#c9b38c', '#b9bfc9', '#d8cdb8', '#a98d6a', '#9aa9ba', '#c9ab9c']
  const tri = (a, b, d, k, wa = [0, 0, 0], wb = [0, 0, 0], wd = [0, 0, 0]) => { p.push(...a, ...b, ...d); for (let i = 0; i < 3; i++) { c.push(col.r * k, col.g * k, col.b * k); gl.push(lamp.r, lamp.g, lamp.b) } w.push(...wa, ...wb, ...wd) }
  M.buildings.forEach(([top, low, roof, rh, hex, f], i) => {
    const cx = f.reduce((s, v) => s + v[0], 0) / f.length, cy = f.reduce((s, v) => s + v[1], 0) / f.length, y0 = gy(cx, -cy), H = m => y0 + m / 1000 * UP
    col.set(hex || tint[i % tint.length]); if (hex) col.lerp(grey, .3); const eave = top - rh, V = (v, m, s = 1) => [cx + (v[0] - cx) * s, H(m), -(cy + (v[1] - cy) * s)]
    const [la, lon] = back(cx, -cy); let near = .21, hue = null; for (const [hla, hlo, ...h] of LIT) { const d = dist(la, lon, hla, hlo); if (d < near) { near = d; hue = h } }
    lamp.set(hue ? hue[i % hue.length] : '#000'); if (top < 18) lamp.multiplyScalar(.45)
    let run = 0
    f.forEach((a, j) => { const b = f[(j + 1) % f.length], u = run, U = run += Math.hypot(b[0] - a[0], b[1] - a[1]); if (eave - low < .1) return
      const lo = .001, hi = lo + (eave - low) / 1000 * UP
      tri(V(a, low), V(b, low), V(b, eave), 1, [u, lo, hi], [U, lo, hi], [U, hi, hi]); tri(V(a, low), V(b, eave), V(a, eave), 1, [u, lo, hi], [U, hi, hi], [u, hi, hi]) })
    if (roof) { // pyramid: straight to the middle; dome: in curved steps
      const n = roof === 2 ? 5 : 1
      for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, s = t => roof === 2 ? Math.cos(t * Math.PI / 2) : 1 - t, h = t => eave + rh * (roof === 2 ? Math.sin(t * Math.PI / 2) : t)
        f.forEach((a, j) => { const b = f[(j + 1) % f.length]; tri(V(a, h(t0), s(t0)), V(b, h(t0), s(t0)), V(b, h(t1), s(t1)), 1); tri(V(a, h(t0), s(t0)), V(b, h(t1), s(t1)), V(a, h(t1), s(t1)), 1) }) }
    } else { // flat roof: borrow the lid of a paper-thin extrusion (the library has no plain triangulator)
      const e = new X.ExtrudeGeometry(new X.Shape(f.map(([x, y]) => new X.Vector2(x, y))), { depth: 1, bevelEnabled: false }), q = e.attributes.position, lid = e.groups[0]
      for (let k = lid.start; k < lid.start + lid.count; k += 3) if (q.getZ(k) > .5) tri(...[0, 1, 2].map(n => [q.getX(k + n), H(top), -q.getY(k + n)]), .82)
      e.dispose() }
  })
  const g = new X.BufferGeometry(); g.setAttribute('position', new X.Float32BufferAttribute(p, 3)); g.setAttribute('color', new X.Float32BufferAttribute(c, 3)); g.setAttribute('wall', new X.Float32BufferAttribute(w, 3)); g.setAttribute('glow', new X.Float32BufferAttribute(gl, 3)); g.computeVertexNormals(); scene.add(Object.assign(new X.Mesh(g, cityMat), { name: 'city' }))
}
const city = scene.getObjectByName('city')
// landmarks with a shape of their own
const put = (geo, mat, la, lo, h, rot = 0) => { const [x, z] = at(la, lo), m = new X.Mesh(geo, mat); m.position.set(x, gy(x, z) + h, z); m.rotation.y = rot; scene.add(m); return m }, lam = (c, o = {}) => new X.MeshLambertMaterial({ color: c, ...o })
const ballTex = document.createElement('canvas'); ballTex.width = 256; ballTex.height = 128; const btx = new X.CanvasTexture(ballTex); btx.colorSpace = 'srgb'; const ball = put(new X.SphereGeometry(.096, 48, 32, 0, Math.PI * 2, 0, Math.PI * .74), new X.MeshBasicMaterial({ map: btx }), 36.1208, -115.1621, .079); ball.scale.y = 1.2
const strat = put(new X.CylinderGeometry(.012, .028, .5, 10), lam('#d8d4cc'), 36.14742, -115.1555, .25); { const pod = new X.Mesh(new X.CylinderGeometry(.045, .02, .06, 16), lam('#c9ccd2')); pod.position.y = .27; const tip = new X.Mesh(new X.ConeGeometry(.012, .2, 8), lam('#d33')); tip.position.y = .4; strat.add(pod, tip) }
const wheel = put(new X.TorusGeometry(.079 * 1.4, .004, 8, 40), new X.MeshBasicMaterial({ color: '#c06cff' }), 36.1176, -115.1682, .17, Math.PI / 2)
put(new X.CylinderGeometry(.14, .15, .068 * UP, 28), lam('#2c3038'), 36.0908, -115.1833, .068)
const rimMat = new X.MeshBasicMaterial({ color: '#8d929c' }); put(new X.TorusGeometry(.143, .006, 6, 40).rotateX(Math.PI / 2), rimMat, 36.0908, -115.1833, .136)
put(new X.TorusGeometry(.148, .0035, 6, 40).rotateX(Math.PI / 2), rimMat, 36.0908, -115.1833, .07)
const eiffel = put(new X.CylinderGeometry(.034, .052, .056, 4, 1, true), lam('#8a6f4e', { emissive: '#ffb347', emissiveIntensity: 0, side: X.DoubleSide }), 36.1125, -115.1722, .028, Math.PI / 4)
;[[.022, .034, .056, .114], [.012, .022, .114, .17], [.006, .012, .17, .25], [.001, .006, .25, .33]].forEach(([t, b, y0, y1]) => eiffel.add(new X.Mesh(new X.CylinderGeometry(t, b, y1 - y0, 4, 1, true).translate(0, (y0 + y1) / 2 - .028, 0), eiffel.material)))
for (const [y, r] of [[.114, .03], [.232, .012]]) eiffel.add(new X.Mesh(new X.BoxGeometry(r * 1.6, .007, r * 1.6).rotateY(-Math.PI / 4).translate(0, y - .028, 0), eiffel.material))
const glowEdge = new X.LineBasicMaterial({ color: '#bfe0ff', transparent: true, opacity: 0, depthWrite: false })
{ const b = M.buildings.filter(b => b[2] === 1).find(b => { const f = b[5], [la, lo] = back(f[0][0], -f[0][1]); return dist(la, lo, 36.0955, -115.1761) < .2 && b[3] > 50 })
  if (b) { const [top, low, , rh, , f] = b, cx = f.reduce((s, v) => s + v[0], 0) / f.length, cy = f.reduce((s, v) => s + v[1], 0) / f.length, y0 = gy(cx, -cy), H = m => y0 + m / 1000 * UP, P = []
    f.forEach((a, i) => { const n = f[(i + 1) % f.length]; P.push(a[0], H(top - rh), -a[1], cx, H(top), -cy, a[0], H(top - rh), -a[1], n[0], H(top - rh), -n[1]) })
    const g = new X.BufferGeometry(); g.setAttribute('position', new X.Float32BufferAttribute(P, 3)); scene.add(new X.LineSegments(g, glowEdge)) } }
const balloonMat = new X.MeshBasicMaterial({ color: '#3f6fd0' }); { const b = put(new X.SphereGeometry(.026, 16, 12), balloonMat, 36.1124, -115.1713, .085); b.scale.y = 1.25; const band = new X.Mesh(new X.TorusGeometry(.0262, .003, 6, 24).rotateX(Math.PI / 2), new X.MeshBasicMaterial({ color: '#ffd23a' })); b.add(band) }
// the Bellagio lake and its fountains: two curved rows of jets that take turns
const [lakeX, lakeZ] = at(36.11245, -115.17425), lakeY = gy(lakeX, lakeZ) + .012, lake = put(new X.CircleGeometry(1, 32).rotateX(-Math.PI / 2), lam('#1d4a68', { emissive: '#2b6f9a', emissiveIntensity: 0 }), 36.11245, -115.17425, .012); lake.scale.set(.062, 1, .14)
const JETS = 34, DROPS = 14, waterP = new Float32Array(JETS * DROPS * 3), waterG = new X.BufferGeometry(); waterG.setAttribute('position', new X.BufferAttribute(waterP, 3))
const waterMat = new X.PointsMaterial({ color: '#eaf6ff', size: 3, sizeAttenuation: false, transparent: true, opacity: .85, depthWrite: false }), water = new X.Points(waterG, waterMat); water.frustumCulled = false; scene.add(water)
function fountains(s) {
  let k = 0; const big = .55 + .45 * Math.sin(s * .21)
  for (let j = 0; j < JETS; j++) {
    const u = (j % 17) / 16 - .5, row = j < 17 ? -1 : 1, x = lakeX + row * .018 + Math.cos(u * 2.6) * .022, z = lakeZ + u * .22
    const h = (.02 + .2 * big * Math.max(0, Math.sin(s * 1.7 - j * .42 * row)) ** 2)
    for (let d = 0; d < DROPS; d++, k += 3) { const f = (d / DROPS + s * .9) % 1; waterP[k] = x + Math.sin(s * .8 + j * .3) * .012 * f; waterP[k + 1] = lakeY + h * 4 * f * (1 - f * .62) / 1.6; waterP[k + 2] = z }
  }
  waterG.attributes.position.needsUpdate = true
}
const beamMat = new X.MeshBasicMaterial({ color: '#dfeaff', transparent: true, opacity: 0, blending: X.AdditiveBlending, depthWrite: false, side: X.DoubleSide }), beam = put(new X.CylinderGeometry(.09, .012, 14, 12, 1, true), beamMat, 36.0955, -115.1761, 7.2)
const PLACES = [['The Strip', 36.1147, -115.1728, .7], ['Harry Reid Airport', 36.084, -115.1537, .4], ['Downtown', 36.1705, -115.144, .5], ['Red Rock', 36.135, -115.43, 1], ['Mount Charleston', 36.2717, -115.6956, .5], ['Lake Mead', 36.06, -114.8, .4], ['Henderson Airport', 35.9728, -115.1344, .3], ['North Las Vegas Airport', 36.2107, -115.1944, .3], ['Nellis AFB', 36.2362, -115.0343, .3], ['The Strat', 36.1474, -115.1566, .9]]

let night = 0; const lightMat = new X.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: X.AdditiveBlending })
{ // city lights: along the freeways, and scattered over the built-up valley floor (decoration, not a map)
  const p = [], c = [], r = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(7), add = (x, z, a) => { p.push(x, gy(x, z) + .03, z); c.push(...a) }
  for (const l of M.roads) for (const [x, y] of l) add(x, -y, [.7, .32, .08])
  for (let i = 0; i < 26000; i++) { const a = r() * 6.283, d = 19 * Math.sqrt(r()), x = Math.cos(a) * d * .95, z = Math.sin(a) * d, h = metres(x, z), grid = r() < .5; if (h > 960 || h < 480) continue; add(grid ? Math.round(x / .8) * .8 : x, grid ? z : Math.round(z / .8) * .8, r() < .75 ? [.42, .2, .06] : [.2, .24, .34]) }
  for (let i = 0; i < 900; i++) { const u = r(), [x, z] = at(lerp(36.085, 36.147, u), lerp(-115.1735, -115.156, Math.max(0, (u - .6) / .4)) + (r() - .5) * .008); p.push(x, gy(x, z) + r() * .25, z); c.push(...[[.9, .08, .3], [.1, .35, .9], [.9, .5, .12], [.45, .1, .9]][r() * 4 | 0]) }
  const g = new X.BufferGeometry(); g.setAttribute('position', new X.Float32BufferAttribute(p, 3)); g.setAttribute('color', new X.Float32BufferAttribute(c, 3)); scene.add(new X.Points(g, lightMat))
}

// ---------- sky: the real sun and moon for the clock's moment ----------
const skyU = { sunDir: { value: new V3() }, top: { value: new X.Color() }, low: { value: new X.Color() }, glow: { value: new X.Color() } }
const dome = new X.Mesh(new X.SphereGeometry(400, 32, 20), new X.ShaderMaterial({ side: X.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform vec3 sunDir,top,low,glow;void main(){vec3 n=normalize(d);float h=pow(1.-clamp(n.y,0.,1.),3.);vec3 c=mix(top,low,h);float s=max(dot(n,sunDir),0.);c+=glow*(pow(s,6.)*.5*h+pow(s,900.)*3.);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' })); dome.renderOrder = -2; scene.add(dome)
const starMat = new X.PointsMaterial({ color: '#fff', size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })
{ const p = []; for (let i = 0; i < 1400; i++) { const y = Math.random(), a = Math.random() * 6.283, k = Math.sqrt(1 - y * y) * 380; p.push(Math.cos(a) * k, y * 380, Math.sin(a) * k) } const g = new X.BufferGeometry(); g.setAttribute('position', new X.Float32BufferAttribute(p, 3)); const s = new X.Points(g, starMat); s.renderOrder = -1; dome.add(s) }
const moonC = document.createElement('canvas'); moonC.width = moonC.height = 128; const moonT = new X.CanvasTexture(moonC), moon = new X.Sprite(new X.SpriteMaterial({ map: moonT, transparent: true, fog: false, depthWrite: false })); moon.scale.setScalar(9); dome.add(moon)
const dir = (az, el, r = 1) => new V3(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, -Math.cos(az) * Math.cos(el) * r)
function altaz(ra, dec, t) { const d = t / 86400 - 10957.5, H = (280.46062 + 360.985647366 * d + M.lon0) * rad - ra, la = M.lat0 * rad; return [Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(H)), Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H))] }
function solar(t) { const d = t / 86400 - 10957.5, g = (357.529 + .98560028 * d) * rad, L = (280.459 + .98564736 * d + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * rad, e = 23.439 * rad; return { L, az: altaz(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), Math.asin(Math.sin(e) * Math.sin(L)), t), eci: [Math.cos(L), Math.cos(e) * Math.sin(L), Math.sin(e) * Math.sin(L)] } }
function lunar(t) { const d = t / 86400 - 10957.5, l = (218.316 + 13.176396 * d) * rad, m = (134.963 + 13.064993 * d) * rad, f = (93.272 + 13.22935 * d) * rad, L = l + 6.289 * rad * Math.sin(m), b = 5.128 * rad * Math.sin(f), e = 23.439 * rad; return { L, az: altaz(Math.atan2(Math.sin(L) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(L)), Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(L)), t) } }
const mix3 = (a, b, c, el) => { const o = new X.Color(); return el > 0 ? o.set(b).lerp(new X.Color(a), clamp(el / .25, 0, 1)) : o.set(b).lerp(new X.Color(c), clamp(-el / .22, 0, 1)) }
let S = solar(0), moonK = -9
function paintSky(t) {
  S = solar(t); const el = S.az[1], v = dir(...S.az), l = lunar(t); night = clamp((.05 - el) / .2, 0, 1); skyU.sunDir.value.copy(v); skyU.top.value = mix3('#3f7fc4', '#38507f', '#04060f', el); skyU.low.value = mix3('#b9cfe0', '#e79a6b', '#141826', el); skyU.glow.value.set(el > -.15 ? '#ffb070' : '#000').multiplyScalar(clamp((el + .15) * 6, 0, 1))
  scene.fog.color.copy(skyU.low.value); sun.position.copy(el > -.02 ? v : dir(...l.az)).multiplyScalar(100); sun.color.set(el > .15 ? '#fff4e0' : el > -.02 ? '#ffb27a' : '#8fa8ff'); sun.intensity = el > -.02 ? clamp((el + .02) * 9, .1, 2.6) : l.az[1] > 0 ? .25 : 0; hemi.intensity = lerp(1.9, .28, night)
  hemi.color.copy(skyU.low.value).lerp(new X.Color('#fff'), .3); starMat.opacity = clamp((-el - .1) * 8, 0, .9); lightMat.opacity = night; cityNight.value = night; eiffel.material.emissiveIntensity = night; beamMat.opacity = night * .26; rimMat.color.set('#8d929c').lerp(new X.Color('#e6ecff'), night); glowEdge.opacity = night * .9; lake.material.emissiveIntensity = night * .5; waterMat.color.set('#eaf6ff').lerp(new X.Color('#ffe2a8'), night); strat.material.emissive.set('#ff3b30'); strat.material.emissiveIntensity = night * .55; balloonMat.color.set('#3f6fd0').multiplyScalar(1 + night * .6); road.material.color.set('#5d564e').lerp(new X.Color('#c98d4a'), night * .7)
  moon.position.copy(dir(l.az[0], l.az[1], 370)); moon.visible = l.az[1] > -.03; const ph = ((l.L - S.L) / 6.283185 % 1 + 1) % 1
  if (Math.abs(ph - moonK) > .003) { moonK = ph; const c = moonC.getContext('2d'), I = c.createImageData(128, 128), sa = Math.sin(ph * 6.283185), ca = -Math.cos(ph * 6.283185); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const u = (x - 63.5) / 58, w = (63.5 - y) / 58, q = u * u + w * w; if (q > 1) continue; const lit = clamp((u * sa + Math.sqrt(1 - q) * ca) * 6 + .5, .08, 1), o = (y * 128 + x) * 4; I.data.set([245 * lit, 240 * lit, 225 * lit, clamp((1 - q) * 900, 0, 255)], o) } c.putImageData(I, 0, 0); moonT.needsUpdate = true }
}

// ---------- weather and satellites ----------
let env = { wx: {}, tle: '', radar: [], box: [-115.67, 35.7, -114.67, 36.5] }, sats = [], radarT = 0; const clouds = new X.Group(), loader = new X.TextureLoader(); scene.add(clouds)
const puff = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (let i = 0; i < 16; i++) { const x = 64 + (Math.random() - .5) * 56, y = 66 + (Math.random() - .5) * 26, r = 16 + Math.random() * 20, k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, 'rgba(255,255,255,.5)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128) } return new X.CanvasTexture(c) })()
const cloudMat = new X.SpriteMaterial({ map: puff, transparent: true, opacity: .6, depthWrite: false }), radarM = new X.Mesh(new X.PlaneGeometry(1, 1), new X.MeshBasicMaterial({ transparent: true, opacity: .55, depthWrite: false, side: X.DoubleSide })); radarM.rotation.x = -Math.PI / 2; radarM.visible = false; scene.add(radarM)
async function loadEnv(sent) { // the public copy gets weather and satellites along with the positions
  if (sent) env = { ...env, ...sent }; else try { env = await get('api/env') } catch { return }
  const w = env.wx, k = [w.cloud_cover_low, w.cloud_cover_mid, w.cloud_cover_high].join(); if (k !== loadEnv.k) { loadEnv.k = k; clouds.clear(); [[w.cloud_cover_low, 2.6, 5], [w.cloud_cover_mid, 5, 8], [w.cloud_cover_high, 9, 14]].forEach(([p, h, s]) => { for (let i = 0; i < (p || 0) * .7; i++) { const o = new X.Sprite(cloudMat); o.position.set((Math.random() - .5) * 90, h * UP + Math.random(), (Math.random() - .5) * 90); o.scale.set(s * (1 + Math.random()), s * .45, 1); clouds.add(o) } }) }
  if (sent && !sent.tle) return; const L = (env.tle || '').split(/\r?\n/); sats = []; for (let i = 0; i + 2 < L.length; i += 3) try { sats.push({ n: L[i].trim(), r: X.twoline2satrec(L[i + 1], L[i + 2]) }) } catch { }
}
function radarAt(t) { const r = env.radar.filter(x => Math.abs(x - t) < 900).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0] || 0; if (r === radarT) return; radarT = r; if (!r) { radarM.visible = false; return } loader.load('api/radar.png?t=' + r, x => { if (radarT !== r) return x.dispose(); radarM.material.map?.dispose(); radarM.material.map = x; radarM.material.needsUpdate = true; const [w, s] = at(env.box[1], env.box[0]), [e, n] = at(env.box[3], env.box[2]); radarM.scale.set(e - w, s - n, 1); radarM.position.set((w + e) / 2, 3.4 * UP, (s + n) / 2); radarM.visible = true }) }
const satG = new X.BufferGeometry(), satP = new Float32Array(300 * 3); satG.setAttribute('position', new X.BufferAttribute(satP, 3)); const satPts = new X.Points(satG, new X.PointsMaterial({ color: '#cfe6ff', size: 3.5, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false })); satPts.frustumCulled = false; dome.add(satPts); let satUp = []
function placeSats(t) { // only what a person could really see: above 10 degrees, the satellite in sunlight, the ground in the dark
  satUp = []; if (S.az[1] < -.1) { const d = new Date(t * 1000), g = X.gstime(d), o = { latitude: M.lat0 * rad, longitude: M.lon0 * rad, height: .62 }; for (const s of sats) { const p = X.propagate(s.r, d)?.position; if (!p) continue; const k = p.x * S.eci[0] + p.y * S.eci[1] + p.z * S.eci[2]; if (k < 0 && Math.hypot(p.x, p.y, p.z) ** 2 - k * k < 6371 ** 2) continue; const a = X.ecfToLookAngles(o, X.eciToEcf(p, g)); if (a.elevation > .17 && satUp.length < 300) { const v = dir(a.azimuth, a.elevation, 360); v.toArray(satP, satUp.length * 3); satUp.push({ n: s.n, v }) } } }
  satG.setDrawRange(0, satUp.length); satG.attributes.position.needsUpdate = true
}

// ---------- aircraft ----------
const flat = c => new X.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .25 }), MAT = Object.fromEntries(Object.entries(KIND).map(([k, v]) => [k, flat(v[0])])), dark = lam('#30343c'), B = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new X.Mesh(new X.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o }
const cyl = (a, b, l, m) => { const o = new X.Mesh(new X.CylinderGeometry(a, b, l, 8), m); o.rotation.x = -Math.PI / 2; return o }
function model(k) { // nose toward -z, about one unit long
  const g = new X.Group(), m = MAT[k] || MAT.other
  if (k === 'heli' || k === 'police') { const b = new X.Mesh(new X.SphereGeometry(.2, 10, 8), m); b.scale.set(.8, .9, 1.4); const t = cyl(.05, .03, .55, m); t.position.set(0, .05, .48); const r = new X.Group(); r.position.y = .25; r.add(B(1.15, .015, .06, dark), B(.06, .015, 1.15, dark)); g.add(b, t, r, B(.03, .2, .1, m, 0, .12, .74), B(.03, .03, .5, dark, -.15, -.25), B(.03, .03, .5, dark, .15, -.25)); g.userData.rotor = r }
  else { const s = k === 'prop' ? .95 : .85, w = (x, r) => { const o = B(.5, .02, .16, m, x, 0, .02); o.rotation.y = r; return o }; const n = new X.Mesh(new X.ConeGeometry(.06, .16, 8), m); n.rotation.x = -Math.PI / 2; n.position.z = -.5; g.add(cyl(.06, .05, s, m), n, B(.02, .2, .13, m, 0, .13, .4), B(.34, .015, .09, m, 0, .03, .42)); if (k === 'prop') g.add(B(1, .02, .15, m, 0, .07, -.12)); else { g.add(w(-.24, .45), w(.24, -.45)); for (const x of [-.2, .2]) { const e = cyl(.03, .03, .14, dark); e.position.set(x, -.05, -.02); g.add(e) } } }
  const l = new X.Mesh(new X.SphereGeometry(.05, 6, 5), new X.MeshBasicMaterial({ color: '#fff' })); l.position.y = -.08; g.add(l); g.userData.blink = l; return g
}
const REAL = { heli: .012, police: .012, prop: .009, biz: .02, jet: .04, mil: .02, other: .015 }
const craft = {}, routes = {}, planes = new Map(); let loaded = []   // planes: hex -> {s: samples, o: model, tr: trail}; loaded: [from, to] spans of replay
function take(r) {
  Object.assign(craft, r.craft); Object.assign(routes, r.routes)
  for (const [t, ps] of r.frames) for (const [h, la, lo, al, gs, trk, vr, call] of ps) { let p = planes.get(h); if (!p) planes.set(h, p = { h, s: [] }); const s = p.s, x = { t, la, lo, al, gs, trk, vr, call }; if (!s.length || s.at(-1).t < t) s.push(x); else { const i = s.findIndex(y => y.t >= t); if (s[i].t !== t) s.splice(i, 0, x) } }
}
function where(p, t) { // position at a moment: between two reports, or a short way past the last one
  const s = p.s; let a = 0, b = s.length - 1; if (b < 0 || t < s[0].t || t > s[b].t + 20) return null
  while (b - a > 1) { const m = a + b >> 1; s[m].t <= t ? a = m : b = m } if (t >= s[b].t) a = b
  const A = s[a], Z = s[a + 1]; let la = A.la, lo = A.lo, al = A.al, trk = A.trk, turn = 0
  if (Z) { if (Z.t - A.t > 90) return null; const u = (t - A.t) / (Z.t - A.t), d = ((Z.trk - A.trk + 540) % 360) - 180; la = lerp(A.la, Z.la, u); lo = lerp(A.lo, Z.lo, u); al = A.al < 0 || Z.al < 0 ? (u < .5 ? A.al : Z.al) : lerp(A.al, Z.al, u); trk += d * u; turn = d / (Z.t - A.t) }
  else { const k = A.gs * 1.852 / 3600 * (t - A.t); la += Math.cos(trk * rad) * k / M.klat; lo += Math.sin(trk * rad) * k / M.klon; if (al > 0) al += A.vr / 60 * (t - A.t) }
  const [x, z] = at(la, lo), g = gy(x, z); return { x, z, y: al < 0 ? g + .02 : Math.max(g + .03, al * FT * UP), al, gs: A.gs, vr: A.vr, trk, turn, call: A.call, la, lo, agl: al < 0 ? 0 : Math.max(0, al - metres(x, z) / .3048) }
}
const trailMat = new X.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .75 }), cLow = new X.Color('#ff5fa2'), cHigh = new X.Color('#6fc3ff')
function trail(p, t, now) {
  const pts = p.s.filter(q => q.t > t - 300 && q.t <= t && q.al >= 0), P = [], C = []; let last = 0
  for (const q of pts) { if (last && q.t - last > 90) { P.length = C.length = 0 } last = q.t; const [x, z] = at(q.la, q.lo), k = clamp(q.al / 20000, 0, 1), f = .25 + .75 * (1 - (t - q.t) / 300); P.push(x, Math.max(gy(x, z) + .03, q.al * FT * UP), z); C.push(lerp(cLow.r, cHigh.r, k) * f, lerp(cLow.g, cHigh.g, k) * f, lerp(cLow.b, cHigh.b, k) * f) }
  P.push(now.x, now.y, now.z); C.push(1, 1, 1); if (!p.tr) { p.tr = new X.Line(new X.BufferGeometry(), trailMat); p.tr.frustumCulled = false; scene.add(p.tr) }
  p.tr.geometry.dispose(); p.tr.geometry = new X.BufferGeometry(); p.tr.geometry.setAttribute('position', new X.Float32BufferAttribute(P, 3)); p.tr.geometry.setAttribute('color', new X.Float32BufferAttribute(C, 3)); p.tr.visible = now.al >= 0
}
const drop = p => { if (p.o) scene.remove(p.o); if (p.tr) { scene.remove(p.tr); p.tr.geometry.dispose() } p.o = p.tr = null }

const fun = flyers(X, scene, { gy, at, cam })
// embedded in the home page: the page must still scroll, so the view tours by itself and only takes taps
if (EMBED) { document.body.classList.add('embed'); ctl.enabled = false; ren.domElement.style.touchAction = 'auto' }

// ---------- the clock ----------
let skew = 0, live = true, T = Date.now() / 1000 - DELAY, speed = 1, busy = false, lastLive = 0, sel = null, mode = 'free'
const now = () => Date.now() / 1000 + skew
// The public copy rests when nobody is looking: every open tab spends from a free daily allowance that the view counter and themes share,
// and a phone should not draw 3D for a page that is off screen. 10 s while someone is there, 30 s after 2 quiet minutes, nothing after 10.
const REST = { slow: 120000, stop: 600000 }
let scrolled = 0, touched = performance.now(), onScreen = true, resting = false, asked = 0
const quiet = () => performance.now() - touched, asleep = () => !!PUB && (!onScreen || document.hidden || quiet() > REST.stop)
function wake() {
  if (!resting || asleep()) return
  resting = false; if (wake.said) { wake.said = false; say('') } clearTimeout(poll.t); poll.t = setTimeout(poll, Math.max(0, asked + 10000 - performance.now()))
}
const stir = () => { touched = performance.now(); wake() }
if (PUB) {
  const WAYS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll']
  for (const w of WAYS) addEventListener(w, stir, { passive: true, capture: true })
  if (parent !== window) try { for (const w of WAYS) parent.addEventListener(w, stir, { passive: true, capture: true }); if (PHONE) parent.addEventListener('scroll', () => { scrolled = performance.now() }, { passive: true }) } catch { }   // in the home page: scrolling it counts
  document.addEventListener('visibilitychange', () => { if (!document.hidden) stir() })
  new IntersectionObserver(e => { onScreen = e.at(-1).isIntersecting; wake() }).observe(ren.domElement)
}
async function poll() {
  if (asleep()) { resting = true; return }
  asked = performance.now()
  try { const r = await get(PUB ? PUB : 'api/now?since=' + (lastLive || now() - 600)); if (!Number.isFinite(r.now) || !Array.isArray(r.frames)) throw Error('bad answer'); skew = r.now - Date.now() / 1000; take(r); if (PUB) { dispatchEvent(new CustomEvent('skydata', { detail: r })); loadEnv({ wx: r.wx || {}, tle: r.tle }); if (!r.frames.length || r.now - r.frames.at(-1)[0] > 120) say('The aircraft radio is quiet right now. The city is still here.', 9000) } if (r.frames.length) lastLive = r.frames.at(-1)[0]; if (poll.bad) { poll.bad = 0; say('') } } catch { if (++poll.bad > 2) say('Lost contact with the recorder. Trying again.', 0) }
  poll.done = true; clearTimeout(poll.t); poll.t = setTimeout(poll, !PUB ? (document.hidden ? 20000 : 5000) : poll.bad ? Math.min(300000, 10000 * 2 ** poll.bad) : quiet() > REST.slow ? 30000 : 10000)
}
poll.bad = 0
async function ensure() { // replay: load ahead of the clock
  if (live || busy) return; const lead = Math.max(120, speed * 15), ok = loaded.find(([a, b]) => T - 1 >= a && T + lead <= b); if (ok) return
  const cur = loaded.find(([a, b]) => T >= a && T < b), a = cur ? cur[1] : T - 300, b = Math.min(now(), a + clamp(speed * 60, 900, 3600)); if (b - a < 5) return
  busy = true; try { take(await get(`api/frames?from=${a}&to=${b}&step=${speed > 10 ? 25 : 0}`)); if (cur) cur[1] = b; else loaded.push([a, b]) } catch { say('That part of the recording did not load.') } busy = false
}
function goLive() { live = true; T = now() - DELAY; loaded = []; $('live').setAttribute('aria-pressed', true); $('speed').value = 1; speed = 1; slider() }
function jump(t) { live = false; T = clamp(t, now() - 7 * 86400, now() - DELAY); loaded = []; for (const p of planes.values()) drop(p); planes.clear(); $('live').setAttribute('aria-pressed', false); lastLive = 0; slider(); ensure() }
const PT = { timeZone: 'America/Los_Angeles' }, fmt = (t, o) => new Intl.DateTimeFormat('en-US', { ...PT, ...o }).format(t * 1000)
const mins = t => { const [h, m] = fmt(t, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).split(':'); return h * 60 + +m }, dayKey = t => fmt(t, { month: 'short', day: 'numeric', weekday: 'short' })
function days() { const n = now(); $('day').innerHTML = [...Array(8)].map((_, i) => `<option value="${i}">${i ? esc(dayKey(n - i * 86400)) : 'Today'}`).join('') }
function slider() { if (document.activeElement !== $('time') || live) $('time').value = mins(T); for (let i = 0; i < 8; i++) if (dayKey(now() - i * 86400) === dayKey(T)) $('day').value = i }
const pick = () => { const base = now() - $('day').value * 86400; jump(base - (mins(base) - $('time').value) * 60) }
$('time').oninput = pick; $('day').onchange = pick; $('live').onclick = goLive; $('speed').onchange = e => { speed = +e.target.value; if (live && speed !== 1) { jump(T); speed = +$('speed').value } loaded = [] }

// ---------- camera ----------
let spot = window.SKY?.spot || [36.1147, -115.1728]; try { const s = JSON.parse(localStorage.sky_spot); if (isFinite(s[0]) && isFinite(s[1])) spot = s } catch { }
let picking = false, shot = null, fly = null; const off = new V3()
const moveTo = (p, t, sec = 2.2) => { fly = { a: cam.position.clone(), b: ctl.target.clone(), p, t, s: performance.now(), d: sec * 1000 } }
function setMode(m) { mode = m; $('cam').value = m; ctl.enableZoom = m !== 'spot'; ctl.maxPolarAngle = m === 'spot' ? Math.PI : 1.52; ctl.minDistance = m === 'spot' ? 0 : .25; ctl.maxDistance = 95; ctl.rotateSpeed = m === 'spot' ? -.35 : 1; cam.fov = m === 'spot' ? 70 : 50; cam.updateProjectionMatrix(); fly = null; shot = null
  if (m === 'spot') { const [x, z] = at(...spot), y = gy(x, z) + .02, [sx, sz] = at(36.115, -115.172), d = new V3(sx - x, 0, sz - z).normalize().setY(.35).normalize(); cam.position.set(x, y, z); ctl.target.copy(cam.position).addScaledVector(d, .01) } else if (m === 'free') moveTo(new V3(-9, 9, 17), new V3(.3, 1.4, 0)); else if (m === 'follow' && !sel) select(best()?.h) }
$('cam').onchange = e => setMode(e.target.value); $('setspot').onclick = () => { picking = true; if (mode === 'spot') setMode('free'); say('Tap the map where you are. It is kept in this browser.', 0) }
const best = () => { const w = { police: 5, heli: 4, mil: 4, biz: 1.4, jet: 1.5, prop: 1, other: .5 }; return [...planes.values()].filter(p => p.w && p.w.al > 0).sort((a, b) => k(b) - k(a))[0]; function k(p) { return w[craft[p.h]?.kind || 'other'] / (3 + Math.hypot(p.w.x, p.w.z)) } }
const SHOTS = [t => [new V3(Math.sin(t * .05) * 3.4, 2.7, Math.cos(t * .05) * 3.4), new V3(0, 1.5, -.6)], 'f', t => [new V3(5 + Math.sin(t * .03), 2.4, 5.5), new V3(1.2, 1.3, 1.8)], 'f', t => [new V3(Math.sin(2 + t * .02) * 26, 15, Math.cos(2 + t * .02) * 26), new V3(0, 1, 0)], 'f']; let shotN = 0
function camera(ms, dt) {
  if (fly) { const u = Math.min(1, (ms - fly.s) / fly.d), e = u * u * (3 - 2 * u); cam.position.lerpVectors(fly.a, fly.p, e); ctl.target.lerpVectors(fly.b, fly.t, e); if (u === 1) fly = null }
  if (mode === 'tour') { if (!shot || ms - shot.s > 24000) { let f = SHOTS[shotN++ % SHOTS.length], h = null; if (f === 'f') { h = best()?.h; if (!h) f = SHOTS[0]; else select(h, true) } else select(null, true); shot = { s: ms, f, h } } const t = (ms - shot.s) / 1000, p = shot.h && planes.get(shot.h)?.w; if (shot.h && !p) { shot = null; return }
    const [a, b] = p ? [new V3(p.x + Math.sin(t * .09 + 1) * 1.1, p.y + .45, p.z + Math.cos(t * .09 + 1) * 1.1), new V3(p.x, p.y, p.z)] : shot.f(t), k = 1 - Math.exp(-dt * 1.6); a.y = Math.max(a.y, gy(a.x, a.z) + .15); cam.position.lerp(a, k); ctl.target.lerp(b, k * 1.3 > 1 ? 1 : k * 1.3) }
  if (mode === 'follow' && sel) { const p = planes.get(sel)?.w; if (p) { const v = new V3(p.x, p.y, p.z); off.subVectors(cam.position, ctl.target); if (off.length() > 6) off.setLength(lerp(off.length(), 2.5, 1 - Math.exp(-dt * 2))); ctl.target.lerp(v, 1 - Math.exp(-dt * 5)); cam.position.copy(ctl.target).add(off) } }
  if (mode === 'cockpit') { // from the flight deck: just ahead of the nose, looking where it is going
    const p = sel && planes.get(sel)?.w; if (p) { const fx = Math.sin(p.trk * rad), fz = -Math.cos(p.trk * rad); cam.position.set(p.x + fx * .02, Math.max(p.y + .03, gy(p.x, p.z) + .1), p.z + fz * .02); ctl.target.set(p.x + fx, cam.position.y - clamp((p.y - gy(p.x, p.z)) * .5, .18, .65), p.z + fz); cam.lookAt(ctl.target); dome.position.copy(cam.position); return }
  }
  if (EMBED && !sel && mode !== 'spot') { // in the home page: a slow, close circle round the Strip, so the hotels and flyers can be seen
    const [x, z] = at(36.114, -115.172), a = ms / 26000, r = cam.aspect < 1.2 ? 3.8 : 3; cam.position.set(x + Math.sin(a) * r, gy(x, z) + 1.7, z + Math.cos(a) * r); ctl.target.set(x, gy(x, z) + .45, z) }
  ctl.update(); if (mode !== 'spot') { const g = gy(cam.position.x, cam.position.z) + .06; if (cam.position.y < g) cam.position.y = g } dome.position.copy(cam.position)
}

// ---------- panels ----------
const route = w => { const r = routes[w?.call]; if (!r) return null; const a = r.from, b = r.to; if (a[0] === 'LAS' || b[0] === 'LAS') return r; return w.al > 15000 && dist(a[2], a[3], w.la, w.lo) + dist(w.la, w.lo, b[2], b[3]) < 1.12 * dist(a[2], a[3], b[2], b[3]) + 60 ? r : null }   // same rule as fits() in sky.py
const name = (h, w) => { const c = craft[h] || {}, r = routes[w?.call]; return r?.airline ? `${r.airline} ${(w.call.match(/\d+\w*/) || [''])[0]}` : ['heli', 'police'].includes(c.kind) && c.owner && !/\b(bank|trust|leasing)\b/i.test(c.owner) ? c.owner : w?.call || c.reg || h.toUpperCase() }
const ft = n => Math.round(n / 100) * 100, line = w => w.al < 0 ? 'on the ground' : `${ft(w.al).toLocaleString()} ft · ${Math.round(w.gs * 1.151)} mph`
function select(h, quiet) { sel = h && planes.has(h) ? h : null; if (!sel && mode === 'cockpit') setMode(EMBED ? 'free' : 'tour'); card(); if (sel && !quiet) dispatchEvent(new CustomEvent('skysel', { detail: sel })); if (sel && !quiet && mode !== 'spot' && mode !== 'follow' && mode !== 'cockpit') { setMode('follow') } }
function card() {
  const p = planes.get(sel), w = p?.w, el = $('card'); el.hidden = !w; document.body.classList.toggle('sel', !!w); if (!w) return; const c = craft[sel] || {}, r = route(w), rows = [[KIND[c.kind]?.[1] || 'Aircraft', c.name || c.type || 'model unknown'], ['Height', w.al < 0 ? 'on the ground' : `${ft(w.al).toLocaleString()} ft, ${ft(w.agl).toLocaleString()} above ground`], ['Speed', `${Math.round(w.gs * 1.151)} mph` + (Math.abs(w.vr) > 300 && w.al >= 0 ? w.vr > 0 ? ', climbing' : ', descending' : '')]]
  if (r) rows.unshift(['Route', `${r.from[1]} (${r.from[0]}) to ${r.to[1]} (${r.to[0]}), as usually flown`]); if (c.owner && !routes[w.call]) rows.push(['Operator', c.owner]); if (c.reg) rows.push(['Tail', c.reg])
  const htm = `<h2>${esc(name(sel, w))}</h2><button id="x" aria-label="Close">✕</button><dl>${rows.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl><div class="acts"><button id="cock">${mode === 'cockpit' ? 'Leave cockpit' : 'Cockpit view'}</button><button id="share">Share</button></div>`; if (htm !== card.h) { card.h = el.innerHTML = htm; $('cock').onclick = () => { setMode(mode === 'cockpit' ? 'follow' : 'cockpit'); card() }; $('share').onclick = () => share(sel, name(sel, w)); $('x').onclick = () => { select(null); if (mode === 'follow') setMode('free') } }
}
async function share(h, who) {
  const url = location.origin + location.pathname.replace(/index\.html$/, '') + '?follow=' + h
  try { if (navigator.share) await navigator.share({ title: who + ' over Vegas', url }); else { await navigator.clipboard.writeText(url); say('Link copied') } } catch { }
}
function panel() {
  $('clock').textContent = fmt(T, { hour: 'numeric', minute: '2-digit', second: '2-digit' }); const x = env.wx, up = [...planes.values()].filter(p => p.w && p.w.al >= 0), H = up.filter(p => /heli|police/.test(craft[p.h]?.kind)).length
  $('sub').textContent = `${live ? 'Live' : 'Replay, ' + dayKey(T)} · ${up.length} in the air, ${H} helicopter${H === 1 ? '' : 's'}` + (live && x.temperature_2m != null ? ` · ${Math.round(x.temperature_2m)}°F, wind ${Math.round(x.wind_speed_10m)} mph` : '') + (satUp.length ? ` · ${satUp.length} satellites in view` : '')
  const [cx, cz] = mode === 'spot' ? at(...spot) : [0, 0], w = { police: .3, heli: .45, mil: .5 }, L = up.map(p => [p, Math.hypot(p.w.x - cx, p.w.z - cz, p.w.y) * (w[craft[p.h]?.kind] || 1)]).sort((a, b) => a[1] - b[1]).slice(0, TV ? 7 : 12)
  const htm = L.map(([p]) => { const c = craft[p.h] || {}, r = route(p.w); return `<button data-h="${esc(p.h)}" aria-current="${p.h === sel}"><i class="dot" style="background:${(KIND[c.kind] || KIND.other)[0]}"></i><span><b>${esc(name(p.h, p.w))}</b><span>${r ? esc(`${r.from[0]} to ${r.to[0]} · `) : ''}${line(p.w)}</span></span></button>` }).join('') || '<div style="padding:8px">Nothing recorded for this moment.</div>'; if (htm !== panel.h && !$('list').matches(':active')) $('list').innerHTML = panel.h = htm
  if (sel) card(); if (!live) slider(); else $('time').value = mins(T)
}
$('list').onclick = e => { const b = e.target.closest('button'); if (b) select(b.dataset.h) }
const LOUD = { heli: 3, police: 3, mil: 4, jet: 2.5, biz: 1.5, prop: 1, other: 1 }, DIRS = 'north,north-east,east,south-east,south,south-west,west,north-west'.split(',')
// the public copy works it out here, so the visitor's position is never sent anywhere
async function nearHere(t) {
  if (!localStorage.sky_spot && navigator.geolocation) await new Promise(done => navigator.geolocation.getCurrentPosition(p => { spot = [p.coords.latitude, p.coords.longitude]; try { localStorage.sky_spot = JSON.stringify(spot) } catch { } done() }, done, { timeout: 8000 }))
  const d = await get(PUB + '?recent'), best = {}
  for (const [ft, ps] of d.frames) for (const [h, la, lo, al, gs, , , call] of ps) {
    if (al < 0) continue; const up = Math.max(.03, (al * .3048 - 650) / 1000), flat = dist(spot[0], spot[1], la, lo), k = Math.hypot(flat, up); if (k >= 25 || (best[h] && k >= best[h].km)) continue
    const br = Math.atan2(Math.sin((lo - spot[1]) * rad) * Math.cos(la * rad), Math.cos(spot[0] * rad) * Math.sin(la * rad) - Math.sin(spot[0] * rad) * Math.cos(la * rad) * Math.cos((lo - spot[1]) * rad)) / rad
    best[h] = { hex: h, la, lo, al, call, t: ft, km: k, up_ft: Math.round(up * 3281), look: DIRS[Math.floor(((br + 360 + 22.5) % 360) / 45)], angle: Math.round(Math.atan2(up, flat) / rad) }
  }
  Object.assign(routes, d.routes)
  return Object.values(best).map(x => ({ ...x, ...d.craft[x.hex], route: route({ ...x, call: x.call }), score: (LOUD[d.craft[x.hex]?.kind] || 1) / Math.max(.05, x.km) ** 2 * Math.exp(-Math.abs(d.now - x.t) / 240) })).sort((p, q) => q.score - p.score).slice(0, 5)
}
$('ask').onclick = async () => {
  const el = $('what'), t = T; el.hidden = false; el.innerHTML = 'Looking...'; let r; try { r = PUB ? await nearHere(t) : await get(`api/near?lat=${spot[0]}&lon=${spot[1]}&t=${t}`) } catch { r = null }
  el.innerHTML = `<h2>Overhead around ${esc(fmt(t, { hour: 'numeric', minute: '2-digit' }))}</h2>` + (!r ? '<p>Could not reach the recorder.</p>' : !r.length ? '<p>No aircraft within 15 miles of your spot. Not every aircraft broadcasts its position.</p>' : `<ol>${r.map(x => `<li><b>${esc(name(x.hex, x))}</b>, ${esc((KIND[x.kind] || KIND.other)[1].toLowerCase())}${x.name ? ` (${esc(x.name)})` : ''}<br>${(x.km * .6214).toFixed(1)} miles away at ${esc(fmt(x.t, { hour: 'numeric', minute: '2-digit', second: '2-digit' }))}, ${ft(x.up_ft).toLocaleString()} ft up, to the ${esc(x.look)}${x.route ? `<br>${esc(x.route.from[1])} to ${esc(x.route.to[1])}` : ''}</li>`).join('')}</ol><p style="color:var(--t-mute)">Likeliest first: close, low and loud.</p>`) + '<button id="shut">Close</button>'
  if (r) for (const x of r) craft[x.hex] ??= x; $('shut').onclick = () => { el.hidden = true }; $('shut').focus()
}
addEventListener('keydown', e => { if (e.key === 'Escape') { $('what').hidden = true; picking = false; say('') } })
// the names people know, for tapping: [name, lat, lon]
const HOTELS = [['Mandalay Bay', 36.0920, -115.1752], ['Luxor', 36.0955, -115.1759], ['Excalibur', 36.0988, -115.1755], ['New York-New York', 36.1022, -115.1745], ['MGM Grand', 36.1024, -115.1702], ['Park MGM', 36.1045, -115.1757], ['Aria', 36.1071, -115.1768], ['The Cosmopolitan', 36.1097, -115.1741], ['Planet Hollywood', 36.1100, -115.1712], ['Bellagio', 36.1128, -115.1765], ['Paris Las Vegas', 36.1122, -115.1706], ['Horseshoe', 36.1142, -115.1710], ['Caesars Palace', 36.1163, -115.1750], ['The Cromwell', 36.1150, -115.1718], ['Flamingo', 36.1162, -115.1707], ['The LINQ', 36.1175, -115.1710], ["Harrah's", 36.1192, -115.1712], ['The Mirage', 36.1213, -115.1740], ['The Venetian', 36.1215, -115.1697], ['The Palazzo', 36.1243, -115.1688], ['Treasure Island', 36.1247, -115.1721], ['Wynn', 36.1267, -115.1657], ['Encore', 36.1290, -115.1650], ['Resorts World', 36.1345, -115.1665], ['Fontainebleau', 36.1376, -115.1593], ['Circus Circus', 36.1372, -115.1640], ['Sahara', 36.1424, -115.1566], ['The Strat', 36.14742, -115.1555], ['Westgate', 36.1356, -115.1520], ['Rio', 36.1170, -115.1875], ['Palms', 36.1143, -115.1945], ['Golden Nugget', 36.1700, -115.1454], ['Circa', 36.1719, -115.1457]]
const tallest = (la, lo) => { const x = (lo - M.lon0) * M.klon, y = (la - M.lat0) * M.klat; let m = 30; for (const [top, , , , , f] of M.buildings) if (Math.hypot(f[0][0] - x, f[0][1] - y) < .17 && top > m) m = top; return m }
function hotel(point) {
  const [la, lo] = back(point.x, point.z); let best = null, bd = .2; for (const h of HOTELS) { const d = dist(la, lo, h[1], h[2]); if (d < bd) { bd = d; best = h } }
  const el = $('card'); if (!best) return false; select(null); const top = best[0] === 'The Strat' ? 350 : tallest(best[1], best[2]); el.hidden = false; document.body.classList.add('sel')
  el.innerHTML = `<h2>${esc(best[0])}</h2><button id="x" aria-label="Close">✕</button><dl><dt>Height</dt><dd>about ${Math.round(top * 3.281 / 10) * 10} ft</dd></dl><div class="acts"><button id="roof">View from the top</button></div>`; card.h = ''
  $('x').onclick = () => { el.hidden = true; document.body.classList.remove('sel'); if (mode === 'spot') setMode(EMBED ? 'free' : 'tour') }
  $('roof').onclick = () => { setMode('spot'); const [x, z] = at(best[1], best[2]), y = gy(x, z) + top / 1000 * UP + .05; cam.position.set(x, y, z); const [sx, sz] = at(36.115, -115.172); let dx = sx - x, dz = sz - z; if (Math.hypot(dx, dz) < .3) { dx = 0; dz = 1 } const n = Math.hypot(dx, dz); ctl.target.set(x + dx / n * .01, y - .002, z + dz / n * .01) }
  return true
}
const ray = new X.Raycaster(); let down = null; ren.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; if (mode === 'tour' && !TV && !EMBED) setMode2free() }); const setMode2free = () => { const p = cam.position.clone(), t = ctl.target.clone(); setMode('free'); fly = null; cam.position.copy(p); ctl.target.copy(t) }
ren.domElement.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return
  if (picking) { ray.setFromCamera(new X.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); const h = ray.intersectObject(ground)[0]; if (h) { spot = back(h.point.x, h.point.z); try { localStorage.sky_spot = JSON.stringify(spot) } catch { } picking = false; say(''); setMode('spot') } return }
  let b = null, bd = 26; for (const p of planes.values()) if (p.sc) { const d = Math.hypot(p.sc[0] - e.clientX, p.sc[1] - e.clientY); if (d < bd) { bd = d; b = p.h } } if (b) return select(b)
  if (mode === 'spot') for (const s of satUp) if (/^ISS/.test(s.n)) { const q = proj(s.v.x + cam.position.x, s.v.y + cam.position.y, s.v.z + cam.position.z); if (q && Math.hypot(q[0] - e.clientX, q[1] - e.clientY) < 40) return dispatchEvent(new CustomEvent('skysel', { detail: 'iss' })) }
  ray.setFromCamera(new X.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); const hit = ray.intersectObject(city)[0]; if (hit && hotel(hit.point)) return
})

// ---------- labels ----------
const labs = [...Array(40)].map(() => { const d = document.createElement('div'); d.className = 'lab'; d.hidden = true; document.body.append(d); return d }), pv = new V3()
const proj = (x, y, z) => { pv.set(x, y, z).project(cam); return pv.z < 1 && Math.abs(pv.x) < 1 && Math.abs(pv.y) < 1 ? [(pv.x + 1) / 2 * innerWidth, (1 - pv.y) / 2 * innerHeight] : null }
function labels() {
  const used = [], out = [], add = (s, h, cls, dx = 10) => { if (!s || out.length >= labs.length || used.some(u => Math.abs(u[0] - s[0]) < 110 && Math.abs(u[1] - s[1]) < 26)) return; used.push(s); out.push([s, h, cls, dx]) }
  const L = [...planes.values()].filter(p => p.w && p.w.al >= 0).map(p => [p, cam.position.distanceTo(p.o.position)]).sort((a, b) => (b[0].h === sel) - (a[0].h === sel) || a[1] - b[1]); for (const [p] of L) { p.sc = proj(p.w.x, p.w.y, p.w.z); if (out.length < 16) add(p.sc, `${esc(name(p.h, p.w).replace('Las Vegas Metropolitan Police Department', 'Metro Police').slice(0, 24))}<small>${ft(p.w.al).toLocaleString()} ft</small>`, 'lab') }
  for (const [n, v] of fun.labels) if (cam.position.distanceTo(v) < 14) add(proj(v.x, v.y, v.z), n, 'lab place', 8)
  if (mode !== 'follow' && !EMBED) for (const [n, la, lo, h] of PLACES) { const [x, z] = at(la, lo); if (cam.position.distanceTo(pv.set(x, gy(x, z), z)) < 48) add(proj(x, gy(x, z) + h, z), n, 'lab place', -20) }
  if (mode === 'spot') for (const s of satUp) if (/^ISS|TIANHE|HST|CSS/.test(s.n)) add(proj(s.v.x + cam.position.x, s.v.y + cam.position.y, s.v.z + cam.position.z), /ISS/.test(s.n) ? 'Space Station' : esc(s.n), 'lab')
  labs.forEach((d, i) => { const o = out[i]; if (!o) { d.hidden = true; return } if (d.dataset.h !== o[1]) d.dataset.h = d.innerHTML = o[1]; d.className = o[2]; d.hidden = false; d.style.transform = `translate(${o[0][0] + o[3] | 0}px,${o[0][1] - 8 | 0}px)` })
}

// ---------- run ----------
const bx = ballTex.getContext('2d'), disc = (x, y, r, c, ry = r) => { bx.fillStyle = c; bx.beginPath(); bx.ellipse(x, y, r, ry, 0, 0, 7); bx.fill() }
const SHOWS = [ // what is on the Sphere: a minute of each would be dull, so twelve seconds. Drawn twice round, to read from any side.
  t => { bx.fillStyle = '#e9e4da'; bx.fillRect(0, 0, 256, 128); for (const x of [64, 192]) { const look = Math.sin(t * .7) * 9; disc(x + look, 58, 27, '#2f6fd8', 30); disc(x + look, 58, 19, '#1c4aa0', 21); disc(x + look, 58, 10, '#05060c', 11); disc(x + look - 7, 50, 4, '#fff') } },
  t => { bx.fillStyle = '#e2701c'; bx.fillRect(0, 0, 256, 128); bx.strokeStyle = '#2a1206'; bx.lineWidth = 3; bx.beginPath(); bx.moveTo(0, 62); bx.lineTo(256, 62); for (let i = 0; i < 4; i++) { const x = (i * 64 + t * 14) % 256; bx.moveTo(x, 0); bx.bezierCurveTo(x + 26, 40, x + 26, 84, x, 128) } bx.stroke() },
  t => { bx.fillStyle = '#1456b8'; bx.fillRect(0, 0, 256, 128); for (const [x, y, rx, ry] of [[20, 40, 30, 18], [60, 80, 14, 24], [120, 36, 38, 16], [150, 70, 16, 26], [205, 90, 22, 10], [228, 34, 20, 14]]) { const X0 = (x + t * 9) % 256; for (const o of [0, -256]) disc(X0 + o, y, rx, '#3f9a55', ry) } disc(128, 0, 200, '#eef4ff', 9); disc(128, 128, 200, '#eef4ff', 9) },
  t => { bx.fillStyle = '#ff2f86'; bx.fillRect(0, 0, 256, 128); bx.fillStyle = '#fff'; bx.font = 'bold 26px sans-serif'; bx.textBaseline = 'middle'; const x = -(t * 30 % 190); for (let i = 0; i < 4; i++) bx.fillText('FLAMING.OOO', x + i * 190, 58) },
  t => { const g = bx.createLinearGradient(0, 0, 256, 128), h = t * 24 % 360; for (let i = 0; i < 5; i++) g.addColorStop(i / 4, `hsl(${(h + i * 72) % 360},85%,55%)`); bx.fillStyle = g; bx.fillRect(0, 0, 256, 128) }]
function sphere(t) { if (!Number.isFinite(t)) return; SHOWS[Math.floor(t / 12) % SHOWS.length](t % 3600); btx.needsUpdate = true }
let prev = performance.now(), slow = 0, tick = 0
function frame(ms) {
  requestAnimationFrame(frame); if ((TV || EMBED) && ms - prev < (PHONE ? 48 : 30)) return
  if (performance.now() - scrolled < 200) return   // a phone scrolls smoothly only if the view holds still meanwhile
  if (asleep() && slow) { if (!wake.said && onScreen && quiet() > REST.stop) { wake.said = true; resting = true; say('Paused to save your battery. Tap or scroll to carry on.', 0) } return } const dt = Math.min(.2, (ms - prev) / 1000); prev = ms
  if (live) { const want = now() - DELAY; T = Math.abs(want - T) > 4 ? want : T + dt + (want - T) * .02 } else { T = Math.min(T + dt * speed, now() - DELAY); if (T >= now() - DELAY - .1 && speed) goLive() }
  for (const p of planes.values()) { const w = p.w = where(p, T); if (!w) { if (p.o) drop(p); p.sc = null; continue } if (!p.o) { const k = craft[p.h]?.kind || 'other'; p.k = k; p.o = model(k); scene.add(p.o) }
    p.o.position.set(w.x, w.y, w.z); p.o.visible = !(mode === 'cockpit' && p.h === sel); p.o.rotation.set(clamp(w.vr / 6000, -.35, .35), -w.trk * rad, clamp(-w.turn * .12, -.5, .5), 'YXZ'); p.o.scale.setScalar(Math.max(REAL[p.k] * 1.5, cam.position.distanceTo(p.o.position) * (w.al < 0 ? .008 : mode === 'spot' ? .02 : .026) * (p.h === sel ? 1.25 : 1))); if (p.o.userData.rotor) p.o.userData.rotor.rotation.y += dt * 25; p.o.userData.blink.visible = (ms + p.h.charCodeAt(3) * 90) % 1300 < 160 }
  fun.update(ms); fountains(ms / 1000); camera(ms, dt); if (tick++ % 2 === 0) labels(); wheel.rotation.z += dt * .05
  if (ms - slow > 500) { slow = ms; paintSky(T); placeSats(T); radarAt(T); sphere(T); clouds.visible = live; for (const p of planes.values()) { if (p.w) trail(p, T, p.w); if (live || p.s.length > 700) { const i = p.s.findIndex(q => q.t > T - 700); if (i > 0) p.s.splice(0, i); else if (i < 0 && live) { drop(p); planes.delete(p.h); if (sel === p.h) select(null) } } } panel(); ensure() }
  ren.render(scene, cam)
  if (EMBED && !frame.told && poll.done) { frame.told = true; parent.postMessage('sky-ready', location.origin) }
}
days(); setInterval(days, 3600000); cam.position.set(-18, 16, 30); ctl.target.set(0, 1, 0); if (!PUB) { await loadEnv(); setInterval(loadEnv, 300000) } poll(); setMode(EMBED ? 'free' : TV || PUB ? 'tour' : ['tour', 'spot'].includes(Q.get('cam')) ? Q.get('cam') : 'free')
if (/^[0-9a-f~]{6,7}$/.test(Q.get('follow') || '')) { let tries = 0; const find = setInterval(() => { const h = Q.get('follow'); if (planes.get(h)?.w) { clearInterval(find); select(h) } else if (++tries > 25) { clearInterval(find); say('That flight has landed or left. Here is who is up now.') } }, 1000) }
if (!PUB && Q.get('t')) jump(+Q.get('t')); requestAnimationFrame(frame); window.sky = { rest: REST, say, fun, planes, craft, route, name, look(x, y, z, a, b, c) { setMode("free"); fly = null; cam.position.set(x, y, z); ctl.target.set(a, b, c) }, get T() { return T }, setMode, select, jump, get night() { return night }, get sats() { return satUp.length }, info: () => ren.info.render }
