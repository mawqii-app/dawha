// يبني data/quran-qpc.json من حقل qpc_hafs زي ما رجع من المصدر بالحرف (بدون أي تعديل)
import fs from 'node:fs'; import crypto from 'node:crypto';
const SHIP = [1].concat(Array.from({length:37},(_,k)=>78+k));
const NAMES = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];
const surahs=[]; const h=crypto.createHash('sha256');
for(const n of SHIP){
  const j=await (await fetch(`https://api.quran.com/api/v4/quran/verses/qpc_hafs?chapter_number=${n}`)).json();
  const ayahs=j.verses.map(v=>({n:Number(v.verse_key.split(':')[1]), raw:v.text_qpc_hafs, sha:crypto.createHash('sha256').update(v.text_qpc_hafs,'utf8').digest('hex')}));
  ayahs.forEach(a=>h.update(a.raw+'\n'));
  surahs.push({n, name:NAMES[n-1], count:ayahs.length, ayahs});
  await new Promise(r=>setTimeout(r,120));
}
const out={source:{text:'Quran.com API v4 — text_qpc_hafs (مصحف المدينة النبوية)',script:'الرسم العثماني (مصحف المدينة)',riwayah:'حفص عن عاصم',url:'https://api.quran.com/api/v4/quran/verses/qpc_hafs',fetched:new Date().toISOString().slice(0,10),note:'الحقل مخزّن زي ما رجع من المصدر بالحرف، ورقم الآية اللي في آخر النص بيتشال وقت العرض بس.'},surahs};
fs.writeFileSync('/workspace/dawha/data/quran-qpc.json',JSON.stringify(out));
console.log('surahs',surahs.length,'ayahs',surahs.reduce((s,x)=>s+x.count,0));
console.log('textSha256',h.digest('hex'));
console.log('fileSha256',crypto.createHash('sha256').update(fs.readFileSync('/workspace/dawha/data/quran-qpc.json')).digest('hex'));
console.log('sample',JSON.stringify(surahs[0].ayahs[0].raw));
