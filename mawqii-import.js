/* mawqii-import.js — استيراد من التطبيقات القديمة: CSV و JSON و Excel
   نسخة ١ — ٣٠ ديسمبر ٢٠٢٦
   بيشتغل مع mawqii-data.js: نفس الشكل، ونفس فكرة «كل حاجة على جهازك». */
(function (global) {
  'use strict';

  var MAP_KEY = 'mawqii.map.v1.';

  /* ---------- أرقام وتواريخ بالعربي ---------- */

  var AR_DIGITS = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9', '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9' };

  function latin(s) {
    return String(s === undefined || s === null ? '' : s).replace(/[٠-٩۰-۹]/g, function (d) { return AR_DIGITS[d] || d; });
  }
  function clean(s) {
    return latin(s).replace(/\u200f|\u200e|\u061c/g, '').replace(/\s+/g, ' ').trim();
  }
  function parseNum(v) {
    if (typeof v === 'number') return isFinite(v) ? v : null;
    var s = clean(v);
    if (!s) return null;
    s = s.replace(/٬/g, '').replace(/٫/g, '.');
    // أرقام أوروبية: 1.234,56
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    s = s.replace(/,/g, '');
    var m = s.match(/-?\d+(?:\.\d+)?/);
    if (!m) return null;
    var n = Number(m[0]);
    return isFinite(n) ? n : null;
  }
  function excelSerial(n) {
    // ٤٥٦٥٨ = يوم في إكسل، بيبدأ من ١٨٩٩-١٢-٣٠
    if (!(n > 20000 && n < 80000)) return null;
    var ms = Math.round((n - 25569) * 86400 * 1000);
    var d = new Date(ms);
    if (isNaN(d.getTime())) return null;
    return d;
  }
  function parseDate(v) {
    if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
    if (typeof v === 'number') {
      if (v > 1e12) { var d0 = new Date(v); return isNaN(d0.getTime()) ? null : d0; }
      if (v > 1e9) { var d1 = new Date(v * 1000); return isNaN(d1.getTime()) ? null : d1; }
      var ex = excelSerial(v);
      if (ex) return ex;
      return null;
    }
    var s = clean(v);
    if (!s) return null;
    var m;
    if ((m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/))) {
      return mkDate(+m[1], +m[2], +m[3], +(m[4] || 0), +(m[5] || 0));
    }
    if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})(?:[ T](\d{1,2}):(\d{2}))?/))) {
      var a = +m[1], b = +m[2], y = +m[3];
      if (y < 100) y += 2000;
      var day = a, mon = b;
      if (a > 12 && b <= 12) { day = a; mon = b; }
      else if (b > 12 && a <= 12) { day = b; mon = a; }
      return mkDate(y, mon, day, +(m[4] || 0), +(m[5] || 0));
    }
    if ((m = s.match(/^(\d{1,2})[ ]+([A-Za-z]{3,})[ ]+(\d{2,4})/))) {
      var months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
      var mi = months.indexOf(m[2].slice(0, 3).toLowerCase());
      if (mi >= 0) { var yy = +m[3]; if (yy < 100) yy += 2000; return mkDate(yy, mi + 1, +m[1]); }
    }
    if ((m = s.match(/^([A-Za-z]{3,})[ ]+(\d{1,2}),?[ ]+(\d{4})/))) {
      var months2 = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
      var idx = months2.indexOf(m[1].toLowerCase());
      if (idx >= 0) return mkDate(+m[3], idx + 1, +m[2]);
    }
    var t = Date.parse(s);
    if (!isNaN(t)) return new Date(t);
    return null;
  }
  function mkDate(y, m, d, h, mi) {
    if (!y || !m || !d || m > 12 || d > 31) return null;
    var dt = new Date(y, m - 1, d, h || 0, mi || 0, 0, 0);
    if (dt.getFullYear() !== y) return null;
    return dt;
  }
  function isoDate(d) {
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function isoFull(d) {
    return isoDate(d) + 'T' + (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
  }

  /* ---------- قراءة الملفات ---------- */

  function sniffDelimiter(text) {
    var head = text.slice(0, 4000).split(/\r?\n/).slice(0, 5).join('\n');
    var cands = [',', ';', '\t', '|'];
    var best = ',', bestN = 0;
    cands.forEach(function (c) {
      var n = head.split(c).length - 1;
      if (n > bestN) { bestN = n; best = c; }
    });
    return best;
  }

  function parseCSV(text) {
    text = text.replace(/^\uFEFF/, '');
    var delim = sniffDelimiter(text);
    var rows = [];
    var row = [];
    var field = '';
    var inQ = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (inQ) {
        if (ch === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else inQ = false;
        } else field += ch;
        continue;
      }
      if (ch === '"') { inQ = true; continue; }
      if (ch === delim) { row.push(field); field = ''; continue; }
      if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; continue; }
      if (ch === '\r') continue;
      field += ch;
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    rows = rows.filter(function (r) { return r.some(function (c) { return clean(c) !== ''; }); });
    return rows;
  }

  function rowsToTable(rows) {
    if (!rows.length) return { headers: [], rows: [] };
    var first = rows[0];
    var looksHeader = first.filter(function (c) { return clean(c) && parseNum(c) === null; }).length >= Math.max(1, Math.floor(first.length * 0.6));
    var headers, body;
    if (looksHeader) { headers = first.map(function (c, i) { return clean(c) || ('عمود ' + (i + 1)); }); body = rows.slice(1); }
    else { headers = first.map(function (c, i) { return 'عمود ' + (i + 1); }); body = rows; }
    var seen = {};
    headers = headers.map(function (h) {
      if (seen[h] === undefined) { seen[h] = 1; return h; }
      seen[h]++; return h + ' (' + seen[h] + ')';
    });
    return { headers: headers, rows: body, hasHeader: looksHeader };
  }

  function parseJSON(text) {
    var obj = JSON.parse(text);
    var arr = null;
    if (Array.isArray(obj)) arr = obj;
    else if (obj && Array.isArray(obj.data)) arr = obj.data;
    else if (obj && Array.isArray(obj.rows)) arr = obj.rows;
    else if (obj && Array.isArray(obj.items)) arr = obj.items;
    else if (obj && Array.isArray(obj.records)) arr = obj.records;
    else if (obj && Array.isArray(obj.entries)) arr = obj.entries;
    else if (obj && typeof obj === 'object') {
      // ملف فيه قوائم: خد أكبر قائمة
      var best = null;
      Object.keys(obj).forEach(function (k) {
        if (Array.isArray(obj[k]) && (!best || obj[k].length > best.length)) best = obj[k];
      });
      arr = best;
    }
    if (!arr || !arr.length) return { headers: [], rows: [] };
    if (typeof arr[0] !== 'object') return rowsToTable(arr.map(function (v) { return [v]; }));
    var headers = [];
    arr.forEach(function (o) {
      Object.keys(o || {}).forEach(function (k) { if (headers.indexOf(k) === -1) headers.push(k); });
    });
    var rows = arr.map(function (o) {
      return headers.map(function (h) {
        var v = o[h];
        if (v === null || v === undefined) return '';
        if (typeof v === 'object') return JSON.stringify(v);
        return String(v);
      });
    });
    return { headers: headers, rows: rows, hasHeader: true };
  }

  /* ---------- Excel (.xlsx) من غير مكتبات ---------- */

  function u16(dv, off) { return dv.getUint16(off, true); }
  function u32(dv, off) { return dv.getUint32(off, true); }

  async function inflateRaw(bytes) {
    if (typeof global.DecompressionStream === 'undefined') return null;
    try {
      var ds = new global.DecompressionStream('deflate-raw');
      var stream = new global.Blob([bytes]).stream().pipeThrough(ds);
      var buf = await new global.Response(stream).arrayBuffer();
      return new Uint8Array(buf);
    } catch (e) { return null; }
  }

  async function unzip(buffer) {
    var dv = new DataView(buffer);
    var eocd = -1;
    for (var i = buffer.byteLength - 22; i >= Math.max(0, buffer.byteLength - 66000); i--) {
      if (u32(dv, i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('الملف مش ملف إكسل صالح');
    var count = u16(dv, eocd + 10);
    var cdOff = u32(dv, eocd + 16);
    var files = {};
    var p = cdOff;
    for (var n = 0; n < count; n++) {
      if (u32(dv, p) !== 0x02014b50) break;
      var method = u16(dv, p + 10);
      var csize = u32(dv, p + 20);
      var nameLen = u16(dv, p + 28);
      var extraLen = u16(dv, p + 30);
      var commentLen = u16(dv, p + 32);
      var localOff = u32(dv, p + 42);
      var name = new TextDecoder('utf-8').decode(new Uint8Array(buffer, p + 46, nameLen));
      var lnameLen = u16(dv, localOff + 26);
      var lextraLen = u16(dv, localOff + 28);
      var dataStart = localOff + 30 + lnameLen + lextraLen;
      files[name] = { method: method, csize: csize, start: dataStart };
      p += 46 + nameLen + extraLen + commentLen;
    }
    async function read(name) {
      var f = files[name];
      if (!f) return null;
      var raw = new Uint8Array(buffer, f.start, f.csize);
      if (f.method === 0) return new TextDecoder('utf-8').decode(raw);
      var out = await inflateRaw(raw);
      if (!out) throw new Error('متصفحك مش قادر يفك ضغط ملفات إكسل — صدّر الشيت CSV من إكسل');
      return new TextDecoder('utf-8').decode(out);
    }
    return { files: files, read: read };
  }

  function xmlText(s) {
    return String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (_, d) { return String.fromCharCode(+d); }).replace(/&amp;/g, '&');
  }

  function colIndex(ref) {
    var m = String(ref).match(/^([A-Z]+)/);
    if (!m) return -1;
    var s = m[1], n = 0;
    for (var i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 64);
    return n - 1;
  }

  async function readXlsx(buffer) {
    var zip = await unzip(buffer);
    var shared = [];
    var ss = await zip.read('xl/sharedStrings.xml');
    if (ss) {
      var items = ss.match(/<si[\s>][\s\S]*?<\/si>|<si\/>/g) || [];
      items.forEach(function (si) {
        var texts = si.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || [];
        var joined = texts.map(function (t) { return xmlText(t.replace(/<[^>]+>/g, '')); }).join('');
        shared.push(joined);
      });
    }
    var sheetName = 'xl/worksheets/sheet1.xml';
    var wb = await zip.read('xl/workbook.xml');
    var rels = await zip.read('xl/_rels/workbook.xml.rels');
    if (wb && rels) {
      var firstSheet = (wb.match(/<sheet[^>]*r:id="([^"]+)"/) || [])[1];
      if (firstSheet) {
        var relMatch = rels.match(new RegExp('<Relationship[^>]*Id="' + firstSheet + '"[^>]*Target="([^"]+)"'));
        if (relMatch) {
          var target = relMatch[1].replace(/^\/?xl\//, '');
          if (zip.files['xl/' + target]) sheetName = 'xl/' + target;
        }
      }
    }
    var sheet = await zip.read(sheetName);
    if (!sheet) throw new Error('مفيش شيت في الملف');

    var table = [];
    var rowMatches = sheet.match(/<row[\s\S]*?<\/row>/g) || [];
    rowMatches.forEach(function (rowXml) {
      var cells = rowXml.match(/<c[^>]*\/>|<c[^>]*>[\s\S]*?<\/c>/g) || [];
      var arr = [];
      cells.forEach(function (c) {
        var ref = (c.match(/r="([A-Z]+\d+)"/) || [])[1];
        var idx = ref ? colIndex(ref) : arr.length;
        var t = (c.match(/t="([^"]+)"/) || [])[1];
        var val = '';
        if (t === 'inlineStr') {
          var is = c.match(/<t[^>]*>([\s\S]*?)<\/t>/);
          val = is ? xmlText(is[1]) : '';
        } else {
          var v = c.match(/<v[^>]*>([\s\S]*?)<\/v>/);
          var raw = v ? xmlText(v[1]) : '';
          if (t === 's') val = shared[+raw] !== undefined ? shared[+raw] : '';
          else if (t === 'str' || t === 'e') val = raw;
          else val = raw;
        }
        arr[idx] = val;
      });
      for (var i = 0; i < arr.length; i++) if (arr[i] === undefined) arr[i] = '';
      if (arr.some(function (x) { return clean(x) !== ''; })) table.push(arr);
    });
    return rowsToTable(table);
  }

  async function parseFile(file) {
    var name = (file.name || '').toLowerCase();
    if (/\.xlsx$/.test(name)) {
      var buf = await file.arrayBuffer();
      var t = await readXlsx(buf);
      return { headers: t.headers, rows: t.rows, kind: 'xlsx' };
    }
    if (/\.xls$/.test(name)) throw new Error('ملف إكسل قديم (.xls) — افتحه في إكسل واحفظه .xlsx أو CSV');
    var text = await file.text();
    if (/\.json$/.test(name) || /^\s*[\[{]/.test(text)) {
      var j = parseJSON(text);
      return { headers: j.headers, rows: j.rows, kind: 'json' };
    }
    var rows = parseCSV(text);
    var tbl = rowsToTable(rows);
    return { headers: tbl.headers, rows: tbl.rows, kind: 'csv' };
  }

  /* ---------- المطابقة ---------- */

  function norm(s) {
    return clean(s).toLowerCase().replace(/[\[\](){}_\-/\\.,:;'"#]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function scorePreset(headers, preset) {
    var pool = preset.columns || {};
    var hits = 0;
    Object.keys(pool).forEach(function (field) {
      var aliases = pool[field] || [];
      if (headers.some(function (h) { return aliases.some(function (a) { return norm(h) === norm(a); }); })) hits++;
    });
    var total = Object.keys(pool).length || 1;
    return hits / total;
  }

  function guessField(header, targets) {
    var h = norm(header);
    var best = null;
    targets.forEach(function (t) {
      var names = [t.key].concat(t.aliases || []);
      names.forEach(function (n) {
        var nn = norm(n);
        if (!nn) return;
        if (h === nn) { if (!best || best.score < 3) best = { key: t.key, score: 3 }; }
        else if (h.indexOf(nn) !== -1 && (!best || best.score < 2)) best = { key: t.key, score: 2 };
      });
    });
    return best ? best.key : '';
  }

  function buildMapping(headers, targets, preset) {
    var mapping = {};
    targets.forEach(function (t) { mapping[t.key] = ''; });
    if (preset && preset.columns) {
      Object.keys(preset.columns).forEach(function (field) {
        if (mapping[field] === undefined) return;
        var aliases = preset.columns[field] || [];
        for (var i = 0; i < headers.length; i++) {
          var h = norm(headers[i]);
          if (aliases.some(function (a) { return norm(a) === h; })) { mapping[field] = String(i); break; }
        }
      });
    }
    targets.forEach(function (t) {
      if (mapping[t.key] !== '') return;
      for (var i = 0; i < headers.length; i++) {
        if (Object.keys(mapping).some(function (k) { return mapping[k] === String(i); })) continue;
        if (guessField(headers[i], [t]) === t.key) { mapping[t.key] = String(i); break; }
      }
    });
    return mapping;
  }

  function rowValue(row, mapping, key) {
    var idx = mapping[key];
    if (idx === '' || idx === undefined || idx === null) return '';
    return row[Number(idx)] === undefined ? '' : row[Number(idx)];
  }

  function normalize(rows, mapping, targets, opts) {
    opts = opts || {};
    var ok = [];
    var bad = [];
    var reasons = {};
    rows.forEach(function (row, i) {
      var empty = !row.some(function (c) { return clean(c) !== ''; });
      if (empty) return;
      var out = {};
      var problem = null;
      targets.forEach(function (t) {
        var raw = rowValue(row, mapping, t.key);
        if (t.type === 'date') {
          var d = parseDate(raw);
          if (d) out[t.key] = opts.dateTime ? isoFull(d) : isoDate(d);
          else if (t.required) problem = problem || ('التاريخ مش مفهوم: "' + clean(raw) + '"');
          else out[t.key] = '';
        } else if (t.type === 'number') {
          var n = parseNum(raw);
          if (n === null) { if (t.required) problem = problem || (t.label + ' مش رقم: "' + clean(raw) + '"'); out[t.key] = 0; }
          else out[t.key] = n;
        } else {
          out[t.key] = clean(raw);
          if (t.required && !out[t.key]) problem = problem || ('مفيش ' + t.label);
        }
      });
      if (problem) {
        bad.push({ index: i + 1, reason: problem, row: row });
        reasons[problem.replace(/"[^"]*"/, '"…"')] = (reasons[problem.replace(/"[^"]*"/, '"…"')] || 0) + 1;
      } else {
        out.__row = i + 1;
        ok.push(out);
      }
    });
    return { ok: ok, bad: bad, reasons: reasons };
  }

  /* ---------- الحفظ والاسترجاع ---------- */

  function signature(app, headers) {
    var s = headers.join('|');
    var h = 0;
    for (var i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
    return MAP_KEY + app + '.' + Math.abs(h);
  }
  function saveMapping(app, headers, mapping, presetId) {
    try { global.localStorage.setItem(signature(app, headers), JSON.stringify({ mapping: mapping, preset: presetId || '', at: new Date().toISOString() })); } catch (e) {}
  }
  function loadMapping(app, headers) {
    try {
      var raw = global.localStorage.getItem(signature(app, headers));
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  /* ---------- الواجهة ---------- */

  var CSS = [
    '.mq-w{position:fixed;inset:0;background:rgba(12,20,20,.55);z-index:9100;display:flex;align-items:flex-end;justify-content:center}',
    '.mq-wp{background:#fff;color:#14201f;width:100%;max-width:720px;max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px 14px 24px;font:15px/1.6 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;direction:rtl;text-align:right;position:relative}',
    '@media(min-width:760px){.mq-w{align-items:center}.mq-wp{border-radius:18px}}',
    '.mq-wp h2{margin:0 0 4px;font-size:19px}',
    '.mq-wp h3{margin:14px 0 6px;font-size:15.5px}',
    '.mq-wp p{margin:0 0 10px;color:#4a5b59;font-size:13.5px}',
    '.mq-step{border:1px solid #e2e8e6;border-radius:14px;padding:12px;margin:0 0 12px}',
    '.mq-map{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center}',
    '.mq-map label{font-size:13.5px;font-weight:600}',
    '.mq-map select{width:100%;padding:9px;border:1px solid #cfd8d6;border-radius:9px;font:14px inherit;background:#fff}',
    '.mq-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
    '.mq-b{border:1px solid #0d4f4a;background:#fff;color:#0d4f4a;border-radius:10px;padding:10px 14px;font:600 14px inherit;cursor:pointer}',
    '.mq-b.p{background:#0d4f4a;color:#fff}',
    '.mq-b[disabled]{opacity:.45;cursor:default}',
    '.mq-x{position:absolute;inset-inline-end:12px;top:10px;border:0;background:transparent;font-size:22px;cursor:pointer;color:#5a6b69}',
    '.mq-t{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:6px}',
    '.mq-t th,.mq-t td{border:1px solid #e2e8e6;padding:5px 6px;text-align:right;white-space:nowrap;overflow:hidden;max-width:160px;text-overflow:ellipsis}',
    '.mq-t th{background:#f3f7f5;font-weight:600}',
    '.mq-ok{background:#eefaf3;border:1px solid #bfe6d2;border-radius:10px;padding:10px;font-size:13.5px;margin:8px 0}',
    '.mq-warn{background:#fff7e6;border:1px solid #f0d9a8;border-radius:10px;padding:10px;font-size:13.5px;margin:8px 0}',
    '.mq-err{background:#fdeeee;border:1px solid #f3c7c7;border-radius:10px;padding:10px;font-size:13.5px;margin:8px 0}',
    '.mq-pill{display:inline-block;background:#eef4f2;border-radius:999px;padding:3px 10px;font-size:12.5px;margin:0 0 0 6px}',
    '.mq-file{display:none}',
    '.mq-scroll{max-height:240px;overflow:auto;border-radius:10px}'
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

  function open(config) {
    var app = config.app;
    var targets = config.targets || [];
    var presets = (config.presets || []).slice();
    if (!global.document.querySelector('style[data-mq-import]')) {
      var st = el('style', { text: CSS });
      st.setAttribute('data-mq-import', '1');
      global.document.head.appendChild(st);
    }

    var veil = el('div', { class: 'mq-w' });
    var body = el('div', { class: 'mq-wp' });
    veil.appendChild(body);
    veil.addEventListener('click', function (e) { if (e.target === veil) veil.remove(); });

    var state = { table: null, preset: null, mapping: {}, normalized: null, fileName: '' };

    function close() { veil.remove(); }

    function head(title, sub) {
      body.appendChild(el('button', { class: 'mq-x', text: '×', onclick: close }));
      body.appendChild(el('h2', { text: title }));
      if (sub) body.appendChild(el('p', { text: sub }));
    }

    function renderStart() {
      body.innerHTML = '';
      head(config.title || 'استيراد من تطبيق تاني', 'اختار ملف من التطبيق القديم (CSV أو Excel أو JSON). الملف بيتقرا على جهازك ومش بيتبعت لحتة.');

      var sec = el('div', { class: 'mq-step' });
      if (presets.length) {
        sec.appendChild(el('h3', { text: 'من تطبيق إيه؟' }));
        var wrap = el('div', { class: 'mq-btns' });
        presets.forEach(function (p) {
          var b = el('button', { class: 'mq-b', text: p.label });
          b.addEventListener('click', function () { state.preset = p; pickFile(p); });
          wrap.appendChild(b);
        });
        var b0 = el('button', { class: 'mq-b p', text: 'ملف عادي / مش متأكد' });
        b0.addEventListener('click', function () { state.preset = null; pickFile(null); });
        wrap.appendChild(b0);
        sec.appendChild(wrap);
        sec.appendChild(el('p', { class: 'mq-note', text: 'لو التطبيق مش في اللستة، اختار «ملف عادي» وظبّط الأعمدة مرة واحدة — التطبيق بيحفظ الضبط.' }));
      } else {
        var b1 = el('button', { class: 'mq-b p', text: 'اختار ملف' });
        b1.addEventListener('click', function () { pickFile(null); });
        sec.appendChild(b1);
      }
      body.appendChild(sec);

      var input = el('input', { class: 'mq-file', type: 'file', accept: '.csv,.tsv,.txt,.json,.xlsx,text/csv,application/json' });
      body.appendChild(input);
      input.addEventListener('change', function () {
        var f = input.files && input.files[0];
        if (f) handleFile(f);
      });
      state.input = input;
    }

    function pickFile() {
      state.input.click();
    }

    async function handleFile(file) {
      state.fileName = file.name || '';
      body.innerHTML = '';
      head('بيقرا الملف…', file.name);
      try {
        var table = await parseFile(file);
        if (!table.rows.length) throw new Error('الملف فاضي أو مفيهوش صفوف');
        state.table = table;
        if (!state.preset && presets.length) {
          var best = null, bestScore = 0;
          presets.forEach(function (p) {
            var sc = scorePreset(table.headers, p);
            if (sc > bestScore) { bestScore = sc; best = p; }
          });
          if (best && bestScore >= 0.6) state.preset = best;
        }
        state.mapping = buildMapping(table.headers, targets, state.preset);
        var saved = loadMapping(app, table.headers);
        if (saved && saved.mapping) state.mapping = saved.mapping;
        renderMap();
      } catch (e) {
        body.innerHTML = '';
        head('مش قادر يقرا الملف');
        body.appendChild(el('div', { class: 'mq-err', text: e.message || 'خطأ في القراءة' }));
        var again = el('button', { class: 'mq-b', text: 'جرّب ملف تاني' });
        again.addEventListener('click', renderStart);
        body.appendChild(again);
      }
    }

    function renderMap() {
      var table = state.table;
      body.innerHTML = '';
      head('ظبّط الأعمدة', 'الملف: ' + state.fileName + ' — ' + table.rows.length + ' صف، ' + table.headers.length + ' عمود');

      if (state.preset) body.appendChild(el('div', { class: 'mq-ok', text: 'الملف شكله من: ' + state.preset.label + ' — الأعمدة اتظبطت لوحدها. راجعها وكمّل.' }));

      var sec = el('div', { class: 'mq-step' });
      sec.appendChild(el('h3', { text: 'كل عمود عندنا بياخد إيه من الملف؟' }));
      var grid = el('div', { class: 'mq-map' });
      targets.forEach(function (t) {
        grid.appendChild(el('label', { text: t.label + (t.required ? ' *' : '') }));
        var sel = el('select');
        sel.appendChild(el('option', { value: '', text: '— مش موجود —' }));
        table.headers.forEach(function (h, i) {
          var o = el('option', { value: String(i), text: h });
          if (String(i) === String(state.mapping[t.key] || '')) o.setAttribute('selected', 'selected');
          sel.appendChild(o);
        });
        sel.addEventListener('change', function () {
          state.mapping[t.key] = sel.value;
          preview();
        });
        grid.appendChild(sel);
      });
      sec.appendChild(grid);
      body.appendChild(sec);

      var pv = el('div', { class: 'mq-step' });
      pv.appendChild(el('h3', { text: 'قبل الحفظ: هيحصّل إيه' }));
      var pvOut = el('div');
      pv.appendChild(pvOut);
      body.appendChild(pv);

      function preview() {
        state.normalized = normalize(table.rows, state.mapping, targets, config);
        var n = state.normalized;
        pvOut.innerHTML = '';
        var missing = targets.filter(function (t) { return t.required && (state.mapping[t.key] === '' || state.mapping[t.key] === undefined); });
        if (missing.length) {
          pvOut.appendChild(el('div', { class: 'mq-warn', text: 'لسه ناقص: ' + missing.map(function (t) { return t.label; }).join('، ') }));
        }
        pvOut.appendChild(el('div', { class: 'mq-ok', text: 'هيدخل ' + n.ok.length + ' صف' + (n.bad.length ? ' — وهيتشال ' + n.bad.length + ' صف' : '') + ' من أصل ' + table.rows.length }));
        if (n.bad.length) {
          var ul = el('ul', { class: 'mq-list' });
          Object.keys(n.reasons).forEach(function (r) {
            ul.appendChild(el('li', { text: n.reasons[r] + ' صف: ' + r }));
          });
          pvOut.appendChild(ul);
        }
        if (n.ok.length) {
          var scroll = el('div', { class: 'mq-scroll' });
          var t = el('table', { class: 'mq-t' });
          var tr = el('tr');
          targets.forEach(function (tg) { tr.appendChild(el('th', { text: tg.label })); });
          t.appendChild(tr);
          n.ok.slice(0, 8).forEach(function (r) {
            var row = el('tr');
            targets.forEach(function (tg) { row.appendChild(el('td', { text: String(r[tg.key] === undefined ? '' : r[tg.key]) })); });
            t.appendChild(row);
          });
          scroll.appendChild(t);
          pvOut.appendChild(scroll);
          if (n.ok.length > 8) pvOut.appendChild(el('p', { text: 'وباقي ' + (n.ok.length - 8) + ' صف مش ظاهرين هنا.' }));
        }
        var btns = el('div', { class: 'mq-btns' });
        var go = el('button', { class: 'mq-b p', text: 'احفظ ' + n.ok.length + ' صف' });
        if (!n.ok.length || missing.length) go.setAttribute('disabled', 'disabled');
        go.addEventListener('click', async function () {
          go.setAttribute('disabled', 'disabled');
          go.textContent = 'بيحفظ…';
          try {
            saveMapping(app, table.headers, state.mapping, state.preset ? state.preset.id : '');
            var res = await config.onSave(n.ok, { preset: state.preset, mapping: state.mapping, fileName: state.fileName, bad: n.bad });
            body.innerHTML = '';
            head('خلص ✓');
            body.appendChild(el('div', { class: 'mq-ok', text: (res && res.message) || ('اتحفظ ' + n.ok.length + ' صف') }));
            if (n.bad.length) body.appendChild(el('div', { class: 'mq-warn', text: 'اتشال ' + n.bad.length + ' صف. أول سبب: ' + (Object.keys(n.reasons)[0] || '') }));
            var done = el('button', { class: 'mq-b p', text: 'تمام' });
            done.addEventListener('click', close);
            body.appendChild(done);
            if (config.onDone) config.onDone(res);
          } catch (e) {
            body.appendChild(el('div', { class: 'mq-err', text: 'الحفظ وقف: ' + (e.message || '') }));
          }
        });
        var back = el('button', { class: 'mq-b', text: 'ملف تاني' });
        back.addEventListener('click', function () { state.preset = null; renderStart(); });
        btns.appendChild(go);
        btns.appendChild(back);
        pvOut.appendChild(btns);
      }

      preview();
    }

    global.document.body.appendChild(veil);
    renderStart();
    return { close: close };
  }

  var api = {
    open: open,
    parseFile: parseFile,
    parseCSV: parseCSV,
    rowsToTable: rowsToTable,
    parseDate: parseDate,
    parseNum: parseNum,
    normalize: normalize,
    buildMapping: buildMapping,
    saveMapping: saveMapping,
    loadMapping: loadMapping,
    scorePreset: scorePreset,
    _test: { unzip: unzip, inflateRaw: inflateRaw, readXlsx: readXlsx },
    presets: null
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.MawqiiImport = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
