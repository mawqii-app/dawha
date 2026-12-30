// مقارنة حرفية بين النص المخزّن وAlQuran.cloud (نفس نسخة Tanzil) — مع إعادة محاولة وتمهّل
import fs from 'node:fs';
const q = JSON.parse(fs.readFileSync('/workspace/dawha/data/quran.json', 'utf8'));
async function j(url, tries = 6) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'dawha-verify/1.0' } });
      const t = await r.text();
      if (r.ok && t.trim()) return JSON.parse(t);
      last = new Error('status ' + r.status + ' len ' + t.length);
    } catch (e) { last = e; }
    await new Promise((res) => setTimeout(res, 700 * (i + 1)));
  }
  throw last;
}
(async () => {
  let checked = 0, diffs = 0; const rows = [];
  for (const s of q.surahs) {
    const jj = await j(`https://api.alquran.cloud/v1/surah/${s.n}/quran-uthmani`);
    const api = jj.data.ayahs;
    if (api.length !== s.count) { rows.push({ surah: s.n, error: 'count ' + api.length + ' vs ' + s.count }); continue; }
    for (let i = 0; i < s.count; i++) {
      checked++;
      if (api[i].text !== s.ayahs[i].text) { diffs++; if (rows.length < 5) rows.push({ surah: s.n, ayah: i + 1, ours: s.ayahs[i].text, api: api[i].text }); }
    }
    await new Promise((r) => setTimeout(r, 220));
  }
  console.log(JSON.stringify({ checked, diffs, rows }, null, 1));
})();
