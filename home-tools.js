/* دوحة — المتجر، خريطة المهارات، الروتين، أنشطة من غير شاشة، ولي الأمر، الإعدادات */
(function () {
  'use strict';
  var UI = window.UI, V = UI.VIEWS, A = UI.ACTIONS;
  var h = UI.h, num = UI.num, money = UI.money;

  /* ================= المتجر ================= */
  var SF = { age: 'auto', skill: 'all', price: 'all', kind: 'all', gift: false };
  var SKILL_NAMES = { motor: 'حركة دقيقة', lang: 'لغة', social: 'اجتماعي', focus: 'تركيز', logic: 'منطق وأرقام' };

  function storeItems() {
    var d = UI.D().store; if (!d) return [];
    var age = SF.age === 'auto' ? UI.S().child.age : (SF.age === 'all' ? null : Number(SF.age));
    return d.items.filter(function (it) {
      if (age != null && (age < it.ages[0] || age > it.ages[1])) return false;
      if (SF.skill !== 'all' && it.skill !== SF.skill) return false;
      if (SF.kind !== 'all') {
        var st = d.stores[it.store];
        if (!st || st.kind !== SF.kind) return false;
      }
      if (SF.price === 'low' && it.price >= 200) return false;
      if (SF.price === 'mid' && (it.price < 200 || it.price > 500)) return false;
      if (SF.price === 'high' && it.price <= 500) return false;
      return true;
    }).sort(function (a, b) { return a.price - b.price; });
  }
  V.store = function () {
    var d = UI.D().store;
    if (!d) return '<div class="card">جارٍ تحميل المتجر…</div>';
    var items = storeItems();
    var ageChips = ['auto', 'all', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
    return '<div class="section"><div class="section-head"><h2>هدايا وألعاب تنمي مهارة</h2><span class="hint">' + num(items.length) + ' قطعة</span></div>' +
      '<p class="small muted">أسعار معلنة من المتاجر يوم ' + h(d.checked) + '، وأرخص سعر لكل قطعة. كل لينك بيفتح القطعة نفسها مش صفحة المتجر. فيه متاجر مصرية مستقلة كمان، مش نون وأمازون بس.</p></div>' +
      '<div class="row" style="margin-bottom:10px"><button class="btn coral small" data-action="giftOpen">🎁 اقترح هدية بالميزانية</button>' +
      '<button class="btn ghost small" data-action="storeFavs">❤️ المفضلة (' + num(UI.S().storeFav.length) + ')</button></div>' +
      '<div class="filterbar">' +
        '<div class="chips" style="margin-bottom:8px"><span class="tiny muted" style="align-self:center">السن:</span>' +
        ageChips.map(function (a) {
          var label = a === 'auto' ? 'سن طفلي' : (a === 'all' ? 'كل الأعمار' : a);
          return '<button class="chip mini" data-action="sf" data-k="age" data-v="' + a + '" aria-pressed="' + (SF.age === a) + '">' + label + '</button>';
        }).join('') + '</div>' +
        '<div class="chips" style="margin-bottom:8px"><span class="tiny muted" style="align-self:center">المهارة:</span>' +
        '<button class="chip mini" data-action="sf" data-k="skill" data-v="all" aria-pressed="' + (SF.skill === 'all') + '">الكل</button>' +
        Object.keys(SKILL_NAMES).map(function (k) {
          return '<button class="chip mini" data-action="sf" data-k="skill" data-v="' + k + '" aria-pressed="' + (SF.skill === k) + '">' + SKILL_NAMES[k] + '</button>';
        }).join('') + '</div>' +
        '<div class="chips" style="margin-bottom:8px"><span class="tiny muted" style="align-self:center">السعر:</span>' +
        [['all', 'الكل'], ['low', 'أقل من ٢٠٠'], ['mid', '٢٠٠–٥٠٠'], ['high', 'أكتر من ٥٠٠']].map(function (p) {
          return '<button class="chip mini" data-action="sf" data-k="price" data-v="' + p[0] + '" aria-pressed="' + (SF.price === p[0]) + '">' + p[1] + '</button>';
        }).join('') + '</div>' +
        '<div class="chips"><span class="tiny muted" style="align-self:center">المصدر:</span>' +
        [['all', 'الكل'], ['كبير', 'متجر كبير'], ['مستقل', 'متجر مصري']].map(function (p) {
          return '<button class="chip mini" data-action="sf" data-k="kind" data-v="' + p[0] + '" aria-pressed="' + (SF.kind === p[0]) + '">' + p[1] + '</button>';
        }).join('') + '</div>' +
      '</div>' +
      '<div class="rows">' + items.map(function (it) {
        var st = d.stores[it.store] || { name: it.store, kind: '' };
        var fav = UI.S().storeFav.indexOf(it.id) >= 0;
        return '<div class="item">' +
          '<div class="top"><div><div class="name">' + h(it.name) + '</div>' +
          '<div class="meta">' + h(st.name) + ' · سن ' + num(it.ages[0]) + '–' + num(it.ages[1]) + ' · ' + h(SKILL_NAMES[it.skill] || it.skill) + '</div></div>' +
          '<div class="price">' + money(it.price) + '</div></div>' +
          '<div class="row between"><a class="link" href="' + h(it.url) + '" target="_blank" rel="noopener">افتح القطعة في المتجر ↗</a>' +
          '<button class="iconbtn ' + (fav ? 'on' : '') + '" data-action="storeFav" data-id="' + it.id + '" aria-label="مفضلة">' + (fav ? '❤️' : '🤍') + '</button></div>' +
          '</div>';
      }).join('') + '</div>' +
      (items.length ? '' : '<div class="card"><p>مفيش نتايج بالفلاتر دي. وسّع الفلتر شوية.</p></div>') +
      '<div class="card" style="margin-top:14px"><h3>ملاحظة أمانة</h3><p class="small muted">الأسعار بتتغير كل يوم، وبعض المتاجر بتحسب شحن. قبل الدفع افتح اللينك واتأكد من السعر النهائي والمقاس المناسب لسن الطفل. القطع الصغيرة مش مناسبة تحت ٣ سنين.</p></div>';
  };
  A.sf = function (el) { SF[el.getAttribute('data-k')] = el.getAttribute('data-v'); UI.render(); };
  A.storeFav = function (el) {
    var id = el.getAttribute('data-id'), favs = UI.S().storeFav, i = favs.indexOf(id);
    if (i >= 0) favs.splice(i, 1); else favs.push(id);
    UI.save(); UI.render(); UI.toast(i >= 0 ? 'اتشالت من المفضلة' : 'اتحفظت في المفضلة ❤️');
  };
  A.storeFavs = function () {
    var d = UI.D().store, favs = UI.S().storeFav;
    if (!favs.length) { UI.toast('مفيش حاجة في المفضلة لسه'); return; }
    UI.sheet('<h3>المفضلة</h3>' + favs.map(function (id) {
      var it = d.items.filter(function (x) { return x.id === id; })[0];
      if (!it) return '';
      return '<div class="kv"><span>' + h(it.name) + '<br><span class="tiny muted">' + money(it.price) + '</span></span>' +
        '<a href="' + h(it.url) + '" target="_blank" rel="noopener">افتح ↗</a></div>';
    }).join('') + '<div class="row" style="margin-top:12px"><button class="btn soft" data-action="closeSheet">تمام</button></div>');
  };
  A.giftOpen = function () {
    UI.sheet('<h3>هدية على قد الميزانية</h3>' +
      '<label class="field"><span>سن الطفل</span><select id="gAge">' +
      [2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (a) { return '<option value="' + a + '"' + (a === UI.S().child.age ? ' selected' : '') + '>' + a + ' سنة</option>'; }).join('') +
      '</select></label>' +
      '<label class="field"><span>الميزانية</span><select id="gBudget">' +
      '<option value="200">لحد ٢٠٠ جنيه</option><option value="500" selected>لحد ٥٠٠ جنيه</option><option value="1000">لحد ١٠٠٠ جنيه</option><option value="99999">مفتوحة</option>' +
      '</select></label>' +
      '<button class="btn block" data-action="giftGo">اقترح</button><div id="giftOut" style="margin-top:12px"></div>');
  };
  A.giftGo = function () {
    var age = Number(document.getElementById('gAge').value);
    var budget = Number(document.getElementById('gBudget').value);
    var d = UI.D().store;
    var picks = d.items.filter(function (it) { return it.gift && age >= it.ages[0] && age <= it.ages[1] && it.price <= budget; })
      .sort(function (a, b) { return a.price - b.price; }).slice(0, 4);
    var out = document.getElementById('giftOut');
    if (!picks.length) { out.innerHTML = '<p class="small muted">مفيش قطعة في الميزانية دي للسن ده. جرّب ميزانية أعلى.</p>'; return; }
    out.innerHTML = picks.map(function (it) {
      return '<div class="kv"><span>' + h(it.name) + '<br><span class="tiny muted">' + money(it.price) + ' · ' + h(SKILL_NAMES[it.skill]) + '</span></span>' +
        '<a href="' + h(it.url) + '" target="_blank" rel="noopener">افتح ↗</a></div>';
    }).join('');
  };

  /* ================= خريطة المهارات ================= */
  V.skills = function () {
    var d = UI.D().skills; if (!d) return '<div class="card">جارٍ التحميل…</div>';
    var age = UI.S().child.age, band = UI.bandOf(age);
    var shown = CTX_SKILL_BAND || band;
    var b = d.bands.filter(function (x) { return x.id === shown; })[0] || d.bands[0];
    var st = UI.S().skills;
    var total = b.skills.length, mastered = b.skills.filter(function (s) { return st[s.id] && st[s.id].level === 2; }).length;
    return '<div class="section"><div class="section-head"><h2>خريطة المهارات</h2><span class="hint">' + num(mastered) + '/' + num(total) + '</span></div>' +
      '<p class="small muted">' + h(d.note) + '</p></div>' +
      '<div class="chips" style="margin-bottom:12px">' + d.bands.map(function (x) {
        return '<button class="chip" data-action="skillBand" data-id="' + x.id + '" aria-pressed="' + (x.id === b.id) + '">' + h(x.name) + '</button>';
      }).join('') + '</div>' +
      '<div class="card"><div class="row between"><div><b>' + h(b.name) + '</b><div class="tiny muted">تقدّم السن ده</div></div>' +
      '<div class="ring" style="--p:' + Math.round(mastered / total * 100) + '"><span>' + Math.round(mastered / total * 100) + '%</span></div></div></div>' +
      d.domains.map(function (dm) {
        var items = b.skills.filter(function (s) { return s.d === dm.id; });
        if (!items.length) return '';
        return '<div class="card"><h3>' + dm.icon + ' ' + h(dm.name) + '</h3><p class="tiny muted">' + h(dm.why) + '</p>' +
          items.map(function (s) {
            var lvl = (st[s.id] && st[s.id].level) || 0;
            return '<div style="border-top:1px dashed #EDE5D6;padding:10px 0">' +
              '<div style="font-size:15px;font-weight:700;margin-bottom:7px">' + h(s.t) + '</div>' +
              '<div class="chips">' +
              ['لسه', 'بيتعلم', 'أتقنها'].map(function (lab, i) {
                return '<button class="chip mini" data-action="skillSet" data-id="' + s.id + '" data-lvl="' + i + '" aria-pressed="' + (lvl === i) + '">' + lab + '</button>';
              }).join('') + '</div></div>';
          }).join('') + '</div>';
      }).join('') +
      '<div class="note">المؤشرات دي للملاحظة مش للامتحان. لو حاجة لسه، ده مش تأخر — ده الخطوة الجاية.</div>';
  };
  var CTX_SKILL_BAND = null;
  A.skillBand = function (el) { CTX_SKILL_BAND = el.getAttribute('data-id'); UI.render(); };
  A.skillSet = function (el) {
    var id = el.getAttribute('data-id'), lvl = Number(el.getAttribute('data-lvl'));
    UI.S().skills[id] = { level: lvl, ts: Date.now() };
    if (lvl === 2) { UI.addStars(1); UI.logEvent('skill', id, 'mastered'); }
    UI.save(); UI.render();
  };

  /* ================= الروتين ================= */
  V.routine = function () {
    var r = UI.S().routine || UI.defaultRoutine(UI.S().child.age);
    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var keys = Object.keys(UI.ROUTINE_LABELS);
    var rows = keys.map(function (k) {
      var lab = UI.ROUTINE_LABELS[k];
      var t = r[k] || '';
      var parts = t.split(':'), m = Number(parts[0]) * 60 + Number(parts[1] || 0);
      var isNow = false;
      var next = keys[keys.indexOf(k) + 1];
      var nm = next ? (Number(r[next].split(':')[0]) * 60 + Number(r[next].split(':')[1] || 0)) : 24 * 60;
      if (nowMin >= m && nowMin < nm) isNow = true;
      return '<div class="tl' + (isNow ? ' now' : '') + '"><div class="dot"></div><div class="body">' +
        '<div class="t">' + lab[1] + ' ' + h(lab[0]) + '</div><div class="s">' + h(t) + (isNow ? ' · دلوقتي' : '') + '</div></div>' +
        '<button class="iconbtn" data-action="routineEdit" data-k="' + k + '">✏️</button></div>';
    }).join('');
    return '<div class="section"><div class="section-head"><h2>روتين اليوم</h2><span class="hint">' + UI.bandName(UI.S().child.age) + '</span></div>' +
      '<p class="small muted">جدول واضح للطفل يقلل الصراع اليومي: هو عارف اللي جاي. عدّل المواعيد على ميعاد بيتك.</p></div>' +
      '<div class="card timeline">' + rows + '</div>' +
      '<div class="row" style="margin-top:12px"><button class="btn ghost small" data-action="routineReset">رجّع الافتراضي لسن الطفل</button></div>';
  };
  A.routineEdit = function (el) {
    var k = el.getAttribute('data-k'), lab = UI.ROUTINE_LABELS[k];
    UI.sheet('<h3>' + lab[1] + ' ' + h(lab[0]) + '</h3><label class="field"><span>الميعاد</span><input type="text" id="rT" value="' + h(UI.S().routine[k]) + '" placeholder="07:30"></label>' +
      '<button class="btn block" data-action="routineSave" data-k="' + k + '">حفظ</button>');
  };
  A.routineSave = function (el) {
    var k = el.getAttribute('data-k'), v = (document.getElementById('rT').value || '').trim();
    if (!/^\d{1,2}:\d{2}$/.test(v)) { UI.toast('اكتب الوقت زي 07:30'); return; }
    UI.S().routine[k] = v; UI.save(); UI.closeSheet(); UI.render();
  };
  A.routineReset = function () { UI.S().routine = UI.defaultRoutine(UI.S().child.age); UI.save(); UI.render(); UI.toast('اتظبط على سن الطفل'); };

  /* ================= أنشطة من غير شاشة ================= */
  var AF = { age: 'auto', skill: 'all' };
  V.offscreen = function () {
    var d = UI.D().activities; if (!d) return '<div class="card">جارٍ التحميل…</div>';
    var age = AF.age === 'auto' ? UI.S().child.age : (AF.age === 'all' ? null : Number(AF.age));
    var list = d.activities.filter(function (a) {
      if (age != null && (age < a.ages[0] || age > a.ages[1])) return false;
      if (AF.skill !== 'all' && a.skills.indexOf(AF.skill) < 0) return false;
      return true;
    });
    return '<div class="section"><div class="section-head"><h2>أنشطة من غير شاشة</h2><span class="hint">' + num(list.length) + ' نشاط</span></div>' +
      '<p class="small muted">' + h(d.note) + ' كل نشاط بمكونات من البيت، ومكتوب المهارة اللي بينميها.</p></div>' +
      '<div class="filterbar"><div class="chips" style="margin-bottom:8px">' +
      ['auto', 'all', '2', '3', '4', '5', '6', '7', '8', '9', '10'].map(function (a) {
        var lab = a === 'auto' ? 'سن طفلي' : (a === 'all' ? 'كل الأعمار' : a + ' سنة');
        return '<button class="chip mini" data-action="af" data-k="age" data-v="' + a + '" aria-pressed="' + (AF.age === a) + '">' + lab + '</button>';
      }).join('') + '</div><div class="chips">' +
      '<button class="chip mini" data-action="af" data-k="skill" data-v="all" aria-pressed="' + (AF.skill === 'all') + '">كل المهارات</button>' +
      Object.keys(SKILL_NAMES).map(function (k) {
        return '<button class="chip mini" data-action="af" data-k="skill" data-v="' + k + '" aria-pressed="' + (AF.skill === k) + '">' + SKILL_NAMES[k] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="rows">' + list.map(function (a) {
        return '<div class="rowitem" data-action="actOpen" data-id="' + a.id + '"><div class="ico">🧺</div><div class="body">' +
          '<div class="title">' + h(a.title) + '</div><div class="meta">' + num(a.min) + ' دقيقة · ' + h(a.skills.map(function (s) { return SKILL_NAMES[s]; }).join(' + ')) + '</div></div></div>';
      }).join('') + '</div>';
  };
  A.af = function (el) { AF[el.getAttribute('data-k')] = el.getAttribute('data-v'); UI.render(); };
  A.actOpen = function (el) {
    var id = el.getAttribute('data-id');
    var a = UI.D().activities.activities.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    UI.sheet('<h3>' + h(a.title) + '</h3><p class="small muted">' + num(a.min) + ' دقيقة · ' + h(a.skills.map(function (s) { return SKILL_NAMES[s]; }).join(' + ')) + '</p>' +
      '<h4 style="margin:12px 0 6px">هتحتاج</h4><p class="small">' + h(a.materials.length ? a.materials.join(' · ') : 'مفيش حاجة، بس انت وطفلك') + '</p>' +
      '<h4 style="margin:12px 0 6px">الخطوات</h4><ol style="font-size:15px;padding-inline-start:1.2em">' + a.steps.map(function (s) { return '<li style="margin-bottom:6px">' + h(s) + '</li>'; }).join('') + '</ol>' +
      '<div class="note" style="margin-top:12px">' + h(a.why) + '</div>' +
      '<div class="row" style="margin-top:14px"><button class="btn soft" data-action="closeSheet">تمام</button></div>');
  };

  /* ================= ولي الأمر ================= */
  function weekStats() {
    var since = Date.now() - 7 * 86400000;
    var l = UI.S().log.filter(function (x) { return x.ts >= since; });
    return {
      games: l.filter(function (x) { return x.kind === 'game'; }).length,
      stories: l.filter(function (x) { return x.kind === 'story'; }).length,
      quran: l.filter(function (x) { return x.kind === 'quran'; }).length,
      skills: l.filter(function (x) { return x.kind === 'skill'; }),
      total: l.length
    };
  }
  V.parent = function () {
    var S = UI.S(), w = weekStats();
    var band = UI.bandOf(S.child.age);
    var sk = UI.D().skills;
    var bandSkills = sk ? (sk.bands.filter(function (b) { return b.id === band; })[0] || { skills: [] }).skills : [];
    var masteredWeek = w.skills.length;
    var learning = bandSkills.filter(function (s) { return S.skills[s.id] && S.skills[s.id].level === 1; });
    var notYet = bandSkills.filter(function (s) { return !S.skills[s.id] || S.skills[s.id].level === 0; });
    var gamesPlayed = Object.keys(S.games).map(function (k) { return { id: k, d: S.games[k] }; });
    var q = S.quran.plan || {};
    var memCount = Object.keys(S.quran.mem || {}).reduce(function (n, k) { return n + (S.quran.mem[k] || []).length; }, 0);
    var note = [];
    if (w.total === 0) note.push('مفيش نشاط مسجل الأسبوع ده. مش مشكلة — ابدأ بعشر دقايق لعبة أو حكاية واحدة.');
    else {
      note.push('الأسبوع ده: ' + num(w.games) + ' جلسة لعب، ' + num(w.stories) + ' حكاية، ' + num(w.quran) + ' تدريب قرآن.');
      if (masteredWeek) note.push('اتقن ' + num(masteredWeek) + ' مهارة جديدة — سجّلها بنفسك في خريطة المهارات.');
    }
    if (memCount) note.push('محفوظ من القرآن لحد دلوقتي: ' + num(memCount) + ' آية.');
    if (learning.length) note.push('بيتعلم دلوقتي: ' + learning.slice(0, 3).map(function (s) { return s.t; }).join('، ') + '.');
    var encourage = notYet.slice(0, 2);
    var act = UI.D().activities;
    function suggestFor(skill) {
      if (!act) return '';
      var a = act.activities.filter(function (x) { return x.skills.indexOf(skill.d) >= 0 && S.child.age >= x.ages[0] && S.child.age <= x.ages[1]; })[0];
      return a ? a.title : '';
    }
    return '<div class="section"><div class="section-head"><h2>وضع ولي الأمر</h2><span class="hint">' + h(S.child.name || 'الطفل') + ' · ' + UI.bandName(S.child.age) + '</span></div></div>' +
      '<div class="card"><h3>ملاحظة الأسبوع</h3>' +
      note.map(function (n) { return '<p class="small" style="margin-bottom:8px">' + h(n) + '</p>'; }).join('') +
      (encourage.length ? '<div class="note" style="margin-top:10px"><b>محتاج تشجيع:</b> ' + encourage.map(function (s) {
        var sug = suggestFor(s);
        return h(s.t) + (sug ? ' — جرّب: ' + h(sug) : '');
      }).join(' · ') + '</div>' : '') +
      '<p class="src">ملاحظات مش درجات. الأرقام دي من استخدامكم انتو، وبتتحسب من آخر ٧ أيام.</p></div>' +
      '<div class="grid two" style="margin-top:12px">' +
        '<div class="card center"><div style="font-size:26px">🎲</div><b>' + num(w.games) + '</b><div class="tiny muted">جلسات لعب</div></div>' +
        '<div class="card center"><div style="font-size:26px">📖</div><b>' + num(w.stories) + '</b><div class="tiny muted">حكايات</div></div>' +
        '<div class="card center"><div style="font-size:26px">🕌</div><b>' + num(memCount) + '</b><div class="tiny muted">آيات محفوظة</div></div>' +
        '<div class="card center"><div style="font-size:26px">⭐</div><b>' + num(S.stars) + '</b><div class="tiny muted">نجوم</div></div>' +
      '</div>' +
      '<div class="card" style="margin-top:12px"><h3>اللي بيتقنه</h3>' +
      (bandSkills.filter(function (s) { return S.skills[s.id] && S.skills[s.id].level === 2; }).map(function (s) {
        return '<div class="kv"><span>' + h(s.t) + '</span><span class="badge">أتقنها</span></div>';
      }).join('') || '<p class="small muted">لسه مفيش مهارة متسجلة كـ«أتقنها». افتح خريطة المهارات وسجّل اللي شايفه.</p>') +
      '<div class="row" style="margin-top:10px"><button class="btn soft small" data-action="go" data-route="skills">افتح خريطة المهارات</button></div></div>' +
      '<div class="card" style="margin-top:12px"><h3>خطة الحفظ</h3>' +
      '<p class="small">' + (q.surah ? 'السورة الحالية: ' + h(surahName(q.surah)) + ' · ' + num(q.perDay) + ' آية في اليوم' : 'مفيش خطة متظبطة.') + '</p>' +
      '<div class="row" style="margin-top:10px"><button class="btn soft small" data-action="go" data-route="quran">افتح القرآن</button></div></div>' +
      '<div class="card" style="margin-top:12px"><h3>البيانات والاستيراد</h3>' +
      '<p class="small muted">الاستيراد بيضيف مش بيمسح. الملف اللي بيطلع من هنا أي تطبيق من تطبيقاتك بيقراه، وتطبيق البيبي تراكر بياخد مننا الأطفال والمراحل والعكس.</p>' +
      '<div class="kv"><span>سجل جاي من تطبيق قديم</span><span>' + num(((S.imported || {}).records || []).length) + ' صف</span></div>' +
      '<div class="kv"><span>قياسات مستوردة</span><span>' + num(((S.imported || {}).growth || []).length) + '</span></div>' +
      '<div class="kv"><span>تطعيمات مستوردة</span><span>' + num(((S.imported || {}).vaccines || []).length) + '</span></div>' +
      '<div class="kv"><span>مراحل مستوردة</span><span>' + num(((S.imported || {}).milestones || []).length) + '</span></div>' +
      '<div class="row" style="margin-top:10px"><button class="btn small" data-action="impOld">استيراد من تطبيق قديم</button>' +
      '<button class="btn ghost small" data-action="impPanel">صدّر / استورد ملف</button></div>' +
      ((S.imported && S.imported.records && S.imported.records.length) ? '<div class="note" style="margin-top:10px"><b>آخر السجل القديم:</b> ' + S.imported.records.slice(-3).map(function (r) { return h((r.date || '') + ' ' + (r.type || '') + (r.amount !== '' && r.amount != null ? ' ' + num(r.amount) + (r.unit ? ' ' + r.unit : '') : '')); }).join(' · ') + '</div>' : '') +
      '</div>' +
      '<div class="card" style="margin-top:12px"><h3>إعدادات وبيانات</h3>' +
      '<div class="kv"><span>اسم الطفل</span><span>' + h(S.child.name || '—') + '</span></div>' +
      '<div class="kv"><span>السن</span><span>' + num(S.child.age) + '</span></div>' +
      '<div class="kv"><span>إعلانات</span><span>مفيش</span></div>' +
      '<div class="kv"><span>حساب</span><span>مفيش</span></div>' +
      '<div class="kv"><span>بيانات بتطلع من الجهاز</span><span>مفيش (إلا لو حطيت مفتاح AI)</span></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn ghost small" data-action="go" data-route="settings">الإعدادات</button>' +
      '<button class="btn ghost small" data-action="backup">نسخة احتياطية</button>' +
      '<button class="btn ghost small" data-action="wipe">مسح كل البيانات</button></div></div>';
  };
  function surahName(n) {
    var q = UI.D().quran;
    if (!q) return 'سورة ' + n;
    var s = q.surahs.filter(function (x) { return x.n === Number(n); })[0];
    return s ? 'سورة ' + s.name : 'سورة ' + n;
  }
  A.impOld = function () { if (window.DawhaImport) window.DawhaImport.open(); else UI.toast('الاستيراد لسه بيحمّل'); };
  A.impPanel = function () {
    var b = document.querySelector('.mq-btn');
    if (b) b.click(); else UI.toast('زرار البيانات فوق شريط التبويبات');
  };
  A.backup = function () {
    try {
      var blob = new Blob([JSON.stringify(UI.S(), null, 1)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'dawha-backup.json';
      document.body.appendChild(a); a.click(); a.remove();
      UI.toast('اتنزلت نسخة على جهازك');
    } catch (e) { UI.toast('المتصفح منع التنزيل'); }
  };
  A.wipe = function () {
    UI.sheet('<h3>مسح كل البيانات؟</h3><p class="small">هيتشال اسم الطفل وتقدمه والحكايات المحفوظة من الجهاز. مفيش رجوع بعد كده.</p>' +
      '<div class="row" style="margin-top:14px"><button class="btn coral" data-action="wipeYes">امسح</button><button class="btn soft" data-action="closeSheet">إلغاء</button></div>');
  };
  A.wipeYes = function () {
    try { localStorage.removeItem('dawha.v1'); } catch (e) {}
    location.reload();
  };

  /* ================= الإعدادات ================= */
  var AVATARS = ['🦊', '🐼', '🐯', '🐨', '🦁', '🐰', '🐸', '🦉'];
  V.settings = function () {
    var S = UI.S(), s = S.settings;
    return '<div class="section"><div class="section-head"><h2>الإعدادات</h2></div>' +
      '<div class="card"><h3>الطفل</h3>' +
      '<label class="field"><span>الاسم</span><input type="text" id="setName" value="' + h(S.child.name) + '" placeholder="اسم الطفل" maxlength="24"></label>' +
      '<label class="field"><span>السن</span><input type="number" id="setAge" value="' + num(S.child.age) + '" min="2" max="10"></label>' +
      '<div class="field"><span>الشكل</span><div class="chips">' + AVATARS.map(function (a) {
        return '<button class="chip" data-action="setAvatar" data-v="' + a + '" aria-pressed="' + (S.child.avatar === a) + '" style="font-size:20px">' + a + '</button>';
      }).join('') + '</div></div>' +
      '<button class="btn block" data-action="saveChild">حفظ</button></div>' +
      '<div class="card"><h3>الصوت</h3>' +
      '<div class="kv"><span>أصوات اللعب</span><button class="chip mini" data-action="soundToggle" aria-pressed="' + s.sound + '">' + (s.sound ? 'شغال' : 'مقفول') + '</button></div>' +
      '<label class="field"><span>سرعة القراءة الصوتية (' + num(s.rate) + ')</span><input type="text" id="setRate" value="' + h(s.rate) + '" placeholder="0.9"></label>' +
      '<button class="btn ghost small" data-action="saveRate">حفظ السرعة</button></div>' +
      '<div class="card"><h3>حكايات بالذكاء الاصطناعي (اختياري)</h3>' +
      '<p class="small muted">لو حطيت مفتاح مجاني بتاعك، الحكايات بتبقى أغنى. من غير مفتاح، المحرك المدمج بيولّد حكايات لكل سن وبيشتغل أوفلاين. المفتاح بيتخزن على جهازك بس وبيتبعت للمزوّد اللي تختاره وقت التوليد.</p>' +
      '<label class="field"><span>المزوّد</span><select id="setProvider">' +
      [['openai', 'OpenAI'], ['gemini', 'Google Gemini'], ['openrouter', 'OpenRouter'], ['groq', 'Groq'], ['mistral', 'Mistral']].map(function (p) {
        return '<option value="' + p[0] + '"' + (s.provider === p[0] ? ' selected' : '') + '>' + p[1] + '</option>';
      }).join('') + '</select></label>' +
      '<label class="field"><span>المفتاح</span><input type="password" id="setKey" value="' + h(s.key) + '" placeholder="sk-..." autocomplete="off"></label>' +
      '<label class="field"><span>الموديل (اختياري)</span><input type="text" id="setModel" value="' + h(s.model) + '" placeholder="اسم الموديل لو عايز تختاره بنفسك"></label>' +
      '<button class="btn block" data-action="saveAI">حفظ</button></div>' +
      '<div class="card"><h3>عن التطبيق</h3><div class="kv"><span>الإصدار</span><span>1.0</span></div>' +
      '<div class="row" style="margin-top:10px"><button class="btn ghost small" data-action="go" data-route="about">المنهجية والمصادر</button></div></div>';
  };
  A.setAvatar = function (el) { UI.S().child.avatar = el.getAttribute('data-v'); UI.save(); UI.render(); };
  A.saveChild = function () {
    var n = document.getElementById('setName').value.trim();
    var a = Number(document.getElementById('setAge').value);
    if (!(a >= 2 && a <= 10)) { UI.toast('السن من ٢ لـ١٠'); return; }
    UI.S().child.name = n; UI.S().child.age = a;
    if (!UI.S().routine) UI.S().routine = UI.defaultRoutine(a);
    UI.save(); UI.render(); UI.toast('اتحفظ');
  };
  A.saveRate = function () {
    var v = Number(document.getElementById('setRate').value);
    if (!(v >= 0.5 && v <= 1.5)) { UI.toast('السرعة من 0.5 لـ1.5'); return; }
    UI.S().settings.rate = v; UI.save(); UI.toast('اتحفظ');
  };
  A.saveAI = function () {
    UI.S().settings.provider = document.getElementById('setProvider').value;
    UI.S().settings.key = document.getElementById('setKey').value.trim();
    UI.S().settings.model = document.getElementById('setModel').value.trim();
    UI.save(); UI.toast('اتحفظ على جهازك بس');
  };
})();
