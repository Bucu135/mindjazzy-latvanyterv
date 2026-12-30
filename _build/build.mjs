// node _build/build.mjs → index.html (RO), en/, hu/ + Academy pages. Edit texts in _build/i18n.mjs, layout in _build/*.tpl.html
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { T } from './i18n.mjs'; import { L } from './legal.mjs';
const B = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(B, '..');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const shorts = JSON.parse(fs.readFileSync(path.join(B, 'shorts.json'), 'utf8')), WA = 'https://wa.me/40758560015?text=';
// Withdrawal form: opens a prepared e-mail. At launch it should post to a backend that sends an automatic receipt.
const wdForm = g => `  <form class="wd" id="wd" data-subj="${esc(g.wdSubj)}" data-text="${esc(g.wdText)}">
    <label>${g.wdName}<input name="name" autocomplete="name" required></label>
    <label>${g.wdMail}<input name="email" type="email" autocomplete="email" required></label>
    <label>${g.wdDate}<input name="date" type="date"></label>
    <button class="btn" type="submit">${g.wdGo}</button>
    <p>${g.wdHow}</p><p>${g.wdAlt}</p><p>${g.wdNote}</p>
  </form>
  <script>
  document.getElementById('wd').addEventListener('submit', function (e) {
    e.preventDefault(); var f = this, rows = [f.dataset.text, ''];
    f.querySelectorAll('label').forEach(function (l) { var v = l.querySelector('input').value; if (v) rows.push(l.firstChild.textContent + ': ' + v); });
    location.href = 'mailto:mindjazzy@yahoo.com?subject=' + encodeURIComponent(f.dataset.subj) + '&body=' + encodeURIComponent(rows.join('\\r\\n'));
  });
  </script>`;
for (const [l, t] of Object.entries(T)) {
  const b = l === 'ro' ? '' : '../', dir = path.join(ROOT, l === 'ro' ? '' : l); fs.mkdirSync(dir, { recursive: true });
  for (const page of ['index', 'academy-join', 'academy-welcome', 'terms', 'privacy', 'withdraw']) {
    const file = page === 'index' ? '' : page + '.html';
    const href = { ro: b + (file || 'index.html'), en: b + 'en/' + (file || 'index.html'), hu: b + 'hu/' + (file || 'index.html') };
    const g = L[l], d = g[page];
    const v = { ...t, ...g, b, l, ...(d && { lTitle: d.title, lLead: d.lead, lBody: page === 'withdraw' ? wdForm(g) : d.body.map(([h, x]) => `  <section><h2>${h}</h2>${x}</section>`).join('\n') }), waCall: WA + encodeURIComponent(t.waCallMsg), waWait: WA + encodeURIComponent(t.waWaitMsg), waTir: WA + encodeURIComponent(t.waTirMsg), waSes: WA + encodeURIComponent(t.waSesMsg),
      langs: ['ro', 'hu', 'en'].map(x => `<a href="${href[x]}" lang="${x}"${x === l ? ' class="on" aria-current="true"' : ''}>${x.toUpperCase()}</a>`).join(''),
      ribbon: Array(2).fill(t.ribbonItems.map(s => `<span>${s}</span><i>✦</i>`).join('')).join('\n    '),
      shorts: shorts.map(s => `<button class="vcard short rv" data-video="${s.id}" data-short><img src="${b}img/shorts/${s.id}.jpg" alt="" loading="lazy"><span class="vplay">▶</span><span class="vt" lang="ro">${esc(s.title)}</span></button>`).join('\n    ') };
    const html = fs.readFileSync(path.join(B, (d ? 'legal' : page) + '.tpl.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => { if (v[k] === undefined) throw new Error(`Missing text: ${l}.${k}`); return v[k]; });
    fs.writeFileSync(path.join(dir, page + '.html'), html);
  }
}
console.log('built', Object.keys(T).join(', '));
