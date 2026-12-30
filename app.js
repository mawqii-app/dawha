/* دوحة — التطبيق الأساسي: الحالة، التنقل، الرئيسية، الرعاية، المتجر، المهارات، الروتين، الأنشطة، ولي الأمر، الإعدادات */
(function () {
  'use strict';

  var D = { care: null, skills: null, activities: null, store: null, quran: null, quranQpc: null };
  var KEY = 'dawha.v1';
  var ROUTE = (location.hash || '').replace(/^#/, '') || 'home';
  var CTX = {};

  /* ---------- helpers ---------- */
  function h(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(n) { return String(n).replace(/\d/g, function (d) { return '0123456789'[d]; }); }
  function money(n) { return num(Math.round(n * 100) / 100) + ' ج'; }
  function byId(id) { return document.getElementById(id); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function daysAgo(ts) { return (Date.now() - ts) / 86400000; }

  var DEFAULTS = {
    v: 1,
    child: { name: '', age: 4, avatar: '🦊' },
    stars: 0,
    badges: [],
    games: {},
    stories: [],
    quran: { mem: {}, plan: { surah: 112, perDay: 1, log: {}, rewards: 0 } },
    skills: {},
    routine: null,
    careRead: {},
    storeFav: [],
    settings: { sound: true, rate: 0.9, provider: 'openai', key: '', model: '' },
    log: [],
    created: Date.now()
  };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  var S = (function () {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    var base = clone(DEFAULTS);
    if (!raw) return base;
    try {
      var p = JSON.parse(raw);
      Object.keys(p).forEach(function (k) { base[k] = p[k]; });
      base.settings = Object.assign({}, DEFAULTS.settings, p.settings || {});
      base.quran = Object.assign({}, DEFAULTS.quran, p.quran || {});
      return base;
    } catch (e) { return base; }
  })();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ }
  }
  function logEvent(kind, id, detail) {
    S.log.push({ ts: Date.now(), kind: kind, id: id, detail: detail || '' });
    if (S.log.length > 800) S.log = S.log.slice(-800);
    save();
  }

  /* ---------- sound + voice ---------- */
  var actx = null;
  function beep(kind) {
    if (!S.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.connect(g); g.connect(actx.destination);
      var now = actx.currentTime;
      if (kind === 'ok') { o.frequency.value = 660; o.type = 'sine'; g.gain.setValueAtTime(.12, now); g.gain.exponentialRampToValueAtTime(.001, now + .22); o.start(now); o.stop(now + .24); }
      else if (kind === 'win') {
        [523, 659, 784].forEach(function (f, i) {
          var oo = actx.createOscillator(), gg = actx.createGain();
          oo.connect(gg); gg.connect(actx.destination); oo.frequency.value = f; oo.type = 'sine';
          gg.gain.setValueAtTime(.0001, now + i * .12); gg.gain.exponentialRampToValueAtTime(.14, now + i * .12 + .02);
          gg.gain.exponentialRampToValueAtTime(.001, now + i * .12 + .2);
          oo.start(now + i * .12); oo.stop(now + i * .12 + .22);
        });
        return;
      } else { o.frequency.value = 220; o.type = 'triangle'; g.gain.setValueAtTime(.1, now); g.gain.exponentialRampToValueAtTime(.001, now + .3); o.start(now); o.stop(now + .32); }
    } catch (e) { /* no audio */ }
  }
  var voice = { on: false };
  function speak(text, onEnd) {
    if (!('speechSynthesis' in window)) { if (onEnd) onEnd(); return; }
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-EG';
    u.rate = S.settings.rate || 0.9;
    var vs = window.speechSynthesis.getVoices() || [];
    var ar = vs.filter(function (v) { return /ar/i.test(v.lang); });
    if (ar.length) u.voice = ar[0];
    u.onend = function () { voice.on = false; if (onEnd) onEnd(); };
    u.onerror = function () { voice.on = false; if (onEnd) onEnd(); };
    voice.on = true;
    window.speechSynthesis.speak(u);
  }
  function stopSpeak() { try { window.speechSynthesis.cancel(); } catch (e) {} voice.on = false; }

  function toast(msg, ms) {
    var t = byId('toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.hidden = true; }, ms || 1900);
  }
  function sheet(html) {
    var s = byId('sheet');
    s.innerHTML = '<div class="sheet-inner">' + html + '</div>';
    s.hidden = false;
    s.onclick = function (e) { if (e.target === s) closeSheet(); };
  }
  function closeSheet() { var s = byId('sheet'); s.hidden = true; s.innerHTML = ''; }

  /* ---------- data ---------- */
  function loadJSON(path) {
    return fetch(path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' ' + r.status);
      return r.json();
    });
  }
  function applyData(o) {
    D.care = o.care; D.skills = o.skills; D.activities = o.activities; D.store = o.store; D.quran = o.quran; D.quranQpc = o.quranQpc;
    if (!S.routine) { S.routine = defaultRoutine(S.child.age); save(); }
    render();
    if (!S.child.name) onboard();
  }
  function boot() {
    if (window.DAWDATA) { applyData(window.DAWDATA); return; }
    Promise.all([
      loadJSON('data/care.json').catch(function () { return null; }),
      loadJSON('data/skills.json').catch(function () { return null; }),
      loadJSON('data/activities.json').catch(function () { return null; }),
      loadJSON('data/store.json').catch(function () { return null; }),
      loadJSON('data/quran.json').catch(function () { return null; })
    ]).then(function (res) {
      D.care = res[0]; D.skills = res[1]; D.activities = res[2]; D.store = res[3]; D.quran = res[4];
      if (!S.routine) { S.routine = defaultRoutine(S.child.age); save(); }
      render();
      if (!S.child.name) onboard();
    });
  }
  function defaultRoutine(age) {
    if (age <= 3) return { wake: '07:00', breakfast: '07:30', play: '09:00', learn: '10:30', lunch: '12:30', nap: '14:00', outside: '16:30', dinner: '19:00', story: '20:00', sleep: '20:30' };
    if (age <= 5) return { wake: '07:00', breakfast: '07:30', learn: '09:30', play: '11:00', lunch: '13:00', nap: '14:00', outside: '16:30', dinner: '19:30', story: '20:30', sleep: '21:00' };
    if (age <= 7) return { wake: '06:45', breakfast: '07:15', learn: '08:30', play: '11:00', lunch: '13:30', outside: '16:00', dinner: '19:30', story: '20:30', sleep: '21:00' };
    return { wake: '06:30', breakfast: '07:00', learn: '08:00', play: '11:00', lunch: '13:30', outside: '16:00', dinner: '20:00', story: '21:00', sleep: '21:30' };
  }
  var ROUTINE_LABELS = {
    wake: ['الصحيان', '☀️'], breakfast: ['الفطار', '🥣'], learn: ['نشاط تعليمي', '📚'], play: ['لعب حر', '🧸'],
    lunch: ['الغدا', '🍲'], nap: ['قيلولة', '😴'], outside: ['خروج/حركة', '⚽'], dinner: ['العشا', '🍽️'],
    story: ['حكاية قبل النوم', '🌙'], sleep: ['النوم', '🛏️']
  };
  function bandOf(age) {
    if (age <= 3) return 'b2'; if (age <= 5) return 'b4'; if (age <= 7) return 'b6'; return 'b8';
  }
  function bandName(age) {
    if (age <= 3) return '٢–٣ سنين'; if (age <= 5) return '٤–٥ سنين'; if (age <= 7) return '٦–٧ سنين'; return '٨–١٠ سنين';
  }

  /* ---------- shell ---------- */
  var TABS = [
    { r: 'home', t: 'الرئيسية', i: '🏠' },
    { r: 'games', t: 'ألعاب', i: '🎲' },
    { r: 'stories', t: 'حكايات', i: '📖' },
    { r: 'quran', t: 'قرآن', i: '🕌' },
    { r: 'care', t: 'رعاية', i: '🍎' }
  ];
  function renderShell() {
    var tb = byId('topbar');
    tb.innerHTML = '<div class="brand"><div class="brand-mark">🌳</div><div><div class="brand-name">دوحة</div>' +
      '<div class="brand-sub">' + (S.child.name ? h(S.child.name) + ' · ' + bandName(S.child.age) : 'عالم طفلك') + '</div></div></div>' +
      '<div class="top-spacer"></div>' +
      '<div class="pill">⭐ ' + num(S.stars) + '</div>' +
      '<button class="iconbtn" data-action="go" data-route="parent" aria-label="ولي الأمر" style="margin-inline-start:8px">👤</button>';
    var nb = byId('tabbar');
    nb.innerHTML = TABS.map(function (t) {
      return '<button class="tab" data-action="go" data-route="' + t.r + '" aria-current="' + (ROUTE === t.r || (ROUTE.indexOf(t.r) === 0 && t.r !== 'home') ? 'true' : 'false') + '">' +
        '<span class="ti">' + t.i + '</span><span>' + t.t + '</span></button>';
    }).join('');
  }
  function render() {
    renderShell();
    var v = byId('view');
    var fn = VIEWS[ROUTE.split(':')[0]] || VIEWS.home;
    v.innerHTML = fn(ROUTE.split(':')[1]);
    v.scrollTop = 0;
    window.scrollTo(0, 0);
    if (typeof fn.after === 'function') fn.after(ROUTE.split(':')[1]);
  }
  function go(route) {
    stopSpeak(); ROUTE = route; closeSheet();
    try { history.replaceState(null, '', '#' + route); } catch (e) {}
    render();
  }
  function addStars(n) { S.stars += n; save(); renderShell(); }

  /* ---------- home ---------- */
  function viewHome() {
    var age = S.child.age, name = S.child.name || 'صاحبي';
    var hour = new Date().getHours();
    var greet = hour < 12 ? 'صباح الخير' : (hour < 18 ? 'نهارك سعيد' : 'مسا الخير');
    var mastered = Object.keys(S.skills).filter(function (k) { return S.skills[k].level === 2; }).length;
    return '' +
      '<div class="hero">' +
        '<h1>' + greet + ' يا ' + h(name) + ' 👋</h1>' +
        '<p>النهاردة نلعب، نقرا حكاية، نسمع آية، ونتعلم حاجة جديدة — كله على جهازك ومن غير نت.</p>' +
        '<div class="hero-row"><div class="hero-chip">🎂 ' + num(age) + ' سنة</div><div class="hero-chip">🎯 ' + num(mastered) + ' مهارة اتقنتها</div></div>' +
      '</div>' +
      '<div class="section"><div class="section-head"><h2>نبدأ بإيه؟</h2></div><div class="tiles">' +
        tile('games', '🎲', 'ألعاب تعليمية', 'حروف، أرقام، ذاكرة، ومنطق — بمستوى سنك', '') +
        tile('stories', '📖', 'حكاية قبل النوم', 'حكاية بتتولد كل مرة على مقاس سنك', 'coral') +
        tile('quran', '🕌', 'قرآني', 'استمع، كرر، واحفظ بخطة أسبوعية صغيرة', 'gold') +
        tile('care', '🍎', 'تغذية ورعاية', 'نوم، أكل، أسنان، وتطور — بمصادر رسمية', 'blue') +
      '</div></div>' +
      '<div class="section"><div class="section-head"><h2>أدوات البيت</h2><span class="hint">مع ولي الأمر</span></div><div class="tiles">' +
        tile('skills', '🗺️', 'خريطة المهارات', 'إيه اللي اتقنه وإيه اللي محتاج تشجيع', '') +
        tile('routine', '🕒', 'روتين اليوم', 'نوم وأكل ونشاط بشكل واضح للطفل', 'gold') +
        tile('offscreen', '🧺', 'أنشطة من غير شاشة', '٢٠ نشاط من حاجات البيت', 'coral') +
        tile('store', '🎁', 'هدايا ومهارات', 'أرخص سعر في مصر لكل لعبة + رابط القطعة', 'blue') +
      '</div></div>' +
      '<div class="section"><div class="card"><h3>ليه دوحة؟</h3>' +
        '<p class="small muted">مجاني بالكامل، مفيش إعلانات، مفيش حساب، ومفيش أي بيانات بتطلع من جهازك. القرآن من مصحف موثّق بصوته، والتغذية بمصادر رسمية مكتوبة جنب كل نصيحة. وبيشتغل من غير نت بعد أول فتحة.</p>' +
        '<div class="row" style="margin-top:12px"><button class="btn soft small" data-action="go" data-route="about">المنهجية والمصادر</button>' +
        '<button class="btn ghost small" data-action="go" data-route="parent">وضع ولي الأمر</button></div></div></div>';
  }
  function tile(route, ico, t, d, cls) {
    return '<button class="tile ' + (cls || '') + '" data-action="go" data-route="' + route + '">' +
      '<span class="ico">' + ico + '</span><span class="t">' + h(t) + '</span><span class="d">' + h(d) + '</span></button>';
  }

  /* ---------- care ---------- */
  function careCats() { return (D.care && D.care.categories) || []; }
  function viewCare() {
    if (!D.care) return '<div class="card">جارٍ تحميل المحتوى…</div>';
    var age = S.child.age;
    var cat = CTX.careCat || 'all';
    var list = [];
    careCats().forEach(function (c) {
      if (cat !== 'all' && c.id !== cat) return;
      c.items.forEach(function (it) {
        if (age >= it.ages[0] && age <= it.ages[1]) list.push({ c: c, it: it });
      });
    });
    var srcNames = {};
    Object.keys(D.care.sources).forEach(function (k) { srcNames[k] = D.care.sources[k]; });
    return '' +
      '<div class="section"><div class="section-head"><h2>تغذية ورعاية</h2><span class="hint">' + bandName(age) + '</span></div>' +
      '<div class="warn">' + h(D.care.disclaimer) + '</div></div>' +
      '<div class="filterbar"><div class="chips">' +
        '<button class="chip" data-action="careCat" data-cat="all" aria-pressed="' + (cat === 'all') + '">الكل</button>' +
        careCats().map(function (c) {
          return '<button class="chip" data-action="careCat" data-cat="' + c.id + '" aria-pressed="' + (cat === c.id) + '">' + c.icon + ' ' + h(c.name) + '</button>';
        }).join('') +
      '</div></div>' +
      '<div class="rows">' + list.map(function (x) {
        return '<div class="rowitem" data-action="careItem" data-id="' + x.it.id + '">' +
          '<div class="ico">' + x.c.icon + '</div><div class="body">' +
          '<div class="title">' + h(x.it.title) + '</div>' +
          '<div class="meta">' + h(x.c.name) + ' · ' + h(x.it.src.map(function (s) { return srcNames[s].org; }).join(' + ')) + '</div>' +
          '</div><span class="badge">اقرا</span></div>';
      }).join('') + '</div>' +
      (list.length ? '' : '<div class="card"><p>مفيش بنود للعمر ده في القسم ده.</p></div>') +
      '<div class="card" style="margin-top:14px"><h3>مصادر القسم</h3>' + Object.keys(D.care.sources).map(function (k) {
        var s = D.care.sources[k];
        return '<div class="kv"><span>' + h(s.org) + ' — ' + h(s.name) + '</span><a href="' + h(s.url) + '" target="_blank" rel="noopener">المصدر ↗</a></div>';
      }).join('') + '<p class="src">آخر تحقق من الصفحات: ' + h(D.care.checked) + '</p></div>';
  }
  function openCareItem(id) {
    var found = null;
    careCats().forEach(function (c) { c.items.forEach(function (it) { if (it.id === id) found = { c: c, it: it }; }); });
    if (!found) return;
    var it = found.it;
    S.careRead[id] = Date.now(); save();
    sheet('<h3>' + h(it.title) + '</h3><p style="margin:10px 0 14px">' + h(it.text) + '</p>' +
      it.src.map(function (s) {
        var src = D.care.sources[s];
        return '<div class="kv"><span>' + h(src.org) + ' — ' + h(src.name) + '<br><span class="tiny muted">' + h(src.date) + '</span></span>' +
          '<a href="' + h(src.url) + '" target="_blank" rel="noopener">افتح ↗</a></div>';
      }).join('') +
      '<div class="warn" style="margin-top:12px">' + h(D.care.disclaimer) + '</div>' +
      '<div class="row" style="margin-top:14px"><button class="btn soft" data-action="closeSheet">تمام</button></div>');
  }
  window.UI = {
    h: h, num: num, money: money, beep: beep, speak: speak, stopSpeak: stopSpeak, toast: toast, sheet: sheet, closeSheet: closeSheet,
    go: go, save: save, S: function () { return S; }, D: function () { return D; }, addStars: addStars, logEvent: logEvent,
    render: render, renderShell: renderShell, bandOf: bandOf, bandName: bandName, today: today, defaultRoutine: defaultRoutine,
    ROUTINE_LABELS: ROUTINE_LABELS, daysAgo: daysAgo
  };

  /* ---------- global click handling ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var a = el.getAttribute('data-action');
    var fn = ACTIONS[a];
    if (fn) { e.preventDefault(); fn(el, e); }
  });

  var ACTIONS = {
    go: function (el) { go(el.getAttribute('data-route')); },
    closeSheet: function () { closeSheet(); },
    careCat: function (el) { CTX.careCat = el.getAttribute('data-cat'); render(); },
    careItem: function (el) { openCareItem(el.getAttribute('data-id')); },
    star: function (el) { addStars(1); toast('نجمة جديدة ⭐'); beep('ok'); },
    soundToggle: function () { S.settings.sound = !S.settings.sound; save(); render(); }
  };
  window.UI.ACTIONS = ACTIONS;
  window.UI.openCareItem = openCareItem;

  function onboard() {
    sheet('<h3>أهلاً بيك في دوحة 🌳</h3>' +
      '<p class="small">تطبيق واحد للطفل: ألعاب، حكايات، قرآن، ورعاية. مجاني، بلا إعلانات، وكله على جهازك.</p>' +
      '<label class="field"><span>اسم الطفل</span><input type="text" id="obName" placeholder="مثال: يوسف" maxlength="24"></label>' +
      '<label class="field"><span>السن</span><select id="obAge">' +
      [2,3,4,5,6,7,8,9,10].map(function(a){return '<option value="'+a+'"'+(a===4?' selected':'')+'>'+a+' سنة</option>';}).join('') +
      '</select></label>' +
      '<div class="field"><span>الشكل</span><div class="chips" id="obAv">' +
      ['🦊','🐼','🐯','🐨','🦁','🐰','🐸','🦉'].map(function(a,i){return '<button class="chip" data-action="obPick" data-v="'+a+'" aria-pressed="'+(i===0)+'" style="font-size:20px">'+a+'</button>';}).join('') +
      '</div></div>' +
      '<button class="btn block" data-action="obSave">يلا نبدأ</button>' +
      '<p class="src">مفيش حساب ومفيش بريد. البيانات دي بتتخزن في متصفح جهازك بس.</p>');
  }
  ACTIONS.obPick = function (el) {
    document.querySelectorAll('#obAv .chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
    el.setAttribute('aria-pressed', 'true');
  };
  ACTIONS.obSave = function () {
    var n = (document.getElementById('obName').value || '').trim();
    var a = Number(document.getElementById('obAge').value);
    var av = document.querySelector('#obAv .chip[aria-pressed="true"]');
    S.child.name = n || 'صاحبي';
    S.child.age = a;
    S.child.avatar = av ? av.getAttribute('data-v') : '🦊';
    S.routine = defaultRoutine(a);
    save(); closeSheet(); render();
    toast('أهلاً ' + S.child.name + ' 👋');
  };

  /* views registry filled by later files */
  var VIEWS = {};
  window.UI.VIEWS = VIEWS;
  VIEWS.home = viewHome;
  VIEWS.care = viewCare;
  VIEWS.about = function () { return viewAbout(); };

  function viewAbout() {
    var q = D.quran && D.quran.source ? D.quran.source : null;
    return '<div class="section"><div class="section-head"><h2>المنهجية والمصادر</h2></div>' +
      '<div class="card"><h3>القرآن</h3>' +
      '<p class="small">النص مبني من ملف Tanzil Uthmani 1.1 الأصلي <b>بلا أي تعديل</b>: كل آية مخزّنة زي ما المصدر كتبها بالحرف، والبسملة جزء من نص أول آية زي المصدر. الرسم العثماني، رواية حفص عن عاصم. المقارنة مع نسخ تانية (Quran.com وAlQuran.cloud وQPC) بتختلف في علامات الضبط بس — الحروف مطابقة ١٠٠٪ في الـ٥٧١ آية. تفاصيل الأرقام في verification-report.json في المستودع.</p>' +
      (q ? '<div class="kv"><span>عدد الآيات المضمّنة</span><span>' + num(571) + '</span></div>' +
        '<div class="kv"><span>النسخة</span><span>Tanzil Uthmani 1.1</span></div>' +
        '<div class="kv"><span>آخر مطابقة</span><span>' + h(q.checked) + '</span></div>' +
        '<div class="kv"><span>اختلافات في هيكل الكلمة</span><span>' + num(q.mismatches) + '</span></div>' : '') +
      '<p class="src">ملف النص: data/quran.json — وسكربت التحقق scripts/verify-quran.mjs في مستودع الكود بيعيد السحب والمقارنة.</p></div>' +
      '<div class="card"><h3>التغذية والرعاية</h3><p class="small">كل بند مكتوب جنبه مصدره: منظمة الصحة العالمية، يونيسف، المجلس الصحي المصري، هيئة الرعاية الصحية المصرية، وتوصيات الأكاديمية الأمريكية لطب النوم. المحتوى إرشاد عام مش تشخيص.</p></div>' +
      '<div class="card"><h3>الخصوصية</h3><p class="small">مفيش إعلانات، مفيش حساب، مفيش تتبع. كل حاجة (اسم الطفل، تقدمه، الحكايات) مخزنة في متصفح جهازك بس. مفيش أي طلب شبكة غير: تحميل التطبيق، صوت التلاوة عند الطلب، ومفتاح الذكاء الاصطناعي لو انت حاططه.</p></div>' +
      '<div class="card"><h3>الإصدار</h3><div class="kv"><span>الإصدار</span><span>1.0</span></div><div class="kv"><span>آخر تحديث</span><span>' + h('2026-12-30') + '</span></div></div></div>';
  }

  window.UI.boot = boot;
  window.addEventListener('hashchange', function () {
    var r = (location.hash || '').replace(/^#/, '') || 'home';
    if (r !== ROUTE) { ROUTE = r; closeSheet(); render(); }
  });
  window.addEventListener('load', function () {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  });
})();
