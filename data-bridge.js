/* دوحة — جسر البيانات المشترك (mawqii-data): تصدير، استيراد، وملف شخصي، واستيراد من التطبيقات القديمة */
(function () {
  'use strict';
  var UI = window.UI;
  if (!window.MawqiiData) return;

  var CHILD_ID = 'kid-1';
  function S() { return UI.S(); }
  function imp() {
    var s = S();
    s.imported = s.imported || { growth: [], vaccines: [], milestones: [], records: [] };
    return s.imported;
  }
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function key(s) { return norm(s).toLowerCase(); }
  function ageFrom(birth) {
    if (!birth) return null;
    var d = new Date(birth);
    if (isNaN(d.getTime())) return null;
    var a = (Date.now() - d.getTime()) / 31557600000;
    return Math.max(0, Math.min(18, Math.floor(a)));
  }

  function read() {
    var s = S();
    var skills = UI.D().skills;
    var band = skills ? (skills.bands.filter(function (b) { return b.id === UI.bandOf(s.child.age); })[0] || { skills: [] }) : { skills: [] };
    var titles = {};
    band.skills.forEach(function (x) { titles[x.id] = x.t; });
    var milestones = [];
    Object.keys(s.skills || {}).forEach(function (id) {
      var v = s.skills[id];
      if (!v || v.level !== 2) return;
      milestones.push({ id: 'ms-' + id, childId: CHILD_ID, date: new Date(v.ts || Date.now()).toISOString().slice(0, 10), title: titles[id] || id, note: 'اتقنها في خريطة المهارات' });
    });
    imp().milestones.forEach(function (m) { milestones.push(m); });
    return Promise.resolve({
      sections: {
        children: [{ id: CHILD_ID, name: s.child.name || '', birthDate: s.child.birthDate || '', sex: s.child.sex || '', photoId: '' }],
        milestones: milestones,
        growth: imp().growth.slice(),
        vaccines: imp().vaccines.slice()
      },
      settings: {
        dawhaVersion: 1,
        childAge: s.child.age,
        stars: s.stars,
        games: s.games,
        stories: s.stories,
        quran: s.quran,
        skills: s.skills,
        routine: s.routine,
        careRead: s.careRead,
        storeFav: s.storeFav,
        appSettings: s.settings,
        importedRecords: imp().records.slice(-500)
      },
      images: []
    });
  }

  function write(payload, opts) {
    var s = S();
    var sec = (payload && payload.sections) || {};
    var settings = (payload && payload.settings) || (sec.settings || {});
    var added = 0, updated = 0;

    (sec.children || []).forEach(function (c) {
      if (!c) return;
      var match = (c.id === CHILD_ID) || (norm(c.name) && key(c.name) === key(s.child.name)) || !s.child.name;
      if (!match) return;
      if (c.name) s.child.name = norm(c.name);
      if (c.birthDate) {
        s.child.birthDate = String(c.birthDate).slice(0, 10);
        var a = ageFrom(s.child.birthDate);
        if (a !== null && a >= 2 && a <= 10) s.child.age = a;
      }
      if (c.sex) s.child.sex = c.sex;
      updated++;
    });

    function mergeById(list, rows) {
      (rows || []).forEach(function (r) {
        if (!r || !r.id) return;
        var i = -1;
        for (var k = 0; k < list.length; k++) if (list[k].id === r.id) { i = k; break; }
        if (i >= 0) { list[i] = Object.assign({}, list[i], r); updated++; } else { list.push(r); added++; }
      });
    }
    mergeById(imp().milestones, sec.milestones);
    mergeById(imp().growth, sec.growth);
    mergeById(imp().vaccines, sec.vaccines);

    if (settings && typeof settings === 'object') {
      if (typeof settings.stars === 'number') s.stars = Math.max(s.stars || 0, settings.stars);
      if (settings.games) Object.keys(settings.games).forEach(function (g) {
        var cur = s.games[g], nw = settings.games[g];
        if (!cur) { s.games[g] = nw; added++; }
        else { s.games[g] = { plays: Math.max(cur.plays || 0, nw.plays || 0), best: Math.max(cur.best || 0, nw.best || 0), total: nw.total || cur.total }; updated++; }
      });
      if (Array.isArray(settings.stories)) {
        settings.stories.forEach(function (st) {
          if (!st || !st.id) return;
          if (!s.stories.some(function (x) { return x.id === st.id; })) { s.stories.push(st); added++; }
        });
      }
      if (settings.quran && settings.quran.mem) Object.keys(settings.quran.mem).forEach(function (sn) {
        var cur = s.quran.mem[sn] || [];
        var add = (settings.quran.mem[sn] || []).filter(function (a) { return cur.indexOf(a) < 0; });
        if (add.length) { s.quran.mem[sn] = cur.concat(add).sort(function (x, y) { return x - y; }); added += add.length; }
      });
      if (settings.skills) Object.keys(settings.skills).forEach(function (k) {
        var nw = settings.skills[k], cur = s.skills[k];
        if (!cur || (nw.ts || 0) > (cur.ts || 0)) { s.skills[k] = nw; updated++; }
      });
      if (Array.isArray(settings.storeFav)) settings.storeFav.forEach(function (id) { if (s.storeFav.indexOf(id) < 0) { s.storeFav.push(id); added++; } });
      if (settings.routine && !s.routine) s.routine = settings.routine;
      if (settings.childAge && !s.child.birthDate) s.child.age = settings.childAge;
      if (Array.isArray(settings.importedRecords)) mergeById(imp().records, settings.importedRecords);
    }
    UI.save();
    return Promise.resolve(added + updated);
  }

  var adapter = (MawqiiData.adapters && MawqiiData.adapters.custom)
    ? MawqiiData.adapters.custom({ read: read, write: write })
    : { read: read, write: write };

  function openImporter() {
    var presets = (window.MawqiiPresets ? MawqiiPresets.forApp('babytracker') : []);
    MawqiiImport.open({
      app: 'kids',
      presets: presets,
      targets: [
        { key: 'child', label: 'اسم الطفل', type: 'text', required: true },
        { key: 'birthDate', label: 'تاريخ الميلاد', type: 'date' },
        { key: 'date', label: 'التاريخ', type: 'date' },
        { key: 'type', label: 'النوع (رضاعة/نوم/حفاض/قياس)', type: 'text' },
        { key: 'amount', label: 'الكمية', type: 'number' },
        { key: 'unit', label: 'الوحدة', type: 'text' },
        { key: 'note', label: 'ملاحظة', type: 'text' }
      ],
      onSave: function (rows) {
        var s = S(), n = 0;
        rows.forEach(function (r) {
          if (r.child && !s.child.name) s.child.name = norm(r.child);
          if (r.birthDate && !s.child.birthDate) {
            s.child.birthDate = String(r.birthDate).slice(0, 10);
            var a = ageFrom(s.child.birthDate);
            if (a !== null && a >= 2 && a <= 10) s.child.age = a;
          }
          var id = 'old-' + (r.date || '') + '-' + (r.type || '') + '-' + n + '-' + Math.random().toString(36).slice(2, 7);
          imp().records.push({ id: id, childId: CHILD_ID, date: r.date || '', type: r.type || '', amount: r.amount === '' || r.amount == null ? '' : Number(r.amount), unit: r.unit || '', note: r.note || '' });
          n++;
        });
        UI.save();
        return Promise.resolve({ message: 'اتحفظ ' + n + ' صف في سجل التطبيق القديم، وظهرت في وضع ولي الأمر.' });
      }
    });
  }
  window.DawhaImport = { open: openImporter };

  MawqiiData.mount({
    app: 'kids',
    appVersion: 1,
    adapter: adapter,
    extra: [{
      title: 'استيراد من تطبيق قديم',
      text: 'CSV أو Excel من التطبيق اللي كنت بتستخدمه (نارا، هكلبيري، بيبي تراكر، بيبي ديبوك، تالي). بنقرا الأعمدة، بتظبطها مرة واحدة، وبتشوف المعاينة قبل أي حفظ.',
      label: 'اختار ملف',
      run: openImporter
    }],
    onImported: function () { UI.save(); UI.render(); }
  });
})();
