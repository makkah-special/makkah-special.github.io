/* ============================================================
   قراءة الجدول العام للمدرسة (PDF «جدول المعلمين» من برنامج الجدول الذكي)
   ← جدول كل فصل: { "2/6": { 0: { 1: "لغتي", ... }, ... } }
   ملف PDF هذا البرنامج يحمل جدول تحويل حروف (ToUnicode) معطوباً، فنقرأ الحروف
   من جدول الخط نفسه (cmap) بعد حذف الجدول المعطوب.
   خلية الجدول: رمز الفصل مثل «6م2» (الفصل ٦ من الصف الثاني) وتحته المادة.
   ============================================================ */
(function () {
  'use strict';
  var BASE = 'assets/js/vendor/';
  var SUBJ = { 'ريض': 'رياضيات', 'رياضيات': 'رياضيات', 'لغتي': 'لغتي', 'علوم': 'العلوم', 'E': 'الإنجليزي', 'انجليزي': 'الإنجليزي', 'إنجليزي': 'الإنجليزي', 'إسلامية': 'الدراسات الإسلامية', 'اسلامية': 'الدراسات الإسلامية', 'قرآن': 'القرآن الكريم', 'اجتماعية': 'الاجتماعيات', 'اجتماعيات': 'الاجتماعيات', 'رقمية': 'المهارات الرقمية', 'حياتية': 'المهارات الحياتية', 'فنية': 'التربية الفنية', 'بدنية': 'التربية البدنية', 'تفكير': 'التفكير الناقد', 'نشاط': 'نشاط' };
  function load(src) { return new Promise(function (res, rej) { if (document.querySelector('script[data-v="' + src + '"]')) return res(); var s = document.createElement('script'); s.src = BASE + src; s.dataset.v = src; s.onload = res; s.onerror = function () { rej(new Error('تعذّر تحميل ' + src)); }; document.head.appendChild(s); }); }

  // جدول الخط: رقم الحرف (GID) ← الحرف
  function cmapRev(buf) {
    var dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), n = dv.getUint16(4), off0 = 0, rev = {};
    for (var i = 0; i < n; i++) { var tag = String.fromCharCode(buf[12 + 16 * i], buf[13 + 16 * i], buf[14 + 16 * i], buf[15 + 16 * i]); if (tag === 'cmap') off0 = dv.getUint32(12 + 16 * i + 8); }
    if (!off0) return rev;
    var nt = dv.getUint16(off0 + 2);
    for (var t = 0; t < nt; t++) {
      var off = off0 + dv.getUint32(off0 + 8 + 8 * t), fmt = dv.getUint16(off);
      if (fmt === 4) {
        var sc = dv.getUint16(off + 6) / 2, ends = off + 14, starts = ends + sc * 2 + 2, deltas = starts + sc * 2, ros = deltas + sc * 2;
        for (var s = 0; s < sc; s++) {
          var e = dv.getUint16(ends + s * 2), st = dv.getUint16(starts + s * 2), d = dv.getInt16(deltas + s * 2), ro = dv.getUint16(ros + s * 2);
          for (var c = st; c <= e && c !== 0xFFFF; c++) { var g; if (!ro) g = (c + d) & 0xFFFF; else { g = dv.getUint16(ros + s * 2 + ro + (c - st) * 2); if (g) g = (g + d) & 0xFFFF; } if (g && rev[g] == null) rev[g] = c; }
        }
      } else if (fmt === 12) {
        var ng = dv.getUint32(off + 12);
        for (var k = 0; k < ng; k++) { var a = dv.getUint32(off + 16 + 12 * k), b = dv.getUint32(off + 20 + 12 * k), g0 = dv.getUint32(off + 24 + 12 * k); for (var cc = a; cc <= b; cc++) if (rev[g0 + cc - a] == null) rev[g0 + cc - a] = cc; }
      }
    }
    return rev;
  }

  async function prepare(bytes) {
    await load('pdf-lib.min.js');
    var L = window.PDFLib, doc = await L.PDFDocument.load(bytes, { ignoreEncryption: true }), maps = {}, broken = 0;
    doc.context.enumerateIndirectObjects().forEach(function (pair) {
      var obj = pair[1]; if (!(obj instanceof L.PDFDict)) return;
      if (obj.get(L.PDFName.of('ToUnicode'))) { obj.delete(L.PDFName.of('ToUnicode')); broken++; }
      var ff = obj.get(L.PDFName.of('FontFile2'));
      if (ff) { try { var nm = String(obj.get(L.PDFName.of('FontName'))).replace(/^\//, ''); maps[nm] = cmapRev(L.decodePDFRawStream(doc.context.lookup(ff)).decode()); } catch (e) {} }
    });
    return { bytes: await doc.save(), maps: maps };
  }

  async function items(bytes, maps) {
    await load('pdf.min.js');
    var pdfjs = window.pdfjsLib; pdfjs.GlobalWorkerOptions.workerSrc = BASE + 'pdf.worker.min.js';
    var pdf = await pdfjs.getDocument({ data: bytes, fontExtraProperties: true }).promise, pages = [];
    for (var n = 1; n <= pdf.numPages; n++) {
      var pg = await pdf.getPage(n); await pg.getOperatorList(); var tc = await pg.getTextContent(), fn = {};
      Object.keys(tc.styles).forEach(function (k) { try { fn[k] = pg.commonObjs.get(k).name; } catch (e) { fn[k] = ''; } });
      var L = [];
      tc.items.forEach(function (it) {
        var m = maps[fn[it.fontName]], s = it.str;
        if (m) s = Array.from(it.str).map(function (ch) { var u = m[ch.codePointAt(0)]; return u != null ? String.fromCodePoint(u) : ''; }).join('');
        s = s.trim(); if (!s) return; // تُعكس الحروف العربية قبل فك الأشكال المركّبة (لا)
        L.push({ s: s, x: it.transform[4], y: it.transform[5], w: it.width || 0, ob: /Oblique/i.test(fn[it.fontName] || '') });
      });
      pages.push(L);
    }
    return pages;
  }
  function rtl(s) { var ar = /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(s); return (ar ? Array.from(s).reverse().join('') : s).normalize('NFKC').replace(/\s+/g, ''); }

  // تحليل صفحة: صف أرقام الحصص في الأعلى، ثم رموز الفصول والمواد تحتها
  function parsePage(L, out) {
    var dig = L.filter(function (i) { return /^[1-8]$/.test(i.s) && !i.ob; }), rows = {};
    dig.forEach(function (i) { var k = Math.round(i.y); (rows[k] = rows[k] || []).push(i); });
    var hy = null, best = 0; Object.keys(rows).forEach(function (k) { if (rows[k].length > best || (rows[k].length === best && +k > hy)) { best = rows[k].length; hy = +k; } });
    if (best < 20) return 0;
    var hdr = rows[hy].slice().sort(function (a, b) { return b.x - a.x; }), cols = [], d = -1;
    hdr.forEach(function (i) { if (i.s === '1') d++; cols.push({ d: d, p: +i.s, x: i.x + i.w / 2 }); });
    if (d > 6) return 0;
    var colW = Math.abs(cols[0].x - cols[1].x) || 30, n = 0;
    var body = L.filter(function (i) { return i.y < hy - 4; });
    function colOf(i) { var cx = i.x + i.w / 2, bc = null, bd = 1e9; cols.forEach(function (c) { var dd = Math.abs(c.x - cx); if (dd < bd) { bd = dd; bc = c; } }); return bd < colW * 0.6 ? bc : null; }
    var codes = [];
    body.forEach(function (i) { var m = /^(\d)\s*م\s*(\d)$/.exec(i.s.normalize('NFKC').replace(/\s+/g, '')); if (m) { var c = colOf(i); if (c) codes.push({ c: c, y: i.y, cls: m[2] + '/' + m[1] }); } });
    var words = body.filter(function (i) { var t = i.s.normalize('NFKC'); return !/\d/.test(t) && !/منتظر|رظتنم/.test(t); });
    codes.forEach(function (k) {
      var below = words.filter(function (w) { var c = colOf(w); return c === k.c && w.y < k.y - 1 && w.y > k.y - 26; }).sort(function (a, b) { return b.y - a.y; });
      var nxt = codes.filter(function (o) { return o.c === k.c && o.y < k.y; }).sort(function (a, b) { return b.y - a.y; })[0];
      if (nxt) below = below.filter(function (w) { return w.y > nxt.y + 1; });
      var raw = below.map(function (w) { return rtl(w.s); }).join('');
      var sj = SUBJ[raw] || SUBJ[raw.replace(/ة$/, '')] || raw;
      if (!sj) return;
      var C = out[k.cls] = out[k.cls] || {}; C[k.c.d] = C[k.c.d] || {};
      if (!C[k.c.d][k.c.p]) { C[k.c.d][k.c.p] = sj; n++; }
    });
    return n;
  }

  async function readSchoolPdf(file) {
    var buf = new Uint8Array(await file.arrayBuffer());
    var P = await prepare(buf), pages = await items(P.bytes, P.maps), out = {}, n = 0;
    pages.forEach(function (L) { n += parsePage(L, out); });
    // فحص سلامة: كل فصل بدون تكرار في نفس الحصة
    var stats = Object.keys(out).sort().map(function (k) { var c = 0; Object.keys(out[k]).forEach(function (d) { c += Object.keys(out[k][d]).length; }); return { cls: k, n: c }; });
    return { classes: out, cells: n, stats: stats };
  }
  window.TTImport = { readSchoolPdf: readSchoolPdf, _parsePage: parsePage };
})();
