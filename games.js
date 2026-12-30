/* دوحة — الألعاب التعليمية */
(function () {
  'use strict';
  var UI = window.UI, V = UI.VIEWS, A = UI.ACTIONS;
  var h = UI.h, num = UI.num;

  var LETTERS = [
    ['أ', 'أسد', '🦁'], ['ب', 'بطة', '🦆'], ['ت', 'تفاحة', '🍎'], ['ث', 'ثعلب', '🦊'], ['ج', 'جمل', '🐪'],
    ['ح', 'حصان', '🐴'], ['خ', 'خروف', '🐑'], ['د', 'دب', '🐻'], ['ذ', 'ذئب', '🐺'], ['ر', 'ريشة', '🪶'],
    ['ز', 'زرافة', '🦒'], ['س', 'سمكة', '🐟'], ['ش', 'شمس', '☀️'], ['ص', 'صقر', '🦅'], ['ض', 'ضفدع', '🐸'],
    ['ط', 'طائر', '🐦'], ['ظ', 'ظرف', '✉️'], ['ع', 'عنب', '🍇'], ['غ', 'غزال', '🦌'], ['ف', 'فيل', '🐘'],
    ['ق', 'قمر', '🌙'], ['ك', 'كتاب', '📚'], ['ل', 'ليمون', '🍋'], ['م', 'موز', '🍌'], ['ن', 'نحلة', '🐝'],
    ['ه', 'هدية', '🎁'], ['و', 'وردة', '🌹'], ['ي', 'يد', '✋']
  ];
  var ANIMALS = [['قط', '🐱'], ['كلب', '🐶'], ['بقرة', '🐮'], ['حصان', '🐴'], ['خروف', '🐑'], ['دجاجة', '🐔'], ['سمكة', '🐟'], ['فراشة', '🦋'], ['نحلة', '🐝'], ['فيل', '🐘']];
  var FRUITS = [['تفاحة', '🍎'], ['موز', '🍌'], ['عنب', '🍇'], ['برتقال', '🍊'], ['فراولة', '🍓'], ['بطيخ', '🍉'], ['خوخ', '🍑'], ['ليمون', '🍋']];
  var THINGS = [['كتاب', '📚'], ['قلم', '✏️'], ['كرسي', '🪑'], ['سرير', '🛏️'], ['باب', '🚪'], ['ساعة', '⏰'], ['مفتاح', '🔑'], ['شنطة', '🎒']];
  var VEHICLES = [['عربية', '🚗'], ['أتوبيس', '🚌'], ['طيارة', '✈️'], ['قطر', '🚂'], ['مركب', '⛵'], ['عجلة', '🚲'], ['موتوسيكل', '🏍️'], ['صاروخ', '🚀']];
  var SHAPES = [['دايرة', 'circle'], ['مربع', 'square'], ['مثلث', 'triangle'], ['نجمة', 'star']];
  var COLORS = [['أحمر', '#E2664A'], ['أزرق', '#4A7DA8'], ['أخضر', '#2E7A63'], ['أصفر', '#EFAE2C']];

  function pick(arr, n) { var c = arr.slice(); var out = []; while (out.length < n && c.length) out.push(c.splice(Math.floor(Math.random() * c.length), 1)[0]); return out; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rnd(n) { return Math.floor(Math.random() * n); }

  var GAMES = [
    { id: 'letters', name: 'حروفي', ico: '🔤', min: 4, max: 10, desc: 'اسم الحرف وصورته: أي كلمة بتبدأ بالحرف ده؟' },
    { id: 'count', name: 'أعدادي', ico: '🔢', min: 2, max: 10, desc: 'عدّ الحاجات واختار الرقم الصح.' },
    { id: 'shapes', name: 'أشكالي', ico: '🔺', min: 2, max: 6, desc: 'شكل ولون: هات اللي أنا واصفه.' },
    { id: 'memory', name: 'ذاكرتي', ico: '🧠', min: 3, max: 10, desc: 'اقلب الكروت ولاقي كل جوز مع بعض.' },
    { id: 'patterns', name: 'الأنماط', ico: '🔁', min: 3, max: 8, desc: 'إيه اللي جاي بعد كده في السطر؟' },
    { id: 'odd', name: 'المختلف', ico: '🎯', min: 3, max: 8, desc: 'واحد مختلف عن التلاتة. مين؟' },
    { id: 'words', name: 'كلماتي', ico: '📗', min: 5, max: 10, desc: 'اسمع الكلمة واختار صورتها.' },
    { id: 'lettersearch', name: 'الحرف الضايع', ico: '🔍', min: 6, max: 10, desc: 'أي كلمة فيها الحرف ده؟' }
  ];

  V.games = function () {
    var age = UI.S().child.age, st = UI.S().games;
    return '<div class="section"><div class="section-head"><h2>ألعاب تعليمية</h2><span class="hint">' + UI.bandName(age) + '</span></div>' +
      '<p class="small muted">كل لعبة بتتظبط على سن الطفل لوحدها. اللعب ٥–١٠ دقايق أحسن من ساعة.</p></div>' +
      '<div class="rows">' + GAMES.map(function (g) {
        var ok = age >= g.min && age <= g.max;
        var s = st[g.id] || {};
        return '<div class="rowitem" data-action="' + (ok ? 'gStart' : 'gSoon') + '" data-id="' + g.id + '" style="' + (ok ? '' : 'opacity:.55') + '">' +
          '<div class="ico">' + g.ico + '</div><div class="body"><div class="title">' + h(g.name) + '</div>' +
          '<div class="meta">' + h(g.desc) + '</div>' +
          '<div class="meta">' + (ok ? (s.best ? 'أفضل نتيجة: ' + num(s.best) + ' من ' + num(s.total) : 'لسه ما اتلعبتش') : 'من ' + num(g.min) + ' لـ' + num(g.max) + ' سنين') + '</div>' +
          '</div><span class="badge">' + (ok ? 'العب' : 'لسه') + '</span></div>';
      }).join('') + '</div>';
  };
  A.gSoon = function () { UI.toast('اللعبة دي لسن أكبر شوية — بس جرّبها لو الطفل حابب'); };

  /* ---- engine ---- */
  var C = null;
  function startGame(id) {
    var g = GAMES.filter(function (x) { return x.id === id; })[0];
    C = { id: id, g: g, round: 0, total: UI.S().child.age <= 3 ? 5 : 7, score: 0, wrong: 0, mem: null };
    if (id === 'memory') { setupMemory(); renderGame(); return; }
    nextRound();
  }
  function setupMemory() {
    var age = UI.S().child.age;
    var pairs = age <= 3 ? 3 : (age <= 6 ? 4 : 6);
    var pool = shuffle(ANIMALS.concat(FRUITS)).slice(0, pairs);
    var cards = shuffle(pool.concat(pool).map(function (p, i) { return { key: p[0], emoji: p[1], i: i, open: false, done: false }; }));
    C.mem = { cards: cards, first: null, lock: false, found: 0, pairs: pairs };
  }
  function renderGame() {
    var v = document.getElementById('view');
    var g = C.g;
    var head = '<div class="row between" style="margin-bottom:10px"><button class="btn ghost small" data-action="gExit">↩ رجوع</button>' +
      '<div class="small muted">' + h(g.name) + ' · ' + num(C.score) + ' صح</div></div>';
    if (C.id === 'memory') { v.innerHTML = head + renderMemory(); return; }
    var q = C.q;
    v.innerHTML = head + '<div class="gamewrap"><div class="prompt">' +
      (q.big ? '<div class="big">' + q.big + '</div>' : '') +
      '<div class="q">' + h(q.text) + '</div>' +
      (q.sub ? '<div class="small muted">' + h(q.sub) + '</div>' : '') +
      '</div><div class="options">' + q.options.map(function (o, i) {
        return '<button class="opt" data-action="gOpt" data-i="' + i + '">' + o.html + (o.label ? '<span class="lbl">' + h(o.label) + '</span>' : '') + '</button>';
      }).join('') + '</div></div>';
  }
  function renderMemory() {
    var m = C.mem;
    var cols = m.pairs <= 3 ? 3 : (m.pairs === 4 ? 4 : 4);
    return '<div class="gamewrap"><div class="prompt"><div class="q">اقلب كرتين ولو لقيت جوز خليه مكشوف</div>' +
      '<div class="small muted">' + num(m.found) + ' من ' + num(m.pairs) + ' جوز</div></div>' +
      '<div class="memory" style="grid-template-columns:repeat(' + cols + ',1fr)">' +
      m.cards.map(function (c, i) {
        var cls = c.done ? 'mcard done' : (c.open ? 'mcard open' : 'mcard');
        return '<div class="' + cls + '" data-action="gMem" data-i="' + i + '">' + (c.open || c.done ? c.emoji : '؟') + '</div>';
      }).join('') + '</div></div>';
  }
  function nextRound() {
    if (C.round >= C.total) return finish();
    C.round++;
    var age = UI.S().child.age;
    C.q = makeQuestion(C.id, age, C);
    renderGame();
  }
  function finish() {
    var pct = C.score / C.total;
    var stars = pct >= .9 ? 3 : (pct >= .6 ? 2 : 1);
    var st = UI.S().games[C.id] || { best: 0, total: C.total };
    st.plays = (st.plays || 0) + 1;
    st.total = C.total;
    st.best = Math.max(st.best || 0, C.score);
    UI.S().games[C.id] = st;
    UI.addStars(stars);
    UI.logEvent('game', C.id, C.score + '/' + C.total);
    UI.beep('win');
    UI.sheet('<h3>خلصت! ' + '⭐'.repeat(stars) + '</h3>' +
      '<p class="small">نتيجتك: ' + num(C.score) + ' من ' + num(C.total) + '. وخدت ' + num(stars) + ' نجمة.</p>' +
      '<div class="row" style="margin-top:14px"><button class="btn" data-action="gAgain">العب تاني</button>' +
      '<button class="btn soft" data-action="gExit">الألعاب</button></div>');
  }
  A.gStart = function (el) { startGame(el.getAttribute('data-id')); };
  A.gAgain = function () { UI.closeSheet(); startGame(C.id); };
  A.gExit = function () { UI.closeSheet(); UI.go('games'); };
  A.gOpt = function (el) {
    var i = Number(el.getAttribute('data-i'));
    var o = C.q.options[i];
    if (!o || el.classList.contains('correct')) return;
    if (o.correct) {
      el.classList.add('correct'); UI.beep('ok'); C.score++;
      setTimeout(nextRound, 620);
    } else {
      el.classList.add('wrong'); UI.beep('bad'); C.wrong++;
      var right = el.parentNode.querySelectorAll('.opt')[C.q.options.findIndex(function (x) { return x.correct; })];
      if (right) right.classList.add('correct');
      setTimeout(nextRound, 1000);
    }
  };
  A.gMem = function (el) {
    var m = C.mem, i = Number(el.getAttribute('data-i')), c = m.cards[i];
    if (m.lock || c.open || c.done) return;
    c.open = true; renderGame();
    if (m.first == null) { m.first = i; return; }
    var a = m.cards[m.first], b = c;
    if (a.key === b.key) {
      a.done = b.done = true; a.open = b.open = false; m.found++; m.first = null; UI.beep('ok');
      if (m.found === m.pairs) { C.score = C.total; setTimeout(finish, 500); return; }
      renderGame();
    } else {
      m.lock = true; UI.beep('bad');
      setTimeout(function () { a.open = b.open = false; m.first = null; m.lock = false; renderGame(); }, 750);
    }
  };

  /* ---- question makers ---- */
  function makeQuestion(id, age, C) {
    if (id === 'letters') {
      var L = pick(LETTERS, 4);
      var target = L[0];
      return {
        text: 'أي كلمة بتبدأ بحرف ' + target[0] + '؟',
        sub: 'اقرا الكلمة بصوت عالي واختار',
        options: shuffle(L.map(function (l) { return { html: '<span style="font-size:40px">' + l[2] + '</span>', label: l[1], correct: l === target }; }))
      };
    }
    if (id === 'count') {
      var n = 1 + rnd(age <= 3 ? 5 : 10);
      var em = pick(ANIMALS.concat(FRUITS), 1)[0][1];
      var nums = shuffle([n, n + 1, n + 2, n + 3, Math.max(1, n - 1)].filter(function (v, i, a) { return a.indexOf(v) === i; })).slice(0, 4);
      if (nums.indexOf(n) < 0) nums[0] = n;
      return {
        text: 'فيه كام ' + '؟',
        big: '<div style="font-size:34px;letter-spacing:6px">' + Array(n).fill(em).join('') + '</div>',
        sub: 'عدّ بصوت عالي',
        options: shuffle(nums).map(function (v) { return { html: '<span style="font-size:38px">' + num(v) + '</span>', correct: v === n }; })
      };
    }
    if (id === 'shapes') {
      var combos = [];
      SHAPES.forEach(function (s) { COLORS.forEach(function (c) { combos.push({ s: s, c: c }); }); });
      var four = pick(combos, 4);
      var t = four[0];
      function shapeHtml(x) {
        var css = x.s[1] === 'circle' ? 'border-radius:50%' : (x.s[1] === 'square' ? 'border-radius:8px' : (x.s[1] === 'triangle' ? 'clip-path:polygon(50% 0,100% 100%,0 100%)' : 'clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)'));
        return '<span style="display:inline-block;width:56px;height:56px;background:' + x.c[1] + ';' + css + '"></span>';
      }
      return {
        text: 'هات ال' + t.s[0] + ' ال' + t.c[0],
        sub: 'بص على الشكل واللون',
        options: shuffle(four.map(function (x) { return { html: shapeHtml(x), correct: x === t }; }))
      };
    }
    if (id === 'patterns') {
      var sets = [['🍎', '🍌'], ['🔴', '🔵'], ['🐱', '🐶'], ['⭐', '🌙'], ['🌹', '🌼'], ['🚗', '🚌']];
      var set = sets[rnd(sets.length)];
      var len = 4 + rnd(2);
      var seq = []; for (var i = 0; i < len; i++) seq.push(set[i % 2]);
      var answer = set[len % 2];
      var wrong = sets.map(function (s) { return s[0] === answer || s[1] === answer ? null : s[0]; }).filter(Boolean).slice(0, 3);
      return {
        text: 'إيه اللي جاي بعد كده؟',
        big: '<div style="font-size:34px;letter-spacing:4px">' + seq.join(' ') + ' ❓</div>',
        sub: 'بص على الترتيب',
        options: shuffle([{ html: answer, correct: true }].concat(wrong.map(function (w) { return { html: w, correct: false }; })))
      };
    }
    if (id === 'odd') {
      var groups = [ANIMALS, FRUITS, THINGS, VEHICLES];
      var g1 = groups[rnd(groups.length)], g2 = groups[(groups.indexOf(g1) + 1 + rnd(2)) % groups.length];
      var same = pick(g1, 3), other = pick(g2, 1)[0];
      return {
        text: 'مين المختلف؟',
        sub: 'تلاتة من نفس النوع وواحد مش منهم',
        options: shuffle(same.map(function (x) { return { html: x[1], label: x[0], correct: false }; })
          .concat([{ html: other[1], label: other[0], correct: true }]))
      };
    }
    if (id === 'words') {
      var pool = ANIMALS.concat(FRUITS, THINGS);
      var four = pick(pool, 4), t2 = four[0];
      return {
        text: 'فين ' + t2[0] + '؟',
        sub: 'اسمع الكلمة واختار الصورة',
        options: shuffle(four.map(function (x) { return { html: '<span style="font-size:40px">' + x[1] + '</span>', correct: x === t2 }; }))
      };
    }
    // lettersearch
    var all = ANIMALS.concat(FRUITS, THINGS);
    var L2 = pick(LETTERS, 1)[0];
    var withL = all.filter(function (w) { return w[0].indexOf(L2[1][0]) >= 0; });
    var withoutL = all.filter(function (w) { return w[0].indexOf(L2[1][0]) < 0; });
    if (!withL.length) return makeQuestion('letters', age, C);
    var right = withL[0];
    var opts = shuffle([{ w: right, ok: true }].concat(pick(withoutL, 3).map(function (w) { return { w: w, ok: false }; })));
    return {
      text: 'أي كلمة فيها حرف ' + L2[0] + '؟',
      sub: 'قول الكلمة بصوت عالي',
      options: opts.map(function (o) { return { html: '<span style="font-size:26px">' + o.w[0] + '</span>', label: o.w[1], correct: o.ok }; })
    };
  }

})();
