// تحقّق من نص المصحف: أربع نسخ من ثلاث جهات، مقارنة حرفية بلا تجريد، بصمة لكل آية.
import fs from 'node:fs';
import crypto from 'node:crypto';

const COUNTS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];

const out = { generatedAt: new Date().toISOString(), sources: {}, counts: {}, mismatches: [], perSurah: [], totals: {} };
const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

async function j(url, tries = 4) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'dawha-verify/1.0' } });
      const txt = await r.text();
      if (r.ok && txt.trim()) return JSON.parse(txt);
      last = new Error(url + ' ' + r.status + ' len ' + txt.length);
    } catch (e) { last = e; }
    await new Promise((r) => setTimeout(r, 300 * (i + 1)));
  }
  throw last;
}

// ١) Quran.com — text_uthmani (رسم عثماني، حفص)
async function sourceQuranCom(script) {
  const res = [];
  for (let n = 1; n <= 114; n++) {
    const jj = await j(`https://api.quran.com/api/v4/quran/verses/${script}?chapter_number=${n}`);
    res.push(jj.verses.map((v) => (v[script === 'uthmani' ? 'text_uthmani' : 'text_qpc_hafs'] || '').trim()));
  }
  return res;
}
// ٢) AlQuran.cloud — quran-uthmani (Tanzil)
async function sourceAlQuranCloud() {
  const res = [];
  for (let n = 1; n <= 114; n++) {
    const jj = await j(`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`);
    res.push(jj.data.ayahs.map((a) => a.text));
  }
  return res;
}
// ٣) ملف Tanzil الرسمي (uthmani)
function sourceTanzilFile() {
  const raw = fs.readFileSync('/tmp/tanzil.txt', 'utf8').split('\n').map((l) => l.replace(/\r$/, '')).filter((l) => l.trim() && !l.startsWith('#'));
  if (raw.length !== 6236) throw new Error('Tanzil lines ' + raw.length);
  const res = []; let i = 0;
  for (let n = 0; n < 114; n++) { res.push(raw.slice(i, i + COUNTS[n])); i += COUNTS[n]; }
  return res;
}
// ٤) fawazahmed0/quran-api — ara-quranuthmanihaf
async function sourceFawaz() {
  const jj = await j('https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quranuthmanihaf.json');
  const res = Array.from({ length: 114 }, () => []);
  jj.quran.forEach((v) => { res[v.chapter - 1][v.verse - 1] = v.text; });
  return res;
}

const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
function stripAddedBasmala(s, n) {
  if (n === 1 || n === 9) return s;
  const t = s.trim();
  if (t.startsWith(BASMALA)) return t.slice(BASMALA.length).trim();
  // بعض النسخ بتكتب البسملة برسم مختلف قليلًا: نقارن أول ٣٥ حرف تقريبًا
  const idx = t.indexOf('قُلْ');
  return t;
}

(async () => {
  const A = await sourceQuranCom('uthmani');
  const Q = await sourceQuranCom('qpc_hafs');
  const B = await sourceAlQuranCloud();
  const T = sourceTanzilFile();
  const C = await sourceFawaz();
  out.sources = {
    A: 'Quran.com API v4 — text_uthmani (رسم عثماني، رواية حفص عن عاصم)',
    B: 'AlQuran.cloud — quran-uthmani (نص Tanzil العثماني، حفص)',
    T: 'Tanzil.net — ملف uthmani الرسمي (تنزيل مباشر)',
    C: 'fawazahmed0/quran-api — ara-quranuthmanihaf (رسم عثماني، حفص)',
    Q: 'Quran.com API v4 — text_qpc_hafs (مصحف المدينة، حفص) — نسخة رسم مختلف، للمقارنة فقط'
  };

  const pairs = { 'A↔B': 0, 'A↔T': 0, 'A↔C': 0, 'A↔Q': 0 };
  const diffChars = { 'A↔C': 0, 'A↔Q': 0 };
  for (let s = 0; s < 114; s++) {
    const n = s + 1;
    const rows = { surah: n, refCount: COUNTS[s], counts: { A: A[s].length, B: B[s].length, T: T[s].length, C: C[s].length, Q: Q[s].length }, diffs: {}, hash: '' };
    const h = crypto.createHash('sha256');
    for (let i = 0; i < COUNTS[s]; i++) {
      const a = A[s][i] ?? '';
      const b = stripAddedBasmala(B[s][i] ?? '', n);
      const t = T[s][i] ?? '';
      const c = (C[s][i] ?? '').trim();
      const q = (Q[s][i] ?? '').replace(/\s*[٠-٩]+\s*$/, '').trim();
      h.update(a + '\n');
      if (a !== b) { pairs['A↔B']++; rows.diffs.B = (rows.diffs.B || 0) + 1; out.mismatches.push({ s: n, a: i + 1, pair: 'A↔B', A: a, other: b }); }
      if (a !== t) { pairs['A↔T']++; rows.diffs.T = (rows.diffs.T || 0) + 1; out.mismatches.push({ s: n, a: i + 1, pair: 'A↔T', A: a, other: t }); }
      if (a !== c) {
        pairs['A↔C']++; rows.diffs.C = (rows.diffs.C || 0) + 1;
        for (const ch of a) if (!c.includes(ch)) diffChars['A↔C']++;
        out.mismatches.push({ s: n, a: i + 1, pair: 'A↔C', A: a, other: c });
      }
      if (a !== q) {
        pairs['A↔Q']++; rows.diffs.Q = (rows.diffs.Q || 0) + 1;
        for (const ch of a) if (!q.includes(ch)) diffChars['A↔Q']++;
        out.mismatches.push({ s: n, a: i + 1, pair: 'A↔Q', A: a, other: q });
      }
    }
    rows.hash = h.digest('hex');
    rows.words = A[s].reduce((x, y) => x + y.split(/\s+/).filter(Boolean).length, 0);
    rows.chars = A[s].reduce((x, y) => x + y.length, 0);
    out.perSurah.push(rows);
  }
  out.counts = {
    surahs: 114, ayahs: 6236,
    perSurahMatchReference: out.perSurah.every((r) => r.counts.A === r.refCount && r.counts.B === r.refCount && r.counts.T === r.refCount && r.counts.C === r.refCount && r.counts.Q === r.refCount),
    diffPairs: pairs, diffChars
  };
  out.totals = {
    ayahs: 6236,
    wordsA: out.perSurah.reduce((x, r) => x + r.words, 0),
    charsA: out.perSurah.reduce((x, r) => x + r.chars, 0)
  };
  fs.writeFileSync('/workspace/dawha/verification-report.json', JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ counts: out.counts, totals: out.totals, sample: out.mismatches.slice(0, 6) }, null, 1));
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
