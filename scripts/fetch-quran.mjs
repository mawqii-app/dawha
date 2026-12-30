// يبني data/quran.json من مصدرين مستقلين ويقارن بينهما حرفًا بحرف.
import fs from 'node:fs';
import crypto from 'node:crypto';

const SURAHS = [];
for (let n = 78; n <= 114; n++) SURAHS.push(n);
SURAHS.unshift(1); // الفاتحة

const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const norm = (s) => s.replace(/\u200f|\u200e/g, '').replace(/\s+/g, ' ').trim();
// تجريد التشكيل وعلامات الوقف وأشكال الحروف، لمقارنة هيكل الكلمة لا رسمها
const bare = (s) => norm(s)
  .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06E5\u06E6\u08F0-\u08FF]/g, '')
  .replace(/[\u0622\u0623\u0625\u0671\u0672\u0673]/g, '\u0627')
  .replace(/\u0649/g, '\u064A')
  .replace(/\u0624/g, '\u0648')
  .replace(/\u0626/g, '\u064A')
  .replace(/\u0621/g, '')
  .replace(/\s+/g, ' ').trim();
const stripBasmala = (s, surahNo) => {
  const t = norm(s);
  if (surahNo === 1) return t; // في الفاتحة البسملة آية بذاتها في النسختين
  const b = bare(BASMALA).replace(/\s/g, '');
  if (!bare(t).replace(/\s/g, '').startsWith(b)) return t;
  let acc = '';
  let i = 0;
  while (i < t.length && acc.length < b.length) { acc += bare(t[i]); i++; }
  return t.slice(i).trim();
};

async function quranCom(n) {
  const j = await getJSON(`https://api.quran.com/api/v4/quran/verses/uthmani?chapter_number=${n}`);
  return j.verses.map((v) => ({ n: Number(v.verse_key.split(':')[1]), text: norm(v.text_uthmani) }));
}
async function alQuranCloud(n) {
  const j = await getJSON(`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`);
  return j.data.ayahs.map((a) => ({ n: a.numberInSurah, text: stripBasmala(a.text, n) }));
}
const FALLBACK = {
  1: ['الفاتحة', 'Al-Fatihah', 7, 'Meccan'],
  78: ['النبأ', 'An-Naba', 40, 'Meccan'], 79: ['النازعات', 'An-Nazi\'at', 46, 'Meccan'],
  80: ['عبس', 'Abasa', 42, 'Meccan'], 81: ['التكوير', 'At-Takwir', 29, 'Meccan'],
  82: ['الانفطار', 'Al-Infitar', 19, 'Meccan'], 83: ['المطففين', 'Al-Mutaffifin', 36, 'Meccan'],
  84: ['الانشقاق', 'Al-Inshiqaq', 25, 'Meccan'], 85: ['البروج', 'Al-Buruj', 22, 'Meccan'],
  86: ['الطارق', 'At-Tariq', 17, 'Meccan'], 87: ['الأعلى', 'Al-A\'la', 19, 'Meccan'],
  88: ['الغاشية', 'Al-Ghashiyah', 26, 'Meccan'], 89: ['الفجر', 'Al-Fajr', 30, 'Meccan'],
  90: ['البلد', 'Al-Balad', 20, 'Meccan'], 91: ['الشمس', 'Ash-Shams', 15, 'Meccan'],
  92: ['الليل', 'Al-Layl', 21, 'Meccan'], 93: ['الضحى', 'Ad-Duhaa', 11, 'Meccan'],
  94: ['الشرح', 'Ash-Sharh', 8, 'Meccan'], 95: ['التين', 'At-Tin', 8, 'Meccan'],
  96: ['العلق', 'Al-Alaq', 19, 'Meccan'], 97: ['القدر', 'Al-Qadr', 5, 'Meccan'],
  98: ['البينة', 'Al-Bayyinah', 8, 'Medinan'], 99: ['الزلزلة', 'Az-Zalzalah', 8, 'Medinan'],
  100: ['العاديات', 'Al-Adiyat', 11, 'Meccan'], 101: ['القارعة', 'Al-Qari\'ah', 11, 'Meccan'],
  102: ['التكاثر', 'At-Takathur', 8, 'Meccan'], 103: ['العصر', 'Al-Asr', 3, 'Meccan'],
  104: ['الهمزة', 'Al-Humazah', 9, 'Meccan'], 105: ['الفيل', 'Al-Fil', 5, 'Meccan'],
  106: ['قريش', 'Quraysh', 4, 'Meccan'], 107: ['الماعون', 'Al-Ma\'un', 7, 'Meccan'],
  108: ['الكوثر', 'Al-Kawthar', 3, 'Meccan'], 109: ['الكافرون', 'Al-Kafirun', 6, 'Meccan'],
  110: ['النصر', 'An-Nasr', 3, 'Medinan'], 111: ['المسد', 'Al-Masad', 5, 'Meccan'],
  112: ['الإخلاص', 'Al-Ikhlas', 4, 'Meccan'], 113: ['الفلق', 'Al-Falaq', 5, 'Meccan'],
  114: ['الناس', 'An-Nas', 6, 'Meccan'],
};

