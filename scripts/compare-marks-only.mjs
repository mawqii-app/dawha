// مقارنة بعد إزالة التشكيل وعلامات الوقف والكشيدة فقط — بلا أي توحيد حروف
import fs from 'node:fs';
const strip = (s) => s.replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '').replace(/\s+/g, ' ').trim();
const qT = JSON.parse(fs.readFileSync('/workspace/dawha/data/quran.json', 'utf8'));       // Tanzil
const qQ = JSON.parse(fs.readFileSync('/workspace/dawha/data/quran-qpc.json', 'utf8'));   // QPC (raw field with trailing ayah number)
const BAS = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const qpcText = (raw) => raw.replace(/\s*[\u0660-\u0669]+\s*$/, '');
let checked = 0, diff = 0, basmalaOnly = 0; const examples = [];
for (const s of qT.surahs) {
  const qs = qQ.surahs.find((x) => x.n === s.n);
  for (let i = 0; i < s.count; i++) {
    checked++;
    let ours = s.ayahs[i].text;
    let theirs = qpcText(qs.ayahs[i].raw);
    if (ours !== theirs && i === 0 && s.n !== 1 && ours.startsWith(BAS)) {
      const cut = ours.slice(BAS.length).trim();
      if (strip(cut) === strip(theirs)) { basmalaOnly++; continue; }
      ours = cut;
    }
    const a = strip(ours), b = strip(theirs);
    if (a !== b) {
      diff++;
      if (examples.length < 5) {
        const pos = (() => { for (let k = 0; k < Math.max(a.length, b.length); k++) if (a[k] !== b[k]) return k; return -1; })();
        examples.push({ surah: s.n, ayah: i + 1, pos, tanzil: a, qpc: b, tanzilRaw: ours, qpcRaw: theirs });
      }
    }
  }
}
const out = { files: { tanzil: 'data/quran.json (Tanzil Uthmani 1.1)', qpc: 'data/quran-qpc.json (Quran.com text_qpc_hafs, raw)' },
  normalization: 'إزالة U+064B–U+0652 (تشكيل) وU+0670 (ألف خنجرية) وU+06D6–U+06ED (علامات وقف) وU+0640 (كشيدة) + توحيد المسافات. بلا أي توحيد حروف (مفيش ى→ي ولا همزات).',
  checked, letterDiffs: diff, basmalaPrefixOnly: basmalaOnly, examples };
fs.writeFileSync('/workspace/dawha/qpc-letter-diff.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1).slice(0, 3000));
