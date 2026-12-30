import fs from 'node:fs'; import crypto from 'node:crypto';
const q = JSON.parse(fs.readFileSync('/workspace/dawha/data/quran.json','utf8'));
const bare = s => s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06E5\u06E6\u08F0-\u08FF\u0621]/g,'').replace(/[\u0622\u0623\u0625\u0671]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\s+/g,'');
(async()=>{
  let checked=0, rawDiff=0, bareDiff=0, qpcChars=0; const rows=[]; const h=crypto.createHash('sha256');
  for(const s of q.surahs){
    const j=await (await fetch(`https://api.quran.com/api/v4/quran/verses/qpc_hafs?chapter_number=${s.n}`)).json();
    const arr=j.verses.map(v=>v.text_qpc_hafs.replace(/\s*[٠-٩]+\s*$/,'').trim());
    for(let i=0;i<s.count;i++){
      const ours=s.ayahs[i].text, qp=arr[i]||''; checked++; qpcChars+=qp.length; h.update(qp+'\n');
      if(ours!==qp){ rawDiff++; if(bare(ours)!==bare(qp)){ bareDiff++; if(rows.length<3) rows.push({s:s.n,a:i+1,ours,qpc:qp}); } }
    }
    await new Promise(r=>setTimeout(r,120));
  }
  const out={source:'Quran.com text_qpc_hafs (مصحف المدينة، رواية حفص)', checked, rawDiff, bareDiff, sha256QpcShipped:h.digest('hex'), chars:qpcChars, rows};
  fs.writeFileSync('/workspace/dawha/qpc-report.json', JSON.stringify(out,null,1));
  console.log(JSON.stringify(out,null,1));
})();
