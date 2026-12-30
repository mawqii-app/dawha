/* دوحة — حكايات قبل النوم: محرك أوفلاين + توليد بالذكاء الاصطناعي بمفتاح المستخدم */
(function () {
  'use strict';
  var UI = window.UI, V = UI.VIEWS, A = UI.ACTIONS;
  var h = UI.h, num = UI.num;

  var HEROES = [
    { n: 'الأرنب الصغير', e: '🐰' }, { n: 'السلحفاة', e: '🐢' }, { n: 'العصفور', e: '🐦' },
    { n: 'النملة', e: '🐜' }, { n: 'الدب الصغير', e: '🐻' }, { n: 'القطة', e: '🐱' },
    { n: 'الفيل الصغير', e: '🐘' }, { n: 'النجمة', e: '⭐' }, { n: 'القمر', e: '🌙' }, { n: 'الفراشة', e: '🦋' }
  ];
  var PLACES = [
    { n: 'الغابة', e: '🌳' }, { n: 'البحر', e: '🌊' }, { n: 'المزرعة', e: '🌾' }, { n: 'الحديقة', e: '🌷' },
    { n: 'البيت', e: '🏠' }, { n: 'الجبل', e: '⛰️' }, { n: 'النهر', e: '🏞️' }, { n: 'الصحراء', e: '🏜️' }
  ];
  var FRIENDS = [
    { n: 'صاحبه الطاووس', e: '🦚' }, { n: 'صاحبته النحلة', e: '🐝' }, { n: 'صاحبه الحصان', e: '🐴' },
    { n: 'صاحبته البطة', e: '🦆' }, { n: 'صاحبه الثعلب', e: '🦊' }, { n: 'صاحبته السلحفاة', e: '🐢' }
  ];
  var THEMES = [
    {
      id: 'brave', name: 'الشجاعة', ico: '🦁', value: 'الشجاعة مش إنك متخافش، الشجاعة إنك تعمل الصح وانت خايف.',
      setup: ['كان في {place} أرنب صغير اسمه {hero}، وكان بيحب يلعب من الصبح.', 'في يوم، سمع صوت غريب جاي من ورا الشجرة.', 'وقف مكانه وقال: أنا خايف شوية، بس هشوف إيه الحكاية.'],
      turn: ['قرب خطوة خطوة، ولقى عصفور صغير واقع من عشه.', 'العصفور قال بصوت واطي: مش عارف أرجع فوق.'],
      fix: ['{hero} طلع على غصن واطي، ومد إيده للعصفور.', 'شاله بحنية ورجّعه للعش، والعصفور غنّى له أغنية حلوة.'],
      end: ['رجع {hero} لبيته وهو حاسس إن قلبه بقى أكبر شوية.', 'نام وهو بيبتسم، والنجوم بتبص عليه من الشباك.']
    },
    {
      id: 'truth', name: 'الصدق', ico: '💚', value: 'الصدق بيريح القلب، والغلط بيتصلح لما نقوله.',
      setup: ['{hero} كان بيلعب في {place} بكرة جميلة.', 'الكرة طارت وخبطت كوباية على الطرابيزة، والكوباية وقعت.', 'وقف {hero} وبص على الشقوق، وحس إن وشه بقى سخن.'],
      turn: ['فكر يقول: مفيش حد شافني، وأنا أمشي.', 'بس قلبه قال له: لو مش قلت، هفضل فاكرها طول اليوم.'],
      fix: ['راح لصاحبه وقال: أنا آسف، أنا اللي كسرت الكوباية.', 'صاحبه قال: شكرًا إنك قلت الحقيقة، الكوباية بتتعوض، بس الصدق مش بيتعوض.'],
      end: ['حس {hero} إن حمولة كبيرة نزلت من على كتفه.', 'نام مرتاح، لأن مفيش حاجة مخبية في قلبه.']
    },
    {
      id: 'share', name: 'المشاركة', ico: '🤝', value: 'اللي بنشاركه بيبقى أحلى من اللي بنخبيه.',
      setup: ['{hero} كان عنده كيس فطائر دافية من {place}.', 'قعد تحت الشجرة يفتح الكيس، والريحة وصلت لكل حاجة حواليه.', 'شاف {friend} واقف من بعيد بيبص.'],
      turn: ['{hero} فكر: لو خدت الكيس لوحدي، هخلصه بسرعة.', 'بس بعدين بص تاني، ولقى صاحبه جعان.'],
      fix: ['نده عليه وقال: تعال، فيه حاجة دافية نتقاسمها.', 'قعدوا الاتنين ياكلوا ويضحكوا، والفطيرة الواحدة بقت طعمها أحلى.'],
      end: ['{hero} اكتشف إن الكيس خلص، بس قلبه اتملى.', 'نام وهو فاكر ضحكة صاحبه.']
    },
    {
      id: 'patience', name: 'الصبر', ico: '🌱', value: 'الحاجة الحلوة بتحتاج وقت، والصبر بيكبر معانا.',
      setup: ['في {place}، {hero} زرع بذرة صغيرة في تراب طري.', 'كل يوم كان بيروح يسقيها ويسألها: إنتي فين؟', 'وكل يوم كان يلاقي تراب بس.'],
      turn: ['زهق في يوم وقال: مفيش فايدة، هسيبها.', 'بس بعدين افتكر إن البذرة تحت الأرض بتشتغل وهو مش شايف.'],
      fix: ['كمل سقي كل يوم، وقعد جنبها يحكي لها حكاية.', 'وفي يوم صغير، طلعت ورقة خضرا صغيرة من التراب.'],
      end: ['{hero} فهم إن في حاجات بتحصل في الهدوء، من غير ما نستعجلها.', 'نام وهو متطمن إن بكرة فيه حاجة حلوة بتكبر.']
    },
    {
      id: 'clean', name: 'النظافة', ico: '🫧', value: 'النضافة مش رفاهية، النضافة بتخلي الجسم مرتاح وقوي.',
      setup: ['{hero} رجع من اللعب في {place} وإيديه مليانة تراب.', 'ماما قالت: اغسل إيديك قبل الأكل.', '{hero} قال: أصل أنا جعان جدًا.'],
      turn: ['قعد على السفرة ومد إيده للطبق.', 'بص على إيده، وشاف التراب تحت ضافره.'],
      fix: ['قام غسل إيديه بالمية والصابون، وعد لحد عشرين وهو بيفرك.', 'رجع للسفرة وقال: الأكل طعمه أحلى وانا نضيف.'],
      end: ['{hero} خلى غسل الإيد عادة قبل كل أكل.', 'نام وهو حاسس إنه مرتاح ونضيف.']
    },
    {
      id: 'friend', name: 'الصداقة', ico: '💛', value: 'الصاحب الحقيقي هو اللي يفضل جنبك وانت مش أحسن حالك.',
      setup: ['{hero} و{friend} كانوا أصحاب بيلعبوا كل يوم في {place}.', 'في يوم، {hero} تعب ومقدرش يطلع يلعب.', 'قعد في البيت، والوقت بقى طويل وهادي.'],
      turn: ['افتكر إن أصحابه هيلعبوا من غيره وينسوه.', 'بس بعد شوية، سمع طرق على الباب.'],
      fix: ['كان {friend} واقف ومعاه حكاية وحاجة سخنة يشربها.', 'قعد جنبه وقال: أنا مش جاي ألعب، أنا جاي أقعد معاك.'],
      end: ['{hero} حس إن الصداقة مش لعب بس.', 'نام وهو عارف إن فيه حد فاكره.']
    },
    {
      id: 'learn', name: 'حب العلم', ico: '🔎', value: 'السؤال مش عيب، السؤال أول خطوة في العلم.',
      setup: ['{hero} كان بيسأل عن كل حاجة في {place}.', 'ليه السما زرقا؟ ليه النملة شايلة أكتر من وزنها؟', 'الناس كانت تقول: أسئلة كتير يا {hero}.'],
      turn: ['في يوم لقى نملة ماشية في خط مستقيم ومش بتتوه.', 'سأل: هي بتعرف الطريق إزاي؟ ومحدش رد.'],
      fix: ['قرر يراقبها بنفسه، وقعد يعدّ وهي ماشية.', 'اكتشف إن النمل بيتبع أثر بسيبه اللي قبله، وكتب الاكتشاف في كراسته.'],
      end: ['{hero} فهم إن اللي بيسأل بيلاقي، واللي بيلاحظ بيتعلم.', 'نام وهو عنده سؤال جديد لبكرة.']
    },
    {
      id: 'thanks', name: 'الشكر', ico: '🌟', value: 'كلمة شكر صغيرة بتفرق كتير في قلب اللي بيساعد.',
      setup: ['{hero} كان بيلعب في {place} لما الشمس بقت قوية.', 'كان عطشان ومحتاج ظل.', '{friend} جه وفتح شمسية كبيرة فوق راسه.'],
      turn: ['{hero} شرب وسكت، ونسي يقول حاجة.', 'بعد شوية حس إن في حاجة ناقصة، مش عارف إيه.'],
      fix: ['رجع لصاحبه وقال: شكرًا، انت أنقذت يومي.', 'وش صاحبه نور، وقال: الكلمة دي أحلى من الشمسية.'],
      end: ['{hero} بقى يقول شكرًا لكل حد بيساعده.', 'نام وهو فاكر إن الكلمة الحلوة بترجع لصاحبها.']
    },
    {
      id: 'mercy', name: 'الرحمة', ico: '🕊️', value: 'الرحمة بالحيوان الصغير علامة قلب كبير.',
      setup: ['{hero} كان راجع من {place} ولقى عصفور صغير على الأرض.', 'جناحه كان متعب، ومش قادر يطير.', '{hero} قرب منه، والعصفور خاف.'],
      turn: ['فكر يسيبه ويمشي، أصل هو مش دكتور عصافير.', 'بس العصفور كان بيرتعش، وده خلاه يقف.'],
      fix: ['حطه في علبة دافية، وحط له مية وحبوب.', 'بعد يومين، العصفور بقى بيقف على رجليه تاني.'],
      end: ['فتح {hero} العلبة، والعصفور طار ولف حواليه مرة.', 'نام وهو فاكر إن في قلبه حاجة حلوة زادت.']
    },
    {
      id: 'courage_night', name: 'الهدوء بالليل', ico: '🌙', value: 'الظلمة مش وحشة، الظلمة وقت الراحة والنجوم.',
      setup: ['الليل جه على {place}، والنور بقى هادي.', '{hero} كان في سريره، وسمع صوت الهوا في الشباك.', 'حس إن الصوت غريب شوية.'],
      turn: ['غطى نفسه وقال: أنا مش خايف.', 'بس إيده كانت ماسكة في الغطا.'],
      fix: ['افتكر إن الصوت ده الهوا بيروح وييجي، وإن النجوم بتفضل مكانها.', 'فتح عينه وبص من الشباك، ولقى السما مليانة نجوم.'],
      end: ['عد النجوم لحد ما عينه تعبت.', 'نام، والهوا غنّى له أغنية واطية.']
    }
  ];

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function fill(s, ctx) { return s.replace(/\{hero\}/g, ctx.hero).replace(/\{place\}/g, ctx.place).replace(/\{friend\}/g, ctx.friend); }
  function band(age) { return age <= 3 ? 1 : (age <= 5 ? 2 : (age <= 7 ? 3 : 4)); }

  function generate(age, themeId) {
    var theme = themeId ? THEMES.filter(function (t) { return t.id === themeId; })[0] : pick(THEMES);
    var heroObj = pick(HEROES), placeObj = pick(PLACES), friendObj = pick(FRIENDS);
    var childName = UI.S().child.name;
    var hero = (age <= 4 && childName) ? childName : heroObj.n;
    var ctx = { hero: hero, place: placeObj.n, friend: friendObj.n };
    var b = band(age);
    var paras = [];
    var setup = theme.setup.map(function (s) { return fill(s, ctx); });
    var turn = theme.turn.map(function (s) { return fill(s, ctx); });
    var fix = theme.fix.map(function (s) { return fill(s, ctx); });
    var end = theme.end.map(function (s) { return fill(s, ctx); });

    if (b === 1) {
      paras.push(setup[0] + ' ' + setup[1]);
      paras.push(turn[0] + ' ' + fix[0]);
      paras.push(fix[1] ? fix[1] : '');
      paras.push(end[0] + ' ' + end[1]);
    } else if (b === 2) {
      paras.push(setup.join(' '));
      paras.push(turn.join(' '));
      paras.push(fix.join(' '));
      paras.push(end.join(' '));
    } else if (b === 3) {
      paras.push(setup.join(' '));
      paras.push(turn.join(' ') + ' وقعد يفكر: أعمل إيه؟');
      paras.push(fix.join(' ') + ' وحس بفرق كبير جواه.');
      paras.push(end.join(' '));
    } else {
      paras.push(setup.join(' '));
      paras.push(turn.join(' ') + ' ووقف لحظة يسأل نفسه: أنا عايز أطلع منها إيه؟');
      paras.push(fix.join(' ') + ' وده خلاه يفتكر موقف تاني حصل معاه قبل كده.');
      paras.push(end.join(' ') + ' وقبل ما ينام، فكر إن الحكاية دي ممكن تحصل لأي حد، وإن اللي بيفرق هو الاختيار.');
    }
    paras = paras.filter(function (p) { return p && p.trim(); });
    var title = 'حكاية ' + theme.name + ' — ' + hero;
    var text = paras.join('\n\n');
    var questions = [
      'إيه اللي {hero} عمله في الآخر؟'.replace('{hero}', hero),
      'لو انت مكانه، كنت هتعمل إيه؟',
      theme.name === 'الصدق' ? 'إيه أصعب حاجة في إننا نقول الحقيقة؟' : 'إيه أحلى حاجة في الحكاية؟'
    ].slice(0, b >= 3 ? 3 : 2);
    return { id: 'st-' + Date.now(), ts: Date.now(), age: age, theme: theme.id, themeName: theme.name, title: title, text: text, moral: theme.value, questions: questions, src: 'offline', emoji: theme.ico + ' ' + heroObj.e };
  }

  /* ---------- views ---------- */
  V.stories = function () {
    var S = UI.S(), age = S.child.age;
    var lib = S.stories.slice().reverse();
    return '<div class="section"><div class="section-head"><h2>حكايات قبل النوم</h2><span class="hint">' + UI.bandName(age) + '</span></div>' +
      '<p class="small muted">الحكاية بتتولد على مقاس سن الطفل: طولها، كلماتها، والقيمة اللي فيها. المحرك المدمج بيشتغل أوفلاين، ومفيش حكاية scary أو فيها عنف.</p></div>' +
      '<div class="card"><h3>حكاية جديدة</h3>' +
      '<label class="field"><span>القيمة (اختياري)</span><select id="stTheme"><option value="">أي قيمة</option>' +
      THEMES.map(function (t) { return '<option value="' + t.id + '">' + t.ico + ' ' + t.name + '</option>'; }).join('') + '</select></label>' +
      '<button class="btn block" data-action="stNew">اقرا لي حكاية 📖</button>' +
      '<div class="row" style="margin-top:10px"><button class="btn ghost small" data-action="stAI">حكاية بالذكاء الاصطناعي ✨</button></div>' +
      '<p class="src">' + (S.settings.key ? 'المفتاح محفوظ على جهازك · المزوّد: ' + h(S.settings.provider) : 'من غير مفتاح: المحرك المدمج بس. تقدر تحط مفتاحك في الإعدادات.') + '</p></div>' +
      '<div class="section" style="margin-top:18px"><div class="section-head"><h2>مكتبتك</h2><span class="hint">' + num(S.stories.length) + ' حكاية</span></div>' +
      (lib.length ? '<div class="rows">' + lib.map(function (s) {
        return '<div class="rowitem" data-action="stOpen" data-id="' + s.id + '"><div class="ico">' + h((s.emoji || '📖').split(' ')[0]) + '</div><div class="body">' +
          '<div class="title">' + h(s.title) + '</div><div class="meta">سن ' + num(s.age) + ' · ' + h(s.themeName || '') + ' · ' + (s.src === 'ai' ? 'ذكاء اصطناعي' : 'محرك مبدع') + '</div></div></div>';
      }).join('') + '</div>' : '<div class="card"><p class="small muted">لسه مفيش حكايات محفوظة. أول حكاية هتتحفظ هنا لوحدها.</p></div>') + '</div>';
  };
  A.stNew = function () {
    var sel = document.getElementById('stTheme');
    var s = generate(UI.S().child.age, sel ? sel.value : '');
    saveStory(s); openStory(s.id);
  };
  function saveStory(s) {
    var S = UI.S();
    S.stories.push(s);
    if (S.stories.length > 60) S.stories = S.stories.slice(-60);
    UI.addStars(1); UI.logEvent('story', s.id, s.themeName);
    UI.save();
  }
  A.stOpen = function (el) { openStory(el.getAttribute('data-id')); };
  function openStory(id) {
    var s = UI.S().stories.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var body = s.text.split('\n\n').map(function (p) { return '<p>' + h(p) + '</p>'; }).join('');
    UI.go('stories');
    UI.sheet('<h3>' + h(s.title) + '</h3>' +
      '<div class="storytext" style="margin-top:10px">' + body +
      '<div class="moral"><b>الحكاية علمتنا:</b> ' + h(s.moral) + '</div></div>' +
      (s.questions && s.questions.length ? '<div class="card" style="margin-top:12px"><h3>أسئلة بعد الحكاية</h3>' +
        s.questions.map(function (q) { return '<div class="kv"><span>' + h(q) + '</span></div>'; }).join('') + '</div>' : '') +
      '<div class="row" style="margin-top:14px">' +
      '<button class="btn" data-action="stRead" data-id="' + s.id + '">🔊 اسمعها</button>' +
      '<button class="btn soft" data-action="stStop">⏹ وقف</button>' +
      '<button class="btn ghost" data-action="stDel" data-id="' + s.id + '">امسح</button></div>' +
      '<p class="src">' + (s.src === 'ai' ? 'اتولدت بمفتاحك على جهازك · ' + h(s.provider || '') : 'من المحرك المدمج داخل التطبيق') + '</p>');
  }
  A.stRead = function (el) {
    var s = UI.S().stories.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
    if (s) UI.speak(s.title + '. ' + s.text + ' ' + s.moral);
  };
  A.stStop = function () { UI.stopSpeak(); };
  A.stDel = function (el) {
    var id = el.getAttribute('data-id');
    UI.S().stories = UI.S().stories.filter(function (x) { return x.id !== id; });
    UI.save(); UI.closeSheet(); UI.render(); UI.toast('اتمسحت');
  };

  /* ---------- AI ---------- */
  var PROVIDERS = {
    openai: { url: 'https://api.openai.com/v1/chat/completions', model: 'gpt-4o-mini' },
    openrouter: { url: 'https://openrouter.ai/api/v1/chat/completions', model: 'openai/gpt-4o-mini' },
    groq: { url: 'https://api.groq.com/openai/v1/chat/completions', model: 'llama-3.3-70b-versatile' },
    mistral: { url: 'https://api.mistral.ai/v1/chat/completions', model: 'mistral-small-latest' },
    gemini: { url: 'https://generativelanguage.googleapis.com/v1beta/models/', model: 'gemini-2.0-flash' }
  };
  function buildPrompt(age, themeName) {
    var words = age <= 3 ? 80 : (age <= 5 ? 140 : (age <= 7 ? 220 : 320));
    return 'اكتب حكاية قبل النوم لطفل عمره ' + age + ' سنة باللهجة المصرية البسيطة.\n' +
      'الشروط: حكاية واحدة بعنوان، من ' + Math.round(words * 0.8) + ' لـ' + Math.round(words * 1.3) + ' كلمة، جمل قصيرة، مفردات على قد السن، بطل الحكاية حيوان لطيف' +
      (UI.S().child.name ? ' أو الطفل اسمه ' + UI.S().child.name : '') + '. ' +
      'القيمة: ' + (themeName || 'قيمة أخلاقية مناسبة') + '. ' +
      'ممنوع تمامًا: أي رعب، ظلام مخيف، موت، عنف، وحوش، صراخ، أو نهاية مقلقة. ممنوع أسئلة للطفل في آخر الحكاية. ' +
      'النهاية تكون هادية تساعد على النوم. وبعد الحكاية سطر واحد اسمه «الحكاية علمتنا:» فيه القيمة بجملة واحدة. ' +
      'اكتب النص فقط من غير أي مقدمات أو شرح.';
  }
  A.stAI = function () {
    var S = UI.S();
    if (!S.settings.key) { UI.sheet('<h3>محتاج مفتاح</h3><p class="small">الحكايات بالذكاء الاصطناعي محتاجة مفتاح مجاني من مزوّد تختاره. من غير مفتاح، المحرك المدمج بيولّد حكايات لكل سن وبيشتغل أوفلاين.</p><div class="row" style="margin-top:12px"><button class="btn" data-action="go" data-route="settings">افتح الإعدادات</button><button class="btn soft" data-action="closeSheet">تمام</button></div>');
      return; }
    var sel = document.getElementById('stTheme');
    var themeName = sel && sel.value ? (THEMES.filter(function (t) { return t.id === sel.value; })[0] || {}).name : '';
    var p = PROVIDERS[S.settings.provider] || PROVIDERS.openai;
    var model = S.settings.model || p.model;
    var key = S.settings.key;
    UI.sheet('<h3>بكتب الحكاية…</h3><p class="small muted">ثانية واحدة، ده بيستخدم مفتاحك عند ' + h(S.settings.provider) + '.</p>');
    var req;
    if (S.settings.provider === 'gemini') {
      req = fetch(p.url + model + ':generateContent?key=' + encodeURIComponent(key), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: buildPrompt(S.child.age, themeName) }] }], safetySettings: [] })
      }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status)); return j; }); })
        .then(function (j) {
          var t = j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts.map(function (x) { return x.text; }).join('');
          if (!t) throw new Error('رد فاضي');
          return t;
        });
    } else {
      req = fetch(p.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
        body: JSON.stringify({ model: model, temperature: 0.85, messages: [{ role: 'user', content: buildPrompt(S.child.age, themeName) }] })
      }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status)); return j; }); })
        .then(function (j) {
          var t = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
          if (!t) throw new Error('رد فاضي');
          return t;
        });
    }
    req.then(function (text) {
      var moral = '';
      var m = text.match(/الحكاية علمتنا[::]\s*(.+)/);
      if (m) { moral = m[1].trim(); text = text.replace(m[0], '').trim(); }
      var lines = text.split('\n').filter(function (l) { return l.trim(); });
      var title = lines.length && lines[0].length < 80 ? lines.shift().replace(/^#+\s*/, '').trim() : 'حكاية ' + (themeName || 'قبل النوم');
      var s = {
        id: 'st-' + Date.now(), ts: Date.now(), age: S.child.age, theme: 'ai', themeName: themeName || 'قيمة',
        title: title, text: lines.join('\n\n'), moral: moral || 'الحكاية علمتنا نكون طيبين.', questions: [], src: 'ai', provider: S.settings.provider, emoji: '✨ 📖'
      };
      saveStory(s); openStory(s.id);
    }).catch(function (err) {
      UI.sheet('<h3>المزوّد رفض الطلب</h3><p class="small">' + h(err.message || 'خطأ غير معروف') + '</p>' +
        '<p class="small muted">اتأكد من المفتاح والموديل في الإعدادات، أو استخدم المحرك المدمج اللي بيشتغل أوفلاين.</p>' +
        '<div class="row" style="margin-top:12px"><button class="btn" data-action="go" data-route="settings">الإعدادات</button><button class="btn soft" data-action="closeSheet">تمام</button></div>');
    });
  };
  window.Stories = { generate: generate, THEMES: THEMES };
})();
