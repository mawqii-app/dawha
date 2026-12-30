// فحص تلاوة العفاسي: كل آية موجودة، ورقم آخر آية مطابق، والآية اللي بعدها مش موجودة
import fs from 'node:fs';
const q = JSON.parse(fs.readFileSync('/workspace/dawha/data/quran.json', 'utf8'));
const base = 'https://everyayah.com/data/Alafasy_128kbps/';
const pad = (n, w) => String(n).padStart(w, '0');
async function head(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { method: 'HEAD', headers: { 'user-agent': 'dawha-verify/1.0' } });
      return { status: r.status, size: Number(r.headers.get('content-length') || 0) };
    } catch (e) { await new Promise((r) => setTimeout(r, 400)); }
  }
  return { status: 0, size: 0 };
}
(async () => {
  const jobs = [];
  for (const s of q.surahs) {
    for (const a of s.ayahs) jobs.push({ s: s.n, a: a.n, url: base + pad(s.n, 3) + pad(a.n, 3) + '.mp3', expect: 200 });
    jobs.push({ s: s.n, a: s.count + 1, url: base + pad(s.n, 3) + pad(s.count + 1, 3) + '.mp3', expect: 404 });
  }
  const res = [];
  let i = 0;
  async function worker() {
    while (i < jobs.length) {
      const j = jobs[i++];
      const r = await head(j.url);
      res.push({ ...j, ...r });
    }
  }
  await Promise.all(Array.from({ length: 10 }, worker));
  const ok = res.filter((r) => r.expect === 200 && r.status === 200 && r.size > 5000);
  const bad = res.filter((r) => r.expect === 200 && !(r.status === 200 && r.size > 5000));
  const boundary = res.filter((r) => r.expect === 404);
  const boundaryOk = boundary.filter((r) => r.status === 404 || r.status === 403);
  const boundaryBad = boundary.filter((r) => !(r.status === 404 || r.status === 403));
  const out = {
    ayahFiles: res.filter((r) => r.expect === 200).length,
    ayahOk: ok.length, ayahBad: bad.length, badSample: bad.slice(0, 5),
    boundaryChecked: boundary.length, boundaryMissing: boundaryOk.length, boundaryUnexpected: boundaryBad.slice(0, 5),
    minSize: Math.min(...ok.map((r) => r.size)), maxSize: Math.max(...ok.map((r) => r.size))
  };
  fs.writeFileSync('/workspace/dawha/audio-report.json', JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
})();
