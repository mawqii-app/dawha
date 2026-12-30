/* دوحة — القرآن: نص موثّق، تلاوة، خطة حفظ أسبوعية صغيرة، ومكافآت متدرجة */
(function () {
  'use strict';
  var UI = window.UI, V = UI.VIEWS, A = UI.ACTIONS;
  var h = UI.h, num = UI.num;
  var audio = null, playState = null;

  function which() { var S = UI.S(); S.quran.text = S.quran.text || 'qpc'; return S.quran.text; }
  function qd() { var D = UI.D(); return which() === 'uthmani' ? D.quran : (D.quranQpc || D.quran); }
  function rawText(a) { return a.text !== undefined ? a.text : (a.raw !== undefined ? a.raw : ''); }
  function META() {
    if (which() === 'qpc') return {
      src: 'نص مصحف المدينة النبوية (QPC Hafs)',
      indep: 'مصدرين مستقلين تطابقا بايت ببايت (Quran.com text_qpc_hafs + ناشر مستقل لبيانات KFGQPC)',
      hash: '64d80f47fbcd1dbc53c776797bce805ea03ba3bf0b8e0c1702c2fdeaad2ed66a',
      note: 'رسم مصحف المدينة بيختلف عن النص العثماني القياسي في الحروف في ٨٩ آية من ٥٧١ (٨١ منها ى/ي). ده فرق في رسم المصحف نفسه، مش خطأ نقل — والاتنين منقولين حرفيًا من مصدرهم.'
    };
    return {
      src: 'نص Tanzil العثماني (Uthmani v1.1)',
      indep: '٣ مصادر مستقلة متطابقة الحروف (Quran.com text_uthmani، AlQuran.cloud quran-uthmani، ملف Tanzil الرسمي)',
      hash: 'fe8fd2e0ae4fd4c2d53975e7fce4da96480c7347d872adeaf71d2aac37d5e5a2',
      note: 'الحروف مطابقة للمصادر التلاتة؛ فروق العلامات والوقف محصورة ومعدودة آية بآية في تقرير التحقق المنشور.'
    };
  }
  function clean(a) { var t = rawText(a); return which() === 'qpc' ? t.replace(/\s*[\u0660-\u0669]+\s*$/, '') : t; }
  function surah(n) { var d = qd(); if (!d) return null; return d.surahs.filter(function (s) { return s.n === Number(n); })[0]; }
  var RECITERS = [
    { id: 'husary_muallim', folder: 'Husary_Muallim_128kbps', name: 'الحصري — المُعلِّم (تعليم)', tag: 'الأفضل للحفظ' },
    { id: 'husary', folder: 'Husary_128kbps', name: 'الحصري — مرتل', tag: '' },
    { id: 'husary_mujawwad', folder: 'Husary_Mujawwad_64kbps', name: 'الحصري — مجود', tag: '' },
    { id: 'basit', folder: 'Abdul_Basit_Murattal_192kbps', name: 'عبد الباسط — مرتل', tag: '' },
    { id: 'basit_mujawwad', folder: 'Abdul_Basit_Mujawwad_128kbps', name: 'عبد الباسط — مجود', tag: '' },
    { id: 'minshawy', folder: 'Minshawy_Murattal_128kbps', name: 'المنشاوي — مرتل', tag: '' },
    { id: 'minshawy_mujawwad', folder: 'Minshawy_Mujawwad_192kbps', name: 'المنشاوي — مجود', tag: '' },
    { id: 'shatri', folder: 'Abu_Bakr_Ash-Shaatree_128kbps', name: 'الشاطري', tag: '' },
    { id: 'sudais', folder: 'Abdurrahmaan_As-Sudais_192kbps', name: 'السديس', tag: '' },
    { id: 'muaiqly', folder: 'MaherAlMuaiqly128kbps', name: 'ماهر المعيقلي', tag: '' },
    { id: 'ghamdi', folder: 'Ghamadi_40kbps', name: 'سعد الغامدي', tag: '' },
    { id: 'ajamy', folder: 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net', name: 'أحمد العجمي', tag: '' },
    { id: 'alafasy', folder: 'Alafasy_128kbps', name: 'مشاري العفاسي', tag: '' }
  ];
  function reciterId() { var S = UI.S(); S.quran.reciter = S.quran.reciter || 'husary_muallim'; return S.quran.reciter; }
  function reciter() { var id = reciterId(); for (var i = 0; i < RECITERS.length; i++) if (RECITERS[i].id === id) return RECITERS[i]; return RECITERS[0]; }
  function audioUrl(n, a) { return 'https://everyayah.com/data/' + reciter().folder + '/' + ('00' + n).slice(-3) + ('00' + a).slice(-3) + '.mp3'; }
  function mem(s, a) { var m = UI.S().quran.mem[s] || []; return m.indexOf(a) >= 0; }
  function memCount() {
    var m = UI.S().quran.mem, t = 0;
    Object.keys(m).forEach(function (k) { t += (m[k] || []).length; });
    return t;
  }
  function badgeFor(n) {
    var steps = [[5, 'بداية جميلة'], [10, 'عشرة كاملة'], [20, 'حافظ صغير'], [40, 'نصف جزء عم'], [80, 'جزء عم'], [150, 'نجم الحفظ']];
    for (var i = steps.length - 1; i >= 0; i--) if (n >= steps[i][0]) return steps[i][1];
    return '';
  }

  V.quran = function () {
    var d = qd();
    if (!d) return '<div class="card">جارٍ تحميل المصحف…</div>';
    var S = UI.S(), plan = S.quran.plan || {};
    var total = memCount();
    return '<div class="section"><div class="section-head"><h2>قرآني</h2><span class="hint">' + num(total) + ' آية محفوظة</span></div>' +
      '<p class="small muted">' + h(META().src) + ' — ' + h(META().indep) + '. الرسم العثماني، رواية حفص عن عاصم. التلاوة بصوت الشيخ مشاري راشد العفاسي. مفيش حرف واحد مكتوب بإيد حد.</p>' + '<p class="src">' + h(META().note) + '</p></div>' +
      '<div class="card"><h3>خطة الأسبوع</h3>' +
      (plan.surah ? '<div class="kv"><span>السورة</span><span>سورة ' + h((surah(plan.surah) || {}).name || '') + '</span></div>' +
        '<div class="kv"><span>المقدار اليومي</span><span>' + num(plan.perDay) + ' آية</span></div>' +
        '<div class="kv"><span>آخر آية وصلت لها</span><span>' + num(plan.cursor || 1) + '</span></div>' +
        '<div class="kv"><span>مكافآت</span><span>' + h(badgeFor(total) || 'لسه') + '</span></div>' +
        '<div class="row" style="margin-top:10px"><button class="btn small" data-action="planStep">اليوم: ' + num(plan.perDay) + ' آية جديدة</button>' +
        '<button class="btn ghost small" data-action="planEdit">تعديل الخطة</button></div>'
        : '<p class="small">اختار سورة ومقدار صغير كل يوم (آية أو اتنين للأولاد الصغيرين). الخطة بتمشي بالتدريج، وولي الأمر بيسمع ويأكد.</p>' +
          '<button class="btn block" data-action="planEdit" style="margin-top:10px">ظبّط الخطة</button>') +
      '</div>' +
      '<div class="section" style="margin-top:16px"><div class="section-head"><h2>السور</h2><span class="hint">جزء عمّ + الفاتحة</span></div>' +
      '<div class="rows">' + d.surahs.map(function (s) {
        var m = (S.quran.mem[s.n] || []).length;
        return '<div class="rowitem" data-action="qOpen" data-n="' + s.n + '"><div class="ico">🕌</div><div class="body">' +
          '<div class="title">سورة ' + h(s.name) + '</div><div class="meta">' + num(s.count) + ' آية · ' + h(s.type) +
          (m ? ' · محفوظ ' + num(m) : '') + '</div></div><span class="badge">' + (m ? '✅' : 'افتح') + '</span></div>';
      }).join('') + '</div></div>' +
      '<div class="card" style="margin-top:14px"><h3>المصدر والصوت</h3>' +
      '<p class="src"><b>النص:</b> ' + h(d.source.text) + '<br><b>الرسم:</b> ' + h(d.source.script) + ' · <b>الرواية:</b> ' + h(d.source.riwayah) + '<br><b>التلاوة:</b> ' + h(d.source.reciter) + ' — everyayah.com<br><b>تاريخ التحقق:</b> ' + h(d.source.fetched) + ' · <b>بصمة النص:</b> ' + h(META().hash.slice(0, 16)) + '…<br><b>مصادر التحقق:</b> ' + h(META().indep) + '</p>' + '<p class="src">' + h(META().note) + '</p>' +
      '<p class="src">الصوت بيتحمّل أول مرة من النت ويفضل محفوظ في الجهاز. النص نفسه مضمّن في التطبيق وبيشتغل من غير نت.</p></div>';
  };

  A.qOpen = function (el) { UI.go('surah:' + el.getAttribute('data-n')); };
  A.qText = function (el) { UI.S().quran.text = el.getAttribute('data-v'); UI.save(); UI.render(); };
  A.qRec = function (el) { UI.S().quran.reciter = el.getAttribute('data-v'); UI.save(); UI.render(); };

  V.surah = function (n) {
    var s = surah(n); if (!s) return '<div class="card">السورة مش موجودة.</div>';
    var hide = CTX_HIDE[n] === true;
    var rep = CTX_REP[n] || 1;
    return '<div class="row between" style="margin-bottom:10px"><button class="btn ghost small" data-action="go" data-route="quran">↩ القرآن</button>' +
      '<div class="small muted">سورة ' + h(s.name) + ' · ' + num(s.count) + ' آية · ' + (which() === 'qpc' ? 'مصحف المدينة (QPC)' : 'الرسم العثماني (Tanzil 1.1)') + ' · رواية حفص عن عاصم</div></div>' +
      '<div class="card" style="margin-bottom:12px"><div class="row">' +
      '<button class="btn small" data-action="qPlayAll" data-n="' + n + '">▶ اسمع السورة</button>' +
      '<button class="btn soft small" data-action="qHide" data-n="' + n + '">' + (hide ? '👁 اظهر النص' : '🙈 اختبرني') + '</button>' +
      '<button class="btn soft small" data-action="qRep" data-n="' + n + '">🔁 تكرار: ' + num(rep) + '</button>' +
      '<button class="btn ghost small" data-action="qStop">⏹</button></div>' +
      '<div class="chips" style="margin-top:10px"><button class="chip mini" data-action="qText" data-v="qpc" aria-pressed="' + (which() === 'qpc') + '">مصحف المدينة (QPC Hafs)</button>' +
      '<button class="chip mini" data-action="qText" data-v="uthmani" aria-pressed="' + (which() === 'uthmani') + '">الرسم العثماني (Tanzil 1.1)</button></div>' +
      '<div class="chips" style="margin-top:10px">' + RECITERS.map(function (r) {
        return '<button class="chip mini" data-action="qRec" data-v="' + r.id + '" aria-pressed="' + (reciterId() === r.id) + '">' + h(r.name) + (r.tag ? ' · ' + h(r.tag) : '') + '</button>';
      }).join('') + '</div>' +
      '<p class="src" style="margin-top:6px">كل التلاوات دي بترواية حفص عن عاصم، وكل ملف آية فيها اتفحص: ٥٧١ آية موجودة في الـ٣٨ سورة، وآخر آية في كل سورة موجودة، والملف اللي بعدها ٤٠٤. التلاوة الحالية: ' + h(reciter().name) + '.</p>' +
      '<p class="src" style="margin-top:6px">النص المعروض متحقق حرفيًا من مصدره (' + (which() === 'qpc' ? 'Quran.com — text_qpc_hafs' : 'Tanzil Uthmani 1.1') + ')، رواية حفص عن عاصم. تاريخ التحقق: ' + h((qd().source || {}).fetched || '') + '</p></div>' +
      '<div class="card" style="padding:6px 8px">' +
      s.ayahs.map(function (a) {
        var on = mem(n, a.n);
        return '<div class="ayah' + (hide ? ' hidden' : '') + (on ? ' mem' : '') + '" data-action="qReveal" data-n="' + n + '" data-a="' + a.n + '">' +
          '<div class="num">' + num(a.n) + '</div><div class="txt" style="flex:1">' + h(clean(a)) + '</div>' +
          '<div class="tools"><button class="iconbtn" data-action="qPlay" data-n="' + n + '" data-a="' + a.n + '">▶</button>' +
          '<button class="iconbtn ' + (on ? 'on' : '') + '" data-action="qMem" data-n="' + n + '" data-a="' + a.n + '">' + (on ? '✅' : '☆') + '</button></div></div>';
      }).join('') + '</div>' +
      '<div class="note" style="margin-top:12px">اسمع الآية، كررها مع الشيخ، وبعدين علّم عليها ✅ لما تسمعها من الطفل بنفسك. التطبيق بيسجل، بس اللي بيسمع هو انت.</div>' +
      '<p class="src">المصدر: مشروع Tanzil (نص عثماني) · التلاوة: مشاري راشد العفاسي · everyayah.com</p>';
  };
  var CTX_HIDE = {}, CTX_REP = {};

  A.qReveal = function (el) {
    var n = el.getAttribute('data-n');
    if (!CTX_HIDE[n]) return;
    el.classList.remove('hidden');
  };
  A.qHide = function (el) { var n = el.getAttribute('data-n'); CTX_HIDE[n] = !CTX_HIDE[n]; UI.render(); };
  A.qRep = function (el) { var n = el.getAttribute('data-n'); CTX_REP[n] = (CTX_REP[n] || 1) >= 3 ? 1 : (CTX_REP[n] || 1) + 1; UI.render(); };
  A.qMem = function (el) {
    var n = Number(el.getAttribute('data-n')), a = Number(el.getAttribute('data-a'));
    var m = UI.S().quran.mem[n] || [];
    var i = m.indexOf(a);
    if (i >= 0) m.splice(i, 1); else { m.push(a); m.sort(function (x, y) { return x - y; }); UI.addStars(1); UI.logEvent('quran', n + ':' + a, 'mem'); UI.beep('ok'); }
    UI.S().quran.mem[n] = m;
    UI.save(); UI.render();
  };
  function stopAudio() {
    if (audio) { audio.pause(); audio.src = ''; audio = null; }
    playState = null;
  }
  A.qStop = function () { stopAudio(); UI.toast('وقف'); };
  A.qPlay = function (el) {
    var n = Number(el.getAttribute('data-n')), a = Number(el.getAttribute('data-a'));
    playAyah(n, a, CTX_REP[n] || 1);
  };
  function playAyah(n, a, reps, thenNext) {
    stopAudio();
    var s = surah(n); if (!s) return;
    var left = reps;
    playState = { n: n, a: a };
    function once() {
      audio = new Audio(audioUrl(n, a));
      audio.onended = function () {
        left--;
        if (left > 0) { setTimeout(once, 500); return; }
        UI.logEvent('quran', n + ':' + a, 'listen');
        if (thenNext) thenNext();
      };
      audio.onerror = function () { UI.toast('الصوت محتاج نت أول مرة'); };
      audio.play().catch(function () { UI.toast('اضغط تشغيل تاني — المتصفح منع التشغيل التلقائي'); });
    }
    once();
  }
  A.qPlayAll = function (el) {
    var n = Number(el.getAttribute('data-n')), s = surah(n);
    var i = 0;
    function step() {
      if (i >= s.ayahs.length) { UI.toast('خلصت السورة'); return; }
      var a = s.ayahs[i].n; i++;
      playAyah(n, a, 1, step);
    }
    step();
  };

  /* ---------- الخطة ---------- */
  A.planEdit = function () {
    var d = qd(), plan = UI.S().quran.plan || {};
    UI.sheet('<h3>خطة الحفظ</h3>' +
      '<label class="field"><span>السورة</span><select id="pS">' + d.surahs.map(function (s) {
        return '<option value="' + s.n + '"' + (plan.surah === s.n ? ' selected' : '') + '>سورة ' + h(s.name) + ' (' + num(s.count) + ' آية)</option>';
      }).join('') + '</select></label>' +
      '<label class="field"><span>كام آية في اليوم</span><select id="pN">' +
      [1, 2, 3].map(function (k) { return '<option value="' + k + '"' + (plan.perDay === k ? ' selected' : '') + '>' + k + ' آية</option>'; }).join('') +
      '</select></label>' +
      '<button class="btn block" data-action="planSave">حفظ الخطة</button>' +
      '<p class="src">المقدار الصغير أفضل: آية واحدة كل يوم بانتظام أحسن من صفحة كل جمعة.</p>');
  };
  A.planSave = function () {
    var s = Number(document.getElementById('pS').value), k = Number(document.getElementById('pN').value);
    UI.S().quran.plan = Object.assign({}, UI.S().quran.plan, { surah: s, perDay: k, cursor: UI.S().quran.plan.surah === s ? (UI.S().quran.plan.cursor || 1) : 1, log: UI.S().quran.plan.log || {} });
    UI.save(); UI.closeSheet(); UI.render(); UI.toast('الخطة اتظبطت');
  };
  A.planStep = function () {
    var S = UI.S(), plan = S.quran.plan, s = surah(plan.surah);
    if (!s) return;
    var start = plan.cursor || 1;
    var end = Math.min(start + plan.perDay - 1, s.count);
    var list = [];
    for (var a = start; a <= end; a++) list.push(a);
    UI.sheet('<h3>اليوم: ' + num(list.length) + ' آية من سورة ' + h(s.name) + '</h3>' +
      list.map(function (a) {
        var ay = s.ayahs.filter(function (x) { return x.n === a; })[0];
        return '<div style="padding:10px 0;border-bottom:1px dashed #EDE5D6"><div class="txt" style="font-size:21px;line-height:2">' + h(ay ? ay.text : '') + '</div>' +
          '<div class="row" style="margin-top:6px"><button class="iconbtn" data-action="qPlay" data-n="' + s.n + '" data-a="' + a + '">▶</button>' +
          '<span class="tiny muted">آية ' + num(a) + '</span></div></div>';
      }).join('') +
      '<div class="row" style="margin-top:14px"><button class="btn" data-action="planDone">سمعت منه ✅</button>' +
      '<button class="btn soft" data-action="closeSheet">بعدين</button></div>' +
      '<p class="src">التأكيد بيدك انت — التطبيق مش بيسمع ولا بيقيّم التلاوة.</p>');
  };
  A.planDone = function () {
    var S = UI.S(), plan = S.quran.plan, s = surah(plan.surah);
    var start = plan.cursor || 1;
    var end = Math.min(start + plan.perDay - 1, s.count);
    var m = S.quran.mem[s.n] || [];
    for (var a = start; a <= end; a++) if (m.indexOf(a) < 0) m.push(a);
    S.quran.mem[s.n] = m.sort(function (x, y) { return x - y; });
    plan.cursor = end + 1 > s.count ? 1 : end + 1;
    plan.log = plan.log || {};
    plan.log[UI.today()] = { surah: s.n, from: start, to: end };
    var before = memCount();
    UI.addStars(2); UI.logEvent('quran', s.n + ':' + start + '-' + end, 'plan');
    UI.save(); UI.closeSheet();
    var badge = badgeFor(before);
    UI.toast('تمام! ' + (badge ? 'وصلت لمكافأة: ' + badge : 'خطوة كمان'));
    UI.render();
  };
  window.Quran = { audioUrl: audioUrl };
})();
