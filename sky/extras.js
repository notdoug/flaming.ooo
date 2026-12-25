// Both copies: the "Today" card and the rare-visitor banner. The public copy gets the data with the positions; home asks its recorder.
const $ = i => document.getElementById(i), PUB = window.SKY?.pub
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), get = async u => { const r = await fetch(u); if (!r.ok) throw Error(r.status); return r.json() }
const add = (id, cls) => { const d = document.createElement('div'); d.id = id; d.className = cls; d.hidden = true; document.body.append(d); return d }
const box = add('report', 'p'), flag = add('rare', 'p')
let report = null, first = null

function rare(list) {
  if (document.body.classList.contains('tv') || !window.sky) return
  const x = (list || []).find(a => window.sky.planes.get(a.hex)?.w)
  flag.hidden = !x; if (x) { flag.textContent = `🚨 Worth a look: ${x.what}. Tap to follow.`; first = x.hex }
}
flag.onclick = () => window.sky.select(first)

const hour = h => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`
function show() {
  const r = report, rows = !r ? [] : [['Aircraft', r.flights], ['Helicopters', r.helicopters], ['Helicopter passes by the Strip', r.strip], ['Military', r.military],
    r.busiest != null && ['Busiest hour', hour(r.busiest)], r.low && ['Lowest near the Strip', `${r.low.who}, ${r.low.ft.toLocaleString('en-US')} ft`],
    r.far && ['Farthest arrival', `${r.far.from}, ${r.far.miles.toLocaleString('en-US')} miles (as usually flown)`], r.top.length && ['Most seen', r.top.map(t => `${t.owner} (${t.n})`).join(', ')]].filter(Boolean)
  box.innerHTML = `<h2>${r && r.hours < 23 ? `Last ${r.hours} hours` : 'Last 24 hours'} over Vegas</h2>` + (r ? `<dl>${rows.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>` : '<p>No report yet. Try again in a few minutes.</p>') + '<p><button id="reportx">Close</button></p>'
  box.hidden = false; $('reportx').onclick = () => { box.hidden = true }
}
$('daily').onclick = async () => { if (!PUB) try { report = await get('api/report') } catch { } show() }
addEventListener('keydown', e => { if (e.key === 'Escape') box.hidden = true })

if (PUB) addEventListener('skydata', e => { report = e.detail.report || report; setTimeout(() => rare(e.detail.rare), 1500) })
else setInterval(async () => { try { rare(await get('api/rare')) } catch { } }, 30000)
