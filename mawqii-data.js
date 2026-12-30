/* mawqii-data.js — الصيغة المشتركة لبيانات تطبيقات ماوقعي
   نسخة ١ — ٣٠ ديسمبر ٢٠٢٦
   بتشتغل لوحدها: مفيش مكتبات، مفيش نت، مفيش حساب. كل حاجة على جهاز صاحبه. */
(function (global) {
  'use strict';

  var FORMAT = 'mawqii-data';
  var FORMAT_VERSION = 1;
  var PERSONAL_KEY = 'mawqii.personal.v1';

  var APPS = {
    elmawqii: { id: 'elmawqii', number: '٧٩', name: 'الموقع' },
    mawqii: { id: 'mawqii', number: '٥٧', name: 'موقعي' },
    sitechecklist: { id: 'sitechecklist', number: '٦٧', name: 'تشيك ليست الموقع' },
    mawsimiya: { id: 'mawsimiya', number: '٧٥', name: 'منتجات رابحة موسمية' },
    iktably: { id: 'iktably', number: '٧٦', name: 'اكتبلي' },
    studio77: { id: 'studio77', number: '٧٧', name: 'استوديو ٧٧' },
    aqrab: { id: 'aqrab', number: '٦٣', name: 'أقرب مكان ليا' },
    mizan: { id: 'mizan', number: '٥٩', name: 'ميزان الشارع' },
    maraya: { id: 'maraya', number: '٦٠', name: 'مرايا' },
    kids: { id: 'kids', number: '٨٠', name: 'كيدز' },
    babytracker: { id: 'babytracker', number: '٨١', name: 'بيبي تراكر' }
  };

  var SECTION_LABELS = {
    projects: 'مشاريع',
    pours: 'صبات',
    checklists: 'تشيك ليست',
    handovers: 'محاضر استلام',
    logs: 'يوميات',
    quantities: 'حصر',
    invoices: 'مستخلصات',
    fitems: 'بنود تشطيبات',
    payments: 'فلوس',
    snags: 'سناج',
    photos: 'صور',
    products: 'منتجات',
    drafts: 'مسودات',
    dict: 'قواعد تحويل',
    posts: 'بوستات',
    places: 'أماكن',
    contributions: 'إضافات',
    children: 'أطفال',
    growth: 'قياسات',
    milestones: 'مراحل',
    vaccines: 'تطعيمات',
    settings: 'إعدادات'
  };

  // اللي كل تطبيق بيفهمه من غيره
  var TAKES = {
    elmawqii: ['projects', 'pours', 'checklists', 'handovers', 'logs', 'quantities', 'invoices', 'fitems', 'payments', 'snags', 'photos'],
    mawqii: ['projects', 'invoices', 'quantities', 'payments', 'snags', 'photos'],
    sitechecklist: ['projects', 'checklists', 'handovers', 'photos'],
    mawsimiya: ['products'],
    iktably: ['drafts', 'dict'],
    studio77: ['posts'],
    aqrab: ['places', 'contributions'],
    kids: ['children', 'growth', 'milestones'],
    babytracker: ['children', 'growth', 'milestones', 'vaccines']
  };

  function appInfo(id) {
    return APPS[id] || { id: id || 'unknown', number: '', name: id || 'تطبيق' };
  }
  function label(key) {
    return SECTION_LABELS[key] || key;
  }
  function nowISO() {
    return new Date().toISOString();
  }
  function stamp(d) {
    d = d || new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function isArr(v) { return Object.prototype.toString.call(v) === '[object Array]'; }
  function countOf(v) {
    if (isArr(v)) return v.length;
    if (v && typeof v === 'object') return Object.keys(v).length;
    return v === undefined || v === null || v === '' ? 0 : 1;
  }

  /* ---------- الملف ---------- */

  function makeEnvelope(appId, payload, opts) {
    opts = opts || {};
    payload = payload || {};
    var info = appInfo(appId);
    var sections = payload.sections || {};
    var images = payload.images || [];
    var counts = {};
    Object.keys(sections).forEach(function (k) { counts[k] = countOf(sections[k]); });
    if (images.length) counts.images = images.length;
    return {
      format: FORMAT,
      formatVersion: FORMAT_VERSION,
      kind: 'app',
      app: { id: info.id, number: info.number, name: info.name },
      appVersion: opts.appVersion || 1,
      exportedAt: opts.exportedAt || nowISO(),
      counts: counts,
      payload: {
        sections: sections,
        settings: payload.settings || {},
        images: images
      },
      notes: opts.notes || ''
    };
  }

  function makePersonal(apps) {
    return {
      format: FORMAT,
      formatVersion: FORMAT_VERSION,
      kind: 'personal',
      exportedAt: nowISO(),
      apps: apps || {}
    };
  }

  function fromLegacy(obj) {
    // نسخة ٧٩ القديمة: {app:'elmawqii', v:1, projects, rows:{...}, photos:[{id,data}]}
    if (!obj || obj.app !== 'elmawqii' || !(obj.projects || obj.rows)) return null;
    var sections = { projects: obj.projects || [] };
    var rows = obj.rows || {};
    Object.keys(rows).forEach(function (k) { sections[k] = rows[k] || []; });
    var images = (obj.photos || []).map(function (p) {
      return { id: p.id, store: 'photos', name: p.name || '', mime: 'image/jpeg', data: p.data };
    });
    var env = makeEnvelope('elmawqii', { sections: sections, images: images }, { exportedAt: obj.exportedAt });
    env.notes = 'ملف بنسخة قديمة من التطبيق — اتحوّل للصيغة الجديدة.';
    env.legacy = true;
    return env;
  }

  function parse(input) {
    var obj = input;
    if (typeof input === 'string') {
      try { obj = JSON.parse(input); } catch (e) { return { ok: false, error: 'الملف مش JSON صالح' }; }
    }
    if (!obj || typeof obj !== 'object') return { ok: false, error: 'الملف فاضي' };

    var legacy = fromLegacy(obj);
    if (legacy) return { ok: true, envelope: legacy, kind: 'app', app: legacy.app, warnings: ['ملف بنسخة قديمة — اتحوّل للصيغة الجديدة'], legacy: true };

    if (obj.format !== FORMAT) {
      return { ok: false, error: 'الملف ده مش ملف تطبيقات ماوقعي' };
    }
    var warnings = [];
    var v = Number(obj.formatVersion) || 1;
    if (v > FORMAT_VERSION) warnings.push('الملف من نسخة أحدث (' + v + ') — هيتقرا اللي النسخة دي تفهمه');

    if (obj.kind === 'personal') {
      var apps = obj.apps || {};
      var known = Object.keys(apps).filter(function (k) { return !!appInfo(k).name; });
      return { ok: true, envelope: obj, kind: 'personal', apps: apps, appIds: known, warnings: warnings };
    }

    if (!obj.payload || typeof obj.payload !== 'object') return { ok: false, error: 'الملف ناقص — مفيش بيانات جواه' };
    var app = appInfo(obj.app && obj.app.id);
    return { ok: true, envelope: obj, kind: 'app', app: app, warnings: warnings };
  }

  /* ---------- الدمج ---------- */

  function keyOf(rec) {
    if (!rec || typeof rec !== 'object') return null;
    return rec.id !== undefined ? String(rec.id) : (rec.key !== undefined ? 'k:' + String(rec.key) : null);
  }
  function when(rec) {
    if (!rec || typeof rec !== 'object') return '';
    return String(rec.updatedAt || rec.createdAt || rec.date || '');
  }

  function mergeList(existing, incoming, mode) {
    existing = isArr(existing) ? existing.slice() : [];
    if (mode === 'replace') return isArr(incoming) ? incoming.slice() : existing;
    var index = {};
    existing.forEach(function (r, i) { var k = keyOf(r); if (k) index[k] = i; });
    var added = 0, updated = 0;
    (incoming || []).forEach(function (r) {
      var k = keyOf(r);
      if (!k) { existing.push(r); added++; return; }
      if (index[k] === undefined) { existing.push(r); index[k] = existing.length - 1; added++; return; }
      var cur = existing[index[k]];
      if (when(r) >= when(cur)) { existing[index[k]] = r; updated++; }
    });
    return { list: existing, added: added, updated: updated };
  }

  function applyPayload(current, incoming, mode, appId) {
    var takes = TAKES[appId] || null;
    var report = { applied: {}, skipped: [], added: 0, updated: 0 };
    current = current || {};
    var curSections = current.sections || {};
    var inSections = (incoming && incoming.sections) || {};
    var next = {};
    Object.keys(curSections).forEach(function (k) { next[k] = curSections[k]; });

    Object.keys(inSections).forEach(function (k) {
      if (takes && takes.indexOf(k) === -1 && k !== 'settings') { report.skipped.push(k); return; }
      var res = mergeList(next[k], inSections[k], mode);
      if (isArr(res)) { next[k] = res; report.applied[k] = countOf(res); return; }
      next[k] = res.list;
      report.added += res.added;
      report.updated += res.updated;
      report.applied[k] = { added: res.added, updated: res.updated };
    });

    var settings = current.settings || {};
    var inSettings = (incoming && incoming.settings) || {};
    Object.keys(inSettings).forEach(function (k) {
      if (mode === 'replace' || settings[k] === undefined) settings[k] = inSettings[k];
    });

    var images = (current.images || []).slice();
    if (mode === 'replace' && isArr(incoming && incoming.images)) images = [];
    var have = {};
    images.forEach(function (im) { have[String(im.id)] = true; });
    (incoming && incoming.images || []).forEach(function (im) {
      if (!im || im.id === undefined) return;
      if (!have[String(im.id)]) { images.push(im); have[String(im.id)] = true; }
    });

    return { payload: { sections: next, settings: settings, images: images }, report: report };
  }

  /* ---------- التخزين ---------- */

  function dataURLToBlob(dataURL) {
    var parts = String(dataURL || '').split(',');
    var mime = (parts[0].match(/:(.*?);/) || [])[1] || 'application/octet-stream';
    var bin = global.atob(parts[1] || '');
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new global.Blob([arr], { type: mime });
  }

  function blobToDataURL(blob) {
    return new Promise(function (resolve) {
      try {
        var r = new global.FileReader();
        r.onload = function () { resolve(r.result); };
        r.onerror = function () { resolve(''); };
        r.readAsDataURL(blob);
      } catch (e) { resolve(''); }
    });
  }

  function idbAdapter(cfg) {
    cfg = cfg || {};
    var dbName = cfg.db;
    var stores = cfg.stores || [];
    var blobFields = cfg.blobFields || {};

    function open() {
      return new Promise(function (resolve, reject) {
        var req = global.indexedDB.open(dbName);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error || new Error('مش قادر يفتح قاعدة البيانات')); };
      });
    }
    function all(db, name) {
      return new Promise(function (resolve) {
        if (!db.objectStoreNames.contains(name)) return resolve([]);
        try {
          var r = db.transaction(name, 'readonly').objectStore(name).getAll();
          r.onsuccess = function () { resolve(r.result || []); };
          r.onerror = function () { resolve([]); };
        } catch (e) { resolve([]); }
      });
    }

    return {
      async read() {
        var db = await open();
        var sections = {};
        var images = [];
        for (var i = 0; i < stores.length; i++) {
          var name = stores[i];
          var rows = await all(db, name);
          var fields = blobFields[name] || [];
          var clean = [];
          for (var j = 0; j < rows.length; j++) {
            var row = rows[j];
            var copy = {};
            Object.keys(row).forEach(function (k) { copy[k] = row[k]; });
            for (var f = 0; f < fields.length; f++) {
              var fld = fields[f];
              var val = copy[fld];
              if (val && typeof val === 'object' && typeof val.size === 'number') {
                var data = await blobToDataURL(val);
                if (data) images.push({ id: String(row.id) + ':' + fld, store: name, refId: row.id, field: fld, name: (row.name || row.id) + '', mime: val.type || 'image/jpeg', data: data });
                delete copy[fld];
              }
            }
            clean.push(copy);
          }
          sections[name] = clean;
        }
        try { db.close(); } catch (e) {}
        return { sections: sections, settings: {}, images: images };
      },

      async write(payload, opts) {
        opts = opts || {};
        var db = await open();
        var sections = payload.sections || {};
        var images = payload.images || [];
        var byStore = {};
        images.forEach(function (im) { (byStore[im.store || 'photos'] = byStore[im.store || 'photos'] || []).push(im); });

        function tx(name, mode) {
          return db.transaction(name, mode).objectStore(name);
        }
        function put(name, rec) {
          return new Promise(function (resolve) {
            if (!db.objectStoreNames.contains(name)) return resolve(false);
            try {
              var r = tx(name, 'readwrite').put(rec);
              r.onsuccess = function () { resolve(true); };
              r.onerror = function () { resolve(false); };
            } catch (e) { resolve(false); }
          });
        }
        function clear(name) {
          return new Promise(function (resolve) {
            if (!db.objectStoreNames.contains(name)) return resolve(false);
            try {
              var r = tx(name, 'readwrite').clear();
              r.onsuccess = function () { resolve(true); };
              r.onerror = function () { resolve(false); };
            } catch (e) { resolve(false); }
          });
        }

        var written = 0;
        if (opts.mode === 'replace') {
          for (var s = 0; s < stores.length; s++) await clear(stores[s]);
        }
        for (var k in sections) {
          if (!isArr(sections[k])) continue;
          for (var i = 0; i < sections[k].length; i++) {
            var rec = sections[k][i];
            if (rec && rec.id !== undefined) { if (await put(k, rec)) written++; }
          }
        }
        for (var store in byStore) {
          var fields = blobFields[store] || [];
          for (var n = 0; n < byStore[store].length; n++) {
            var im = byStore[store][n];
            if (!im.refId || !im.field || fields.indexOf(im.field) === -1) continue;
            var existing = await new Promise(function (resolve) {
              try {
                var r = tx(store, 'readonly').get(im.refId);
                r.onsuccess = function () { resolve(r.result || null); };
                r.onerror = function () { resolve(null); };
              } catch (e) { resolve(null); }
            });
            if (!existing) continue;
            existing[im.field] = dataURLToBlob(im.data);
            if (fields[1] && !existing[fields[1]] && im.field === fields[0]) existing[fields[1]] = dataURLToBlob(im.data);
            await put(store, existing);
            written++;
          }
        }
        try { db.close(); } catch (e) {}
        return written;
      }
    };
  }

  function lsAdapter(cfg) {
    cfg = cfg || {};
    var prefix = cfg.prefix || '';
    var keys = cfg.keys || null;

    return {
      async read() {
        var sections = { settings: {} };
        var raw = {};
        var list = keys || Object.keys(global.localStorage).filter(function (k) { return k.indexOf(prefix) === 0; });
        list.forEach(function (k) {
          var v = null;
          try { v = global.localStorage.getItem(k); } catch (e) { return; }
          if (v === null) return;
          var parsed = v;
          try { parsed = JSON.parse(v); } catch (e) {}
          raw[k] = parsed;
        });
        var flat = {};
        Object.keys(raw).forEach(function (k) {
          var short = keys ? k : k.slice(prefix.length);
          flat[short] = raw[k];
        });
        return { sections: { settings: flat }, settings: flat, images: [] };
      },
      async write(payload, opts) {
        var flat = (payload.sections && payload.sections.settings) || payload.settings || {};
        var n = 0;
        if (opts && opts.mode === 'replace') {
          var list = keys || Object.keys(global.localStorage).filter(function (k) { return k.indexOf(prefix) === 0; });
          list.forEach(function (k) { try { global.localStorage.removeItem(k); } catch (e) {} });
        }
        Object.keys(flat).forEach(function (k) {
          var full = keys ? k : prefix + k;
          try { global.localStorage.setItem(full, JSON.stringify(flat[k])); n++; } catch (e) {}
        });
        return n;
      }
    };
  }

  function customAdapter(readFn, writeFn) {
    return { read: readFn, write: writeFn };
  }

  /* ---------- الملف الشخصي ---------- */

  function personalGet() {
    try {
      var raw = global.localStorage.getItem(PERSONAL_KEY);
      if (!raw) return makePersonal({});
      var obj = JSON.parse(raw);
      if (obj && obj.format === FORMAT && obj.kind === 'personal') return obj;
    } catch (e) {}
    return makePersonal({});
  }

  function personalPut(envelope) {
    if (!envelope || envelope.kind !== 'app') return personalGet();
    var p = personalGet();
    p.apps[envelope.app.id] = envelope;
    p.exportedAt = nowISO();
    try { global.localStorage.setItem(PERSONAL_KEY, JSON.stringify(p)); } catch (e) {}
    return p;
  }

  function personalSummary() {
    var p = personalGet();
    var out = [];
    Object.keys(p.apps || {}).forEach(function (id) {
      var env = p.apps[id];
      out.push({ id: id, name: appInfo(id).name, number: appInfo(id).number, counts: env.counts || {}, exportedAt: env.exportedAt });
    });
    return out;
  }

  /* ---------- تنزيل وقراءة ---------- */

  function download(obj, filename) {
    var text = typeof obj === 'string' ? obj : JSON.stringify(obj);
    var blob = new global.Blob([text], { type: 'application/json' });
    var a = global.document.createElement('a');
    a.href = global.URL.createObjectURL(blob);
    a.download = filename;
    global.document.body.appendChild(a);
    a.click();
    setTimeout(function () { global.URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    return blob.size;
  }

  function readFile(file) {
    return new Promise(function (resolve, reject) {
      try {
        if (file.text) { file.text().then(resolve, reject); return; }
        var r = new global.FileReader();
        r.onload = function () { resolve(r.result); };
        r.onerror = function () { reject(r.error); };
        r.readAsText(file);
      } catch (e) { reject(e); }
    });
  }

  function humanSize(bytes) {
    if (bytes < 1024) return bytes + ' بايت';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' كيلو';
    return (bytes / (1024 * 1024)).toFixed(1) + ' ميجا';
  }

  /* ---------- الواجهة ---------- */

  var CSS = [
    '.mq-btn{position:fixed;bottom:18px;inset-inline-start:18px;z-index:9000;border:0;border-radius:999px;padding:12px 18px;font:600 15px/1.2 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;background:#0d4f4a;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.22);cursor:pointer}',
    '.mq-btn:active{transform:scale(.98)}',
    '.mq-veil{position:fixed;inset:0;background:rgba(12,20,20,.55);z-index:9001;display:flex;align-items:flex-end;justify-content:center}',
    '.mq-panel{background:#fff;color:#14201f;width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 16px 26px;font:15px/1.65 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;direction:rtl;text-align:right}',
    '@media(min-width:620px){.mq-veil{align-items:center}.mq-panel{border-radius:18px}}',
    '.mq-panel h2{margin:0 0 4px;font-size:20px}',
    '.mq-sub{margin:0 0 14px;color:#5a6b69;font-size:13.5px}',
    '.mq-sec{border:1px solid #e2e8e6;border-radius:14px;padding:12px 12px 14px;margin:0 0 12px}',
    '.mq-sec h3{margin:0 0 8px;font-size:15.5px}',
    '.mq-sec p{margin:0 0 10px;color:#4a5b59;font-size:13.5px}',
    '.mq-row{display:flex;flex-wrap:wrap;gap:8px}',
    '.mq-a{border:1px solid #0d4f4a;background:#fff;color:#0d4f4a;border-radius:10px;padding:10px 14px;font:600 14px/1.2 inherit;cursor:pointer}',
    '.mq-a.primary{background:#0d4f4a;color:#fff}',
    '.mq-a[disabled]{opacity:.45;cursor:default}',
    '.mq-note{font-size:12.5px;color:#6b7a78;margin:8px 0 0}',
    '.mq-ok{background:#eefaf3;border:1px solid #bfe6d2;border-radius:10px;padding:10px;font-size:13.5px;margin:8px 0}',
    '.mq-warn{background:#fff7e6;border:1px solid #f0d9a8;border-radius:10px;padding:10px;font-size:13.5px;margin:8px 0}',
    '.mq-err{background:#fdeeee;border:1px solid #f3c7c7;border-radius:10px;padding:10px;font-size:13.5px;margin:8px 0}',
    '.mq-list{list-style:none;margin:6px 0 0;padding:0;font-size:13.5px}',
    '.mq-list li{padding:5px 0;border-bottom:1px dashed #e6ecea}',
    '.mq-list li:last-child{border-bottom:0}',
    '.mq-x{position:absolute;inset-inline-end:14px;top:12px;border:0;background:transparent;font-size:22px;line-height:1;cursor:pointer;color:#5a6b69}',
    '.mq-panel{position:relative}',
    '.mq-file{display:none}'
  ].join('\n');

  function el(tag, attrs, children) {
    var n = global.document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }

  function mount(config) {
    config = config || {};
    var appId = config.app;
    var info = appInfo(appId);
    var adapter = config.adapter;
    var onChange = config.onImported || function () {};
    var extra = config.extra || [];
    var injected = false;

    function injectCSS() {
      if (injected || !global.document) return;
      injected = true;
      var s = el('style', { text: CSS });
      global.document.head.appendChild(s);
    }

    async function collect() {
      var data = await adapter.read();
      return makeEnvelope(appId, { sections: data.sections || {}, settings: data.settings || {}, images: data.images || [] }, { appVersion: config.appVersion || 1 });
    }

    function describe(env) {
      var bits = [];
      var counts = env.counts || {};
      Object.keys(counts).forEach(function (k) {
        if (k === 'images') return;
        if (counts[k]) bits.push(counts[k] + ' ' + label(k));
      });
      if (counts.images) bits.push(counts.images + ' صورة');
      return bits.length ? bits.join('، ') : 'مفيش بيانات محفوظة';
    }

    function panel() {
      var body = el('div', { class: 'mq-panel' });
      var veil = el('div', { class: 'mq-veil' }, [body]);
      function close() { veil.remove(); }
      veil.addEventListener('click', function (e) { if (e.target === veil) close(); });

      body.appendChild(el('button', { class: 'mq-x', text: '×', 'aria-label': 'اقفل', onclick: close }));
      body.appendChild(el('h2', { text: 'البيانات بتاعتك' }));
      body.appendChild(el('p', { class: 'mq-sub', text: 'كل حاجة جوه التطبيق على جهازك. الملف اللي بتنزّله بيقراه أي تطبيق تاني من تطبيقاتك.' }));

      // تصدير
      var exp = el('div', { class: 'mq-sec' });
      exp.appendChild(el('h3', { text: 'صدّر' }));
      var expInfo = el('p', { text: 'بيجهز…' });
      exp.appendChild(expInfo);
      var row1 = el('div', { class: 'mq-row' });
      var b1 = el('button', { class: 'mq-a primary', text: 'نزّل ملف التطبيق' });
      var b2 = el('button', { class: 'mq-a', text: 'نزّل الملف الشخصي كامل' });
      row1.appendChild(b1);
      row1.appendChild(b2);
      exp.appendChild(row1);
      var expNote = el('p', { class: 'mq-note' });
      exp.appendChild(expNote);
      body.appendChild(exp);

      // استيراد
      var imp = el('div', { class: 'mq-sec' });
      imp.appendChild(el('h3', { text: 'استورد' }));
      imp.appendChild(el('p', { text: 'اختار ملف من تطبيق تاني (أو ملفك الشخصي). الاستيراد بيضيف، مش بيمسح اللي عندك.' }));
      var fileInput = el('input', { class: 'mq-file', type: 'file', accept: '.json,application/json' });
      var b3 = el('button', { class: 'mq-a', text: 'اختار ملف' });
      var impOut = el('div');
      var row2 = el('div', { class: 'mq-row' }, [b3, fileInput]);
      imp.appendChild(row2);
      imp.appendChild(impOut);
      body.appendChild(imp);

      // الملف الشخصي
      var per = el('div', { class: 'mq-sec' });
      per.appendChild(el('h3', { text: 'الملف الشخصي' }));
      var perOut = el('div');
      per.appendChild(perOut);
      body.appendChild(per);

      extra.forEach(function (x) {
        var sec = el('div', { class: 'mq-sec' });
        sec.appendChild(el('h3', { text: x.title }));
        if (x.text) sec.appendChild(el('p', { text: x.text }));
        var btn = el('button', { class: 'mq-a', text: x.label });
        btn.addEventListener('click', function () { x.run({ close: close, refresh: refresh }); });
        sec.appendChild(btn);
        body.appendChild(sec);
      });

      body.appendChild(el('p', { class: 'mq-note', text: 'مفيش نت ولا حساب: الملف بيتعمل ويتقرا على الجهاز.' }));

      var current = null;

      async function refresh() {
        try {
          current = await collect();
          expInfo.textContent = 'اللي عندك دلوقتي: ' + describe(current);
        } catch (e) {
          expInfo.textContent = 'مش قادر يقرا البيانات';
        }
        var list = personalSummary();
        perOut.innerHTML = '';
        if (!list.length) {
          perOut.appendChild(el('p', { class: 'mq-note', text: 'لسه فاضي. كل مرة تستورد ملف تطبيق، بيتحفظ هنا وبيتنزّل مع الملف الشخصي.' }));
          b2.setAttribute('disabled', 'disabled');
        } else {
          var ul = el('ul', { class: 'mq-list' });
          list.forEach(function (a) {
            ul.appendChild(el('li', { text: (a.name || a.id) + (a.number ? ' (' + a.number + ')' : '') + ' — ' + (a.counts && Object.keys(a.counts).length ? 'فيه بيانات' : 'فاضي') }));
          });
          perOut.appendChild(ul);
          b2.removeAttribute('disabled');
        }
      }

      b1.addEventListener('click', async function () {
        b1.setAttribute('disabled', 'disabled');
        b1.textContent = 'بيجهز…';
        try {
          var env = await collect();
          var size = download(env, 'mawqii-' + appId + '-' + stamp() + '.json');
          expNote.textContent = 'نزل: ' + humanSize(size);
          personalPut(env);
          refresh();
        } catch (e) { expNote.textContent = 'مش قادر يجهز الملف'; }
        b1.removeAttribute('disabled');
        b1.textContent = 'نزّل ملف التطبيق';
      });

      b2.addEventListener('click', async function () {
        b2.setAttribute('disabled', 'disabled');
        b2.textContent = 'بيجهز…';
        try {
          var mine = await collect();
          personalPut(mine);
          var p = personalGet();
          download(p, 'mawqii-personal-' + stamp() + '.json');
          expNote.textContent = 'الملف الشخصي نزل — فيه: ' + Object.keys(p.apps).map(function (id) { return appInfo(id).name; }).join('، ');
        } catch (e) { expNote.textContent = 'مش قادر يجهز الملف الشخصي'; }
        b2.removeAttribute('disabled');
        b2.textContent = 'نزّل الملف الشخصي كامل';
      });

      b3.addEventListener('click', function () { fileInput.click(); });

      fileInput.addEventListener('change', async function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        impOut.innerHTML = '';
        var parsed = null;
        try { parsed = parse(await readFile(file)); } catch (e) { parsed = { ok: false, error: 'مش قادر يقرا الملف' }; }
        fileInput.value = '';
        if (!parsed.ok) {
          impOut.appendChild(el('div', { class: 'mq-err', text: parsed.error }));
          return;
        }
        (parsed.warnings || []).forEach(function (w) { impOut.appendChild(el('div', { class: 'mq-warn', text: w })); });

        var sourceApp, env;
        if (parsed.kind === 'personal') {
          env = (parsed.apps || {})[appId] || null;
          sourceApp = 'الملف الشخصي';
          if (!env) {
            var names = Object.keys(parsed.apps || {}).map(function (id) { return appInfo(id).name; });
            impOut.appendChild(el('div', { class: 'mq-warn', text: 'الملف الشخصي ده فيه: ' + (names.join('، ') || 'مفيش') + ' — ومفيش فيه حاجة للتطبيق ده.' }));
            return;
          }
        } else {
          env = parsed.envelope;
          sourceApp = parsed.app.name + (parsed.app.number ? ' (' + parsed.app.number + ')' : '');
        }

        var takes = TAKES[appId] || [];
        var incomingSections = (env.payload && env.payload.sections) || {};
        var useful = Object.keys(incomingSections).filter(function (k) { return !takes.length || takes.indexOf(k) !== -1; });
        var notUseful = Object.keys(incomingSections).filter(function (k) { return takes.length && takes.indexOf(k) === -1; });

        impOut.appendChild(el('div', { class: 'mq-ok', text: 'الملف من: ' + sourceApp + ' — ' + describe(env) }));
        if (!useful.length) {
          impOut.appendChild(el('div', { class: 'mq-warn', text: 'التطبيق ده مش بيفهم حاجة من الملف ده' + (notUseful.length ? ' (فيه ' + notUseful.map(label).join('، ') + ')' : '') + '.' }));
          return;
        }
        impOut.appendChild(el('p', { class: 'mq-note', text: 'هيستورد: ' + useful.map(label).join('، ') }));
        if (notUseful.length) impOut.appendChild(el('p', { class: 'mq-note', text: 'هيتجاهل: ' + notUseful.map(label).join('، ') }));

        var go = el('button', { class: 'mq-a primary', text: 'استورد دلوقتي' });
        impOut.appendChild(go);
        go.addEventListener('click', async function () {
          go.setAttribute('disabled', 'disabled');
          go.textContent = 'بيستورد…';
          try {
            var currentData = await adapter.read();
            var merged = applyPayload(currentData, env.payload, 'merge', appId);
            await adapter.write(merged.payload, { mode: 'merge' });
            personalPut(env);
            var rep = merged.report;
            var lines = [];
            Object.keys(rep.applied).forEach(function (k) {
              var v = rep.applied[k];
              lines.push(label(k) + ': ' + (typeof v === 'number' ? v : '+' + v.added + ' / ~' + v.updated));
            });
            impOut.appendChild(el('div', { class: 'mq-ok', text: 'اتستورد ✓ ' + lines.join(' — ') }));
            onChange();
            refresh();
          } catch (e) {
            impOut.appendChild(el('div', { class: 'mq-err', text: 'الاستيراد وقف — اتأكد إن التطبيق مفتوح وحاول تاني' }));
          }
        });
      });

      global.document.body.appendChild(veil);
      refresh();
    }

    injectCSS();
    var btn = el('button', { class: 'mq-btn', text: config.label || 'البيانات', 'aria-label': 'البيانات: تصدير واستيراد' });
    btn.addEventListener('click', panel);
    global.document.body.appendChild(btn);
    return { open: panel };
  }

  var api = {
    FORMAT: FORMAT,
    VERSION: FORMAT_VERSION,
    APPS: APPS,
    TAKES: TAKES,
    labels: SECTION_LABELS,
    appInfo: appInfo,
    makeEnvelope: makeEnvelope,
    makePersonal: makePersonal,
    parse: parse,
    applyPayload: applyPayload,
    download: download,
    readFile: readFile,
    humanSize: humanSize,
    personalGet: personalGet,
    personalPut: personalPut,
    personalSummary: personalSummary,
    blobToDataURL: blobToDataURL,
    dataURLToBlob: dataURLToBlob,
    adapters: { idb: idbAdapter, ls: lsAdapter, lsKeys: function (keys) { return lsAdapter({ keys: keys }); }, custom: customAdapter },
    mount: mount
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.MawqiiData = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
