// The public copy's extras: ride along, a "right now" ticker and a spotter card. Uses window.sky from app.js.
const $ = i => document.getElementById(i), S = () => window.sky
const KINDS = { jet: 'Airliner', prop: 'Small plane', biz: 'Private jet', heli: 'Helicopter', police: 'Police helicopter', mil: 'Military' }
const ready = setInterval(() => { if (!window.sky) return; clearInterval(ready); start() }, 200)

function start() {
  let seen = {}; try { seen = JSON.parse(localStorage.sky_seen) || {} } catch { }
  const up = () => [...S().planes.values()].filter(p => p.w && p.w.al > 0), kindOf = h => S().craft[h]?.kind || 'other'
  const card = () => {
    const n = Object.keys(KINDS).filter(k => seen[k]).length
    $('book').textContent = `Spotted ${n}/6`
    $('book-panel').innerHTML = `<h2>Spotter card</h2><p>Tap an aircraft to collect its kind.</p><ul>${Object.entries(KINDS).map(([k, v]) => `<li class="${seen[k] ? 'yes' : 'no'}">${seen[k] ? '🦩' : '▫️'} ${v}</li>`).join('')}</ul>${n === 6 ? '<p>Full card. You are the tower now.</p>' : ''}<button id="bookx">Close</button>`
    $('bookx').onclick = () => show(false)
  }
  const show = on => { $('book-panel').hidden = !on; $('book').setAttribute('aria-expanded', on) }
  $('book').onclick = () => show($('book-panel').hidden)
  addEventListener('skysel', e => { const k = kindOf(e.detail); if (KINDS[k] && !seen[k]) { seen[k] = 1; try { localStorage.sky_seen = JSON.stringify(seen) } catch { } card() } })

  let last = null
  $('ride').onclick = () => { // the interesting ones come up more often
    const weight = { police: 6, heli: 4, mil: 6, biz: 2 }, L = up().filter(p => p.h !== last)
    let r = Math.random() * L.reduce((s, p) => s + (weight[kindOf(p.h)] || 1), 0)
    const p = L.find(p => (r -= weight[kindOf(p.h)] || 1) <= 0)
    if (!p) { $('ticker').hidden = false; $('ticker').textContent = 'Nothing to ride right now. Try again in a minute.'; return }
    last = p.h; S().select(p.h)
  }

  let i = 0
  const say = () => {
    const L = up(), out = []
    if (L.length) {
      const helis = L.filter(p => /heli|police/.test(kindOf(p.h))), low = L.filter(p => p.w.agl > 300).sort((a, b) => a.w.agl - b.w.agl)[0], fast = [...L].sort((a, b) => b.w.gs - a.w.gs)[0], high = [...L].sort((a, b) => b.w.al - a.w.al)[0]
      const nm = p => S().name(p.h, p.w), ft = n => (Math.round(n / 100) * 100).toLocaleString('en-US')
      out.push(`${L.length} in the air over Vegas, ${helis.length} of them helicopters`, `Fastest right now: ${nm(fast)} at ${Math.round(fast.w.gs * 1.151)} mph`,
        `Highest: ${nm(high)} at ${ft(high.w.al)} ft`, ...(low ? [`Lowest in flight: ${nm(low)}, ${ft(low.w.agl)} ft up`] : []))
      const far = L.map(p => [p, S().route(p.w)]).find(([, r]) => r && r.from[0] !== 'LAS'); if (far) out.push(`${nm(far[0])} is usually flown from ${far[1].from[1]}`)
      if (L.some(p => kindOf(p.h) === 'police')) out.push('A police helicopter is up. Act natural.')
    }
    $('ticker').hidden = !out.length; if (out.length) $('ticker').textContent = out[i++ % out.length]
  }
  card(); setTimeout(say, 1500); setInterval(say, 6000)
}
