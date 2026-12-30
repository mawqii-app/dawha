(function () {
  var D = window.SURVEY, S = { cats: [], langs: [], models: [], age: null, q: '' };
  var CATS = { games: 'ألعاب ومهارات', stories: 'حكايات وقصص', quran: 'قرآن', care: 'تغذية ورعاية', activities: 'أنشطة من غير شاشة', store: 'شراء ومتاجر' };
  function h(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function chip(group, val, label, on) { return '<button class="chip" data-g="' + group + '" data-v="' + val + '" aria-pressed="' + on + '">' + label + '</button>'; }
  function uniq(arr) { var o = []; arr.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  function renderFilters() {
    document.getElementById('fcat').innerHTML = '<span class="lab">النوع:</span>' +
      chip('cats', '', 'الكل', S.cats.length === 0) +
      Object.keys(CATS).map(function (k) { return chip('cats', k, CATS[k] + ' (' + D.apps.filter(function (a) { return a.cat === k; }).length + ')', S.cats.indexOf(k) >= 0); }).join('');
    var langs = uniq(D.apps.map(function (a) { return a.lang; }));
    document.getElementById('flang').innerHTML = '<span class="lab">اللغة:</span>' + chip('langs', '', 'الكل', S.langs.length === 0) +
      langs.map(function (l) { return chip('langs', l, h(l), S.langs.indexOf(l) >= 0); }).join('');
    var models = uniq(D.apps.map(function (a) { return a.model; }));
    document.getElementById('fmodel').innerHTML = '<span class="lab">السعر:</span>' + chip('models', '', 'الكل', S.models.length === 0) +
      models.map(function (m) { return chip('models', m, h(m), S.models.indexOf(m) >= 0); }).join('');
    document.getElementById('fage').innerHTML = '<span class="lab">سن الطفل:</span>' +
      [['', 'الكل'], ['2', '٢'], ['3', '٣'], ['4', '٤'], ['5', '٥'], ['6', '٦'], ['7', '٧'], ['8', '٨'], ['9', '٩'], ['10', '١٠']]
        .map(function (p) { return chip('age', p[0], p[1], String(S.age || '') === p[0]); }).join('');
  }
  function filtered() {
    var q = S.q.trim().toLowerCase();
    return D.apps.filter(function (a) {
      if (S.cats.length && S.cats.indexOf(a.cat) < 0) return false;
      if (S.langs.length && S.langs.indexOf(a.lang) < 0) return false;
      if (S.models.length && S.models.indexOf(a.model) < 0) return false;
      if (S.age && (S.age < a.ages[0] || S.age > a.ages[1])) return false;
      if (q) {
        var hay = [a.name, a.good, a.bad, a.take, a.price, CATS[a.cat], a.lang].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }
  function renderCards() {
    var list = filtered();
    document.getElementById('count').textContent = list.length + ' من ' + D.apps.length + ' تطبيق';
    document.getElementById('cards').innerHTML = list.map(function (a) {
      var srcs = (a.src || []).map(function (k) { return D.sources[k]; }).filter(Boolean);
      return '<article class="card">' +
        '<div class="head"><div><div class="name">' + h(a.name) + '</div>' +
        '<div class="badges" style="margin-top:6px">' +
        '<span class="b blue">' + h(CATS[a.cat]) + '</span>' +
        '<span class="b">' + h(a.lang) + '</span>' +
        '<span class="b gold">سن ' + a.ages[0] + '–' + a.ages[1] + '</span>' +
        '<span class="b coral">' + h(a.model) + '</span></div></div>' +
        '<div class="price">' + h(a.price) + '</div></div>' +
        '<p><span class="lbl">بيعمل كويس: </span>' + h(a.good) + '</p>' +
        '<p><span class="lbl">أكبر عيب: </span>' + h(a.bad) + '</p>' +
        '<div class="take"><b>اللي دخلناه: </b>' + h(a.take) + '</div>' +
        (srcs.length ? '<p class="foot" style="margin:0">المصدر: ' + srcs.map(function (s) { return '<a href="' + h(s.url) + '" target="_blank" rel="noopener">' + h(s.name) + '</a>'; }).join(' · ') + '</p>' : '') +
        '</article>';
    }).join('') || '<p class="count">مفيش نتايج بالفلاتر دي.</p>';
  }
  function renderSources() {
    var keys = Object.keys(D.sources);
    document.getElementById('srcs').innerHTML = keys.map(function (k) {
      var s = D.sources[k];
      return '<tr><td>' + h(s.name) + '</td><td>' + h(s.date || '') + '</td><td><a href="' + h(s.url) + '" target="_blank" rel="noopener">افتح</a></td></tr>';
    }).join('');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    var g = b.getAttribute('data-g'), v = b.getAttribute('data-v');
    if (g === 'age') { S.age = v ? Number(v) : null; }
    else if (g === 'cats' || g === 'langs' || g === 'models') {
      var arr = S[g];
      if (!v) arr.length = 0;
      else { var i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); }
    }
    renderFilters(); renderCards();
  });
  document.getElementById('q').addEventListener('input', function (e) { S.q = e.target.value; renderCards(); });
  renderFilters(); renderCards(); renderSources();
})();