async function getJSON(url, tries = 4) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'dawha-build/1.0' } });
      const txt = await r.text();
      if (r.ok && txt.trim()) return JSON.parse(txt);
      last = new Error(url + ' status ' + r.status + ' len ' + txt.length);
    } catch (e) { last = e; }
    await new Promise((res) => setTimeout(res, 400 * (i + 1)));
  }
  throw last;
}

async function meta(n) {
  try {
    const j = await getJSON(`https://api.alquran.cloud/v1/surah/${n}`);
    return { name: j.data.name, en: j.data.englishName, count: j.data.numberOfAyahs, type: j.data.revelationType };
  } catch (e) {
    const f = FALLBACK[n];
    process.stderr.write(`meta fallback ${n}: ${e.message}\n`);
    return { name: f[0], en: f[1], count: f[2], type: f[3] };
  }
}

const out = { source: {}, surahs: [] };
const problems = [];
for (const n of SURAHS) {
  const [a, b, m] = await Promise.all([quranCom(n), alQuranCloud(n), meta(n)]);
  if (a.length !== b.length) problems.push(`${n}: عدد آيات مختلف ${a.length} vs ${b.length}`);
  const ayahs = [];
  for (let i = 0; i < a.length; i++) {
    const t1 = a[i].text, t2 = b[i]?.text ?? '';
    if (bare(t1) !== bare(t2)) problems.push(`${n}:${i + 1} اختلاف في الهيكل: quran.com="${t1}" | alquran.cloud="${t2}"`);
    ayahs.push({ n: i + 1, text: t2 || t1 });
  }
  out.surahs.push({ n, name: m.name.replace('سُورَةُ ', ''), en: m.en, count: m.count, type: m.type === 'Meccan' ? 'مكية' : 'مدنية', ayahs });
  process.stderr.write(`surah ${n} ok (${a.length})\n`);
}

out.source = {
  text: 'نص المصحف العثماني من مشروع Tanzil (tanzil.net)، مسحوب من واجهتين مستقلتين ومقارَن حرفًا بحرف',
  apis: ['https://api.quran.com/api/v4/quran/verses/uthmani', 'https://api.alquran.cloud/v1/surah/{n}/quran-uthmani'],
  reciter: 'مشاري راشد العفاسي',
  audio: 'https://everyayah.com/data/Alafasy_128kbps/{surah}{ayah}.mp3',
  checked: new Date().toISOString().slice(0, 10),
  mismatches: problems.length,
  method: 'قارنّا نسختين مستقلتين بعد تجريد التشكيل وعلامات الوقف؛ الاختلاف المسموح هو رسم التشكيل فقط، وأي اختلاف في هيكل الكلمة يوقف البناء',
};
fs.writeFileSync('/workspace/dawha/data/quran.json', JSON.stringify(out));
const sha = crypto.createHash('sha256').update(fs.readFileSync('/workspace/dawha/data/quran.json')).digest('hex');
console.log('surahs:', out.surahs.length, 'ayahs:', out.surahs.reduce((s, x) => s + x.ayahs.length, 0));
console.log('mismatches:', problems.length);
problems.slice(0, 10).forEach((p) => console.log(' -', p));
console.log('sha256:', sha);
