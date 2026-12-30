// يجمّع ملفات البيانات في data/data.js عشان التطبيق يشتغل من غير أي fetch (أوفلاين من أول ثانية)
import fs from 'node:fs';
const names = ['care', 'skills', 'activities', 'store', 'quran', 'quran-qpc'];
const out = {};
for (const n of names) {
  const key = n === 'quran-qpc' ? 'quranQpc' : n;
  out[key] = JSON.parse(fs.readFileSync(`/workspace/dawha/data/${n}.json`, 'utf8'));
}
const js = '/* مولّد آليًا من data/*.json — متعدّلش هنا */\nwindow.DAWDATA=' + JSON.stringify(out) + ';\n';
fs.writeFileSync('/workspace/dawha/data/data.js', js);
console.log('data.js', (js.length / 1024).toFixed(1) + 'KB');
