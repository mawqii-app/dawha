// يبني data/quran.json من ملف Tanzil الرسمي (uthmani) بلا أي تعديل على النص
import fs from 'node:fs';
import crypto from 'node:crypto';

const COUNTS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const NAMES = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];

const raw = fs.readFileSync('/tmp/tanzil.txt', 'utf8').split('\n')
  .map((l, i) => (i === 0 ? l.replace(/^\uFEFF/, '') : l).replace(/\r$/, ''))
  .filter((l) => l.trim() && !l.trim().startsWith('#'));
if (raw.length !== 6236) throw new Error('عدد الأسطر ' + raw.length);

const SHIP = [1].concat(Array.from({ length: 37 }, (_, k) => 78 + k)); // الفاتحة + جزء عمّ
const surahs = []; let i = 0;
for (let n = 0; n < 114; n++) {
  const ayahs = [];
  for (let a = 0; a < COUNTS[n]; a++) {
    const text = raw[i++];
    ayahs.push({ n: a + 1, text, sha: crypto.createHash('sha256').update(text, 'utf8').digest('hex') });
  }
  if (SHIP.indexOf(n + 1) >= 0) surahs.push({ n: n + 1, name: NAMES[n], count: COUNTS[n], ayahs });
}
const out = {
  source: {
    text: 'Tanzil Quran Text (Uthmani, Version 1.1) — مشروع Tanzil، رخصة CC BY 3.0',
    riwayah: 'حفص عن عاصم',
    script: 'الرسم العثماني',
    url: 'https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt&agree=true',
    fetched: new Date().toISOString().slice(0, 10),
    sha256File: crypto.createHash('sha256').update(raw.join('\n'), 'utf8').digest('hex'),
    reciter: 'مشاري راشد العفاسي — رواية حفص',
    audio: 'https://everyayah.com/data/Alafasy_128kbps/{surah}{ayah}.mp3'
  },
  scope: 'الفاتحة + جزء عمّ (٣٨ سورة، ٥٧١ آية)',
  surahs
};
fs.writeFileSync('/workspace/dawha/data/quran.json', JSON.stringify(out));
const all = JSON.stringify(out);
console.log('surahs', surahs.length, 'ayahs', surahs.reduce((s, x) => s + x.count, 0));
console.log('file sha256', crypto.createHash('sha256').update(fs.readFileSync('/workspace/dawha/data/quran.json')).digest('hex'));
console.log('text sha256', out.source.sha256File);
