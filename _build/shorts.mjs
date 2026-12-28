// Fetches the newest YouTube Shorts of @Mindjazzy → _build/shorts.json + img/shorts/*.jpg (no YouTube request from visitors)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), DIR = path.join(ROOT, 'img/shorts'), COUNT = 5;
const FEED = 'https://www.youtube.com/feeds/videos.xml?playlist_id=UUSHp3Ond4ZD1GwbjKF2YdoIgw';
const get = async u => { for (let i = 0; i < 4; i++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (r.ok) return r; } catch {} await new Promise(s => setTimeout(s, 1500 * (i + 1))); } return null; };
const res = await get(FEED); if (!res) { console.log('Feed not available, keeping the current list.'); process.exit(0); }
const dec = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const items = [...(await res.text()).matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(m => ({ id: m[1].match(/<yt:videoId>([\w-]{11})</)?.[1], title: dec(m[1].match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '').replace(/#\S+/g, '').trim() })).filter(v => v.id && v.title);
fs.mkdirSync(DIR, { recursive: true }); const out = [];
for (const v of items) { if (out.length === COUNT) break; const f = path.join(DIR, v.id + '.jpg');
  if (!fs.existsSync(f)) { const r = await get(`https://i.ytimg.com/vi/${v.id}/oar2.jpg`) ?? await get(`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`); if (!r) continue; fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); }
  out.push(v); }
if (out.length < COUNT) { console.log('Too few videos, keeping the current list.'); process.exit(0); }
fs.writeFileSync(path.join(ROOT, '_build/shorts.json'), JSON.stringify(out, null, 1) + '\n');
for (const f of fs.readdirSync(DIR)) if (!out.some(v => v.id + '.jpg' === f)) fs.unlinkSync(path.join(DIR, f));
console.log(out.map(v => v.title).join('\n'));
