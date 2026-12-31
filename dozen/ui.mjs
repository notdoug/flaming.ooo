// Dozen: what every page shares. Server text only ever goes in through esc().
export const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const mem = { get: k => { try { return localStorage.getItem('dozen-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('dozen-' + k, v); } catch { } } };
let k = mem.get('key'); if (!/^[\w-]{16,40}$/.test(k || '')) { k = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join(''); mem.set('key', k); } export const key = k;
const API = globalThis.document?.documentElement?.dataset.api; // the public copy talks to another host; plain text with no extra headers, so the browser doesn't ask permission first (that would double the requests)
export async function api(act, body) { let r; try { r = await (API ? fetch(API + act, { method: 'POST', body: JSON.stringify({ ...body, key }) }) : fetch('/api/' + act, { method: 'POST', headers: { 'content-type': 'application/json', 'x-dozen': key }, body: JSON.stringify(body || {}) })); } catch { throw new Error('No connection. Nothing was lost, try again.'); }
  const o = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(o.error || 'Something broke. Try again.'), { refused: r.status === 400 }); return o; }
export const lives = (left, max) => `<div class="lives" role="img" aria-label="${left} of ${max} eggs left">${Array.from({ length: max }, (_, i) => `<i class="${i < left ? '' : 'x'}"></i>`).join('')}</div>`;
// The line under the guess box. tone: good | bad | near | nothing
export function say(a, b = '', tone = '') { const s = $('say'); s.className = 'say ' + tone; s.innerHTML = esc(a) + (b ? ` <small>${esc(b)}</small>` : ''); if (tone === 'bad') { void s.offsetWidth; s.classList.add('go'); } }
// One cup. o: {fresh: index just found, tap: cups can be tapped, sel: chosen cup, pct: share of players per cup, mystery: a "?" egg in every cup}
function cup(c, i, o) {
  const shown = c.name !== undefined, tap = o.tap && !shown, bonus = i === 12;
  const cls = ['cup', c.got ? 'got' : shown ? 'lost' : '', i === o.fresh ? 'new' : '', i === o.sel ? 'sel' : ''].join(' ');
  const label = `Number ${i + 1}${bonus ? ', the baker’s dozen' : ''}${shown ? ', ' + c.name + (c.got ? '' : ', missed') : ', not found'}${tap ? '. Get a hint' : ''}`;
  const face = shown ? `<span class="egg">${i + 1}</span>` : o.mystery ? '<span class="egg q">?</span>' : i + 1;
  const about = shown
    ? `<div class="w">${esc(c.name)}</div><div class="v">${esc(c.val)}</div>${c.val && !bonus ? `<div class="bar"><i style="width:${Math.max(0, Math.min(100, +c.w || 0))}%"></i></div>` : ''}${o.pct ? `<div class="p">${+o.pct[i]}% got it</div>` : ''}`
    : (bonus ? '<div class="w">Baker’s dozen: what just missed the list?</div>' : '') + (c.letters ? `<div class="let">${esc(c.letters)}</div>` : '') + (c.clue ? `<div class="clue">${esc(c.clue)}</div>` : '');
  return `<div class="${cls}"${c.color ? ` style="--c:${esc(c.color)}"` : ''}><button type="button" class="well" data-cup="${i}" aria-label="${esc(label)}"${tap ? '' : ' disabled'}>${face}</button><div>${about}</div></div>`;
}
export const board = (v, o = {}) => `<div class="carton">${v.cups.slice(0, 12).map((c, i) => cup(c, i, o)).join('')}</div><div class="bakers">${cup(v.cups[12], 12, o)}</div>` +
  (v.off.length ? `<div class="off"><h3>Not in the top 12</h3><div>${v.off.map(x => `<span><b>${esc(x.name)}</b> ${x.rank ? '#' + x.rank : 'not ranked'}</span>`).join('')}</div></div>` : '');
// After a hit: bring the cup into view if the keyboard or the guess box hides it
export function reveal(i) { const c = document.querySelector(`[data-cup="${i}"]`), d = $('dock'); if (!c || !d) return; const r = c.getBoundingClientRect(), top = d.getBoundingClientRect().bottom, end = visualViewport?.height || innerHeight;
  if (r.top < top || r.bottom + 40 > end) scrollBy({ top: r.top - top - 24, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
export const STEPS = `<ul class="steps"><li><span class="egg">1</span><div><b>Name the top twelve</b><small>Any order. Rough spelling is fine, and words we don’t know cost nothing.</small></div></li>
<li><span class="egg q">5</span><div><b>You have five eggs</b><small>A wrong guess or a hint breaks one. Every list starts with a fresh five.</small></div></li>
<li><span class="egg" style="--c:var(--yolk)">13</span><div><b>Then get the baker’s dozen</b><small>That’s number 13, the one that just missed the list.</small></div></li></ul>`;
export function howto(btn) { const d = document.createElement('dialog'); d.setAttribute('aria-labelledby', 'howt'); d.innerHTML = `<h2 id="howt" style="margin:0">How to play</h2>${STEPS}<p class="mute">Stuck? <b>Hint</b> shows the first letters or a clue. <b>All options</b> shows every name you could pick; looking is free.</p><form method="dialog"><button class="pink wide">Got it</button></form>`;
  document.body.append(d); d.onclick = e => { if (e.target === d) d.close(); }; btn.onclick = () => d.showModal(); }
// Spoiler-free result, never a name, kept short: 🐣 found, 🥚 not found (numbers 1 to 12 in order), 🐥 the baker's dozen. A daily puzzle goes by its number; anything else by its question. Links to the public address; only a daily puzzle can be opened there.
export const SITE = 'https://flaming.ooo/dozen/';
export function shareText(v) {
  const c = v.cups.slice(0, 12).map(x => x.got ? '🐣' : '🥚');
  return [`Dozen${v.daily ? ' #' + v.daily.n : ': ' + v.q} · ${v.found}/12${v.cups[12].got ? ' 🐥' : ''}`, c.slice(0, 6).join(''), c.slice(6).join(''), SITE + (v.daily ? '#' + v.rk.replace(':', '-') : '')].join('\n'); }
export const cost = n => n > 0 ? `That broke an egg. ${n} left.` : 'That broke your last egg.';
export async function copy(text, b, pre) { try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { if (pre) getSelection().selectAllChildren(pre); b.textContent = 'Selected, copy it'; } }
export async function shareIt(text, b, pre) { if (!navigator.share) return copy(text, b, pre); try { await navigator.share({ text }); } catch (e) { if (e.name !== 'AbortError') copy(text, b, pre); } } // AbortError: they closed the sheet
const flat = s => s.normalize('NFD').replace(/[\u0300-\u036f'’ʻ.]/g, '').toLowerCase().trim();
// Names to offer while typing: from 2 letters, ones where a word starts that way first, never one already played
export function suggest(names, used, text, max = 5) { const f = flat(text); if (f.length < 2) return []; const u = new Set(used), at = n => { const k = ' ' + flat(n); return k.startsWith(' ' + f) ? 0 : k.includes(' ' + f) || k.includes('-' + f) ? 1 : k.includes(f) ? 2 : 3; };
  return names.filter(n => !u.has(n)).map(n => [at(n), n]).filter(x => x[0] < 3).sort((a, b) => a[0] - b[0]).slice(0, max).map(x => x[1]); }
// The "show all" list. Typing narrows it; a tap only fills in the box, so a slip while scrolling never costs an egg. used() = names already played.
export function picker({ btn, box, input, load, used }) { let names = null, q = '', was = null, turn = 0, at = -1, wait = null;
  // Suggestions under the guess box. Same names as the full list, so only lists that offer it. A tap fills the box; Guess plays it.
  const sug = document.createElement('div'); sug.className = 'sug'; sug.hidden = true; sug.setAttribute('role', 'listbox'); sug.setAttribute('aria-label', 'Suggestions'); input.form.append(sug);
  const get = () => wait ||= load().then(o => o.names, e => { wait = null; throw e; }), shut = () => { sug.hidden = true; sug.innerHTML = ''; at = -1; };
  const fill = n => { input.value = q = n; shut(); mark(); input.focus(); };
  const hint = async () => { const t = turn, v = input.value; if (!count || !box.hidden || flat(v).length < 2) return shut(); let l; try { l = await get(); } catch { return; } if (t !== turn || v !== input.value || !box.hidden) return;
    const m = suggest(l, used(), v); at = -1; sug.innerHTML = m.map(n => `<button type="button" role="option" tabindex="-1">${esc(n)}</button>`).join(''); sug.hidden = !m.length || (m.length === 1 && m[0] === v); };
  sug.onpointerdown = e => e.preventDefault(); // the phone keyboard stays up
  sug.onclick = e => { const b = e.target.closest('button'); if (b) fill(b.textContent); };
  input.addEventListener('blur', shut);
  input.addEventListener('keydown', e => { if (sug.hidden) return; const b = [...sug.children];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = at < 0 ? (e.key === 'ArrowDown' ? 0 : b.length - 1) : (at + (e.key === 'ArrowDown' ? 1 : b.length - 1)) % b.length; b.forEach((x, i) => x.setAttribute('aria-selected', i === at)); }
    else if (e.key === 'Enter' && at >= 0) { e.preventDefault(); fill(b[at].textContent); } else if (e.key === 'Escape') shut(); });
  const mark = () => { for (const b of box.querySelectorAll('button')) b.setAttribute('aria-pressed', b.textContent === input.value); };
  const draw = () => { if (!input.value) q = ''; if (box.hidden || !names) return; const u = new Set(used()), f = flat(q), now = [f, ...u].join('|'); if (now !== was) { was = now; const y = box.scrollTop, l = names.filter(n => flat(n).includes(f));
    box.innerHTML = l.map(n => `<button type="button"${u.has(n) ? ' disabled' : ''}>${esc(n)}</button>`).join('') || '<p class="mute">No name here has that in it. You can still guess it.</p>'; box.scrollTop = y; } mark(); };
  const label = n => { btn.textContent = box.hidden ? `All ${n} options` : 'Close list'; btn.setAttribute('aria-expanded', !box.hidden); }; let count = 0;
  btn.onclick = async () => { shut(); box.hidden = !box.hidden; label(count); if (box.hidden) return; if (!names) { const t = turn; box.innerHTML = '<p class="mute">Loading…</p>'; try { const l = await get(); if (t !== turn) return; names = l; box.style.setProperty('--w', Math.max(104, Math.min(170, names.map(n => n.length).sort((a, b) => a - b)[Math.floor(names.length * .9)] * 3.9 + 14)) + 'px'); } catch (e) { if (t === turn) box.innerHTML = `<p class="mute">${esc(e.message)}</p>`; return; } } was = null; draw(); };
  const close = () => { if (!box.hidden) { box.hidden = true; label(count); } }; document.addEventListener('click', e => { if (!box.parentElement.contains(e.target) && e.target.isConnected) close(); }); document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  box.onclick = e => { const b = e.target.closest('button'); if (b) { input.value = b.textContent; mark(); } }; input.addEventListener('input', () => { q = input.value; draw(); hint(); });
  return { draw, close: () => { shut(); close(); }, reset: n => { shut(); wait = null; turn++; names = null; q = ''; was = null; count = n || 0; box.hidden = true; box.innerHTML = ''; btn.hidden = !count; label(count); }, hide: () => { shut(); btn.hidden = box.hidden = true; } }; }

