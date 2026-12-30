(function(){
  var d={v:1,child:{name:'يوسف',age:5,avatar:'🦊'},stars:14,badges:[],
    games:{count:{plays:3,best:6,total:7},memory:{plays:1,best:7,total:7}},
    stories:[{id:'st-1',ts:Date.now()-86400000,age:5,theme:'share',themeName:'المشاركة',title:'حكاية المشاركة — الأرنب الصغير',text:'كان في الغابة أرنب صغير اسمه يوسف، وكان بيحب يلعب من الصبح.\\n\\nفي يوم، شاف صاحبه الطاووس واقف من بعيد بيبص.\\n\\nنده عليه وقال: تعال، فيه حاجة دافئة نتقاسمها.\\n\\nنام وهو فاكر ضحكة صاحبه.',moral:'اللي بنشاركه بيبقى أحلى من اللي بنخبيه.',questions:['إيه اللي عمله؟'],src:'offline',emoji:'🤝 🐰'}],
    quran:{mem:{112:[1,2,3]},plan:{surah:112,perDay:1,cursor:4,log:{},rewards:0}},
    skills:{'b4-m1':{level:2,ts:Date.now()},'b4-m2':{level:1,ts:Date.now()},'b4-g1':{level:2,ts:Date.now()}},
    routine:null,careRead:{},storeFav:['p16','p20'],
    settings:{sound:true,rate:0.9,provider:'openai',key:'',model:''},
    log:[{ts:Date.now()-3600000,kind:'game',id:'count',detail:'6/7'},{ts:Date.now()-7200000,kind:'story',id:'st-1',detail:'المشاركة'},{ts:Date.now()-10800000,kind:'quran',id:'112:1',detail:'mem'}],
    created:Date.now()};
  try{localStorage.setItem('dawha.v1',JSON.stringify(d));}catch(e){}
})();
