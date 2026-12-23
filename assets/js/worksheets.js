/* أوراق العمل للخطة التربوية الفردية — برنامج يسير
   تُولَّد ورقة عمل لكل خطة تعليمية (ورقية للطباعة + إلكترونية للحل على الجوال)
   window.WS = { forLesson, printSheets, runApp, editorHTML, parseEdit, PIC } */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function ri(R, a, b) { return a + Math.floor(R() * (b - a + 1)); }
  function shuffle(R, arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(R, arr, n) { return shuffle(R, arr).slice(0, n); }
  function mcq(R, q, right, wrongs, pic) {
    right = String(right); var seen = {}; seen[right] = 1; var w = [];
    (wrongs || []).forEach(function (x) { x = String(x); if (!seen[x]) { seen[x] = 1; w.push(x); } });
    if (/^\d+$/.test(right)) { var r = +right, d = [r + 1, r + 2, r + 10, r - 1].filter(function (v) { return v >= 0; }); while (w.length < 2 && d.length) { var v = String(d.shift()); if (!seen[v]) { seen[v] = 1; w.push(v); } } }
    var o = shuffle(R, [right].concat(w)); return { q: q, opts: o.map(String), a: o.indexOf(right), pic: pic || '' }; }
  function nAr(n) { return String(n); }

  // ---------- رسومات ----------
  var ICON = {
    big: '<circle cx="30" cy="32" r="24" fill="#8B5CF6"/><circle cx="22" cy="28" r="3" fill="#fff"/><circle cx="38" cy="28" r="3" fill="#fff"/><path d="M20 40q10 8 20 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
    small: '<circle cx="30" cy="40" r="10" fill="#8B5CF6"/><circle cx="27" cy="38" r="1.6" fill="#fff"/><circle cx="33" cy="38" r="1.6" fill="#fff"/>',
    hot: '<circle cx="30" cy="30" r="13" fill="#F59E0B"/><g stroke="#F59E0B" stroke-width="4" stroke-linecap="round"><path d="M30 5v8M30 47v8M5 30h8M47 30h8M12 12l6 6M42 42l6 6M48 12l-6 6M18 42l-6 6"/></g>',
    cold: '<g stroke="#38BDF8" stroke-width="4" stroke-linecap="round"><path d="M30 6v48M9 18l42 24M51 18L9 42"/><path d="M24 10l6 6 6-6M24 50l6-6 6 6"/></g>',
    day: '<rect width="60" height="60" rx="12" fill="#BAE6FD"/><circle cx="30" cy="30" r="12" fill="#FBBF24"/>',
    night: '<rect width="60" height="60" rx="12" fill="#1E1B4B"/><path d="M36 14a16 16 0 1 0 10 26a13 13 0 1 1-10-26z" fill="#FDE68A"/><circle cx="16" cy="16" r="2" fill="#fff"/>',
    open: '<rect x="12" y="6" width="34" height="50" rx="3" fill="#FDE68A" stroke="#92400E" stroke-width="3"/><path d="M12 6l18 6v48l-18-4z" fill="#B45309"/>',
    closed: '<rect x="12" y="6" width="34" height="50" rx="3" fill="#B45309" stroke="#92400E" stroke-width="3"/><circle cx="40" cy="32" r="3" fill="#FDE68A"/>',
    full: '<path d="M16 10h28l-4 44H20z" fill="#E0F2FE" stroke="#0369A1" stroke-width="3"/><path d="M17.5 16h25l-3.5 37H21z" fill="#38BDF8"/>',
    empty: '<path d="M16 10h28l-4 44H20z" fill="#F8FAFC" stroke="#0369A1" stroke-width="3"/>',
    happy: '<circle cx="30" cy="30" r="26" fill="#FDE047"/><circle cx="21" cy="25" r="3"/><circle cx="39" cy="25" r="3"/><path d="M18 36q12 12 24 0" stroke="#000" stroke-width="3" fill="none" stroke-linecap="round"/>',
    sad: '<circle cx="30" cy="30" r="26" fill="#FDE047"/><circle cx="21" cy="25" r="3"/><circle cx="39" cy="25" r="3"/><path d="M18 44q12-12 24 0" stroke="#000" stroke-width="3" fill="none" stroke-linecap="round"/>',
    tall: '<rect x="24" y="4" width="12" height="52" rx="4" fill="#10B981"/>',
    short: '<rect x="24" y="38" width="12" height="18" rx="4" fill="#10B981"/>',
    fast: '<path d="M8 38h34l8-10H20z" fill="#EF4444"/><circle cx="18" cy="42" r="5" fill="#333"/><circle cx="40" cy="42" r="5" fill="#333"/><path d="M2 24h14M4 30h10" stroke="#999" stroke-width="3" stroke-linecap="round"/>',
    slow: '<path d="M12 44q0-18 18-18t16 14z" fill="#A3E635" stroke="#4D7C0F" stroke-width="2"/><circle cx="48" cy="38" r="5" fill="#A3E635" stroke="#4D7C0F" stroke-width="2"/><path d="M10 46h40" stroke="#4D7C0F" stroke-width="3"/>',
    clean: '<rect x="10" y="14" width="40" height="34" rx="6" fill="#E0F2FE" stroke="#0284C7" stroke-width="3"/><path d="M20 10l2 6M40 10l-2 6M30 6v8" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>',
    dirty: '<rect x="10" y="14" width="40" height="34" rx="6" fill="#E7E5E4" stroke="#78716C" stroke-width="3"/><circle cx="22" cy="28" r="4" fill="#78716C"/><circle cx="36" cy="36" r="5" fill="#57534E"/><circle cx="38" cy="22" r="3" fill="#78716C"/>',
    up: '<rect x="8" y="44" width="44" height="8" fill="#92400E"/><circle cx="30" cy="20" r="10" fill="#F59E0B"/>',
    down: '<rect x="8" y="14" width="44" height="8" fill="#92400E"/><circle cx="30" cy="40" r="10" fill="#F59E0B"/>',
    book: '<rect x="8" y="10" width="44" height="40" rx="3" fill="#6366F1"/><rect x="12" y="14" width="18" height="32" fill="#E0E7FF"/><rect x="30" y="14" width="18" height="32" fill="#EEF2FF"/>',
    pen: '<path d="M14 46l30-30 6 6-30 30H14z" fill="#F59E0B" stroke="#92400E" stroke-width="2"/><path d="M14 46l4 2-4 4z" fill="#333"/>',
    house: '<path d="M8 30L30 10l22 20" fill="#F87171"/><rect x="14" y="28" width="32" height="24" fill="#FDE68A"/><rect x="26" y="38" width="8" height="14" fill="#92400E"/>',
    tree: '<rect x="26" y="34" width="8" height="20" fill="#92400E"/><circle cx="30" cy="24" r="18" fill="#22C55E"/>',
    car: '<path d="M6 40h48v-8l-8-2-6-10H20l-6 10-8 2z" fill="#3B82F6"/><circle cx="18" cy="42" r="6" fill="#333"/><circle cx="42" cy="42" r="6" fill="#333"/>',
    apple: '<circle cx="30" cy="34" r="18" fill="#EF4444"/><path d="M30 16q2-8 8-10" stroke="#166534" stroke-width="3" fill="none"/>',
    sun: '<circle cx="30" cy="30" r="13" fill="#FBBF24"/><g stroke="#FBBF24" stroke-width="4" stroke-linecap="round"><path d="M30 5v8M30 47v8M5 30h8M47 30h8"/></g>',
    moon: '<path d="M38 8a22 22 0 1 0 14 36a18 18 0 1 1-14-36z" fill="#FDE68A"/>',
    fish: '<path d="M10 30q16-18 34 0q-18 18-34 0z" fill="#38BDF8"/><path d="M44 30l12-10v20z" fill="#0EA5E9"/><circle cx="20" cy="28" r="2.5"/>',
    door: '<rect x="14" y="6" width="32" height="50" rx="3" fill="#B45309"/><circle cx="40" cy="32" r="3" fill="#FDE68A"/>',
    ball: '<circle cx="30" cy="30" r="22" fill="#fff" stroke="#333" stroke-width="3"/><path d="M30 8v44M8 30h44" stroke="#EF4444" stroke-width="3"/>',
    rose: '<rect x="28" y="30" width="4" height="26" fill="#16A34A"/><circle cx="30" cy="22" r="12" fill="#EC4899"/><circle cx="30" cy="22" r="5" fill="#BE185D"/>',
    cat: '<circle cx="30" cy="34" r="18" fill="#F59E0B"/><path d="M14 22l4-14 8 10M46 22l-4-14-8 10" fill="#F59E0B"/><circle cx="23" cy="32" r="2.5"/><circle cx="37" cy="32" r="2.5"/>',
    boy: '<circle cx="30" cy="18" r="11" fill="#FCD34D"/><rect x="18" y="30" width="24" height="24" rx="8" fill="#3B82F6"/>',
    bird: '<ellipse cx="28" cy="34" rx="16" ry="12" fill="#60A5FA"/><circle cx="40" cy="24" r="8" fill="#60A5FA"/><path d="M47 24l8 2-8 3z" fill="#F59E0B"/><circle cx="41" cy="22" r="1.8"/>',
    mosque: '<rect x="12" y="30" width="36" height="24" fill="#E5E7EB"/><path d="M18 30q12-22 24 0z" fill="#10B981"/><rect x="48" y="14" width="6" height="40" fill="#D1D5DB"/>',
    school: '<rect x="8" y="22" width="44" height="32" fill="#FDE68A"/><path d="M4 24L30 8l26 16z" fill="#F87171"/><rect x="26" y="38" width="8" height="16" fill="#92400E"/><rect x="14" y="30" width="8" height="6" fill="#93C5FD"/><rect x="38" y="30" width="8" height="6" fill="#93C5FD"/>',
    star: '<path d="M30 6l7 15 16 2-12 11 3 16-14-8-14 8 3-16L7 23l16-2z" fill="#FBBF24"/>'
  };
  function icon(n, sz) { return ICON[n] ? '<svg viewBox="0 0 60 60" width="' + (sz || 46) + '" height="' + (sz || 46) + '">' + ICON[n] + '</svg>' : ''; }
  function clockSVG(h, m, sz) {
    var s = '<svg viewBox="0 0 100 100" width="' + (sz || 96) + '" height="' + (sz || 96) + '"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#3F2E63" stroke-width="4"/>';
    for (var i = 1; i <= 12; i++) { var a = i * Math.PI / 6; s += '<text x="' + (50 + 36 * Math.sin(a)).toFixed(1) + '" y="' + (54 - 36 * Math.cos(a)).toFixed(1) + '" font-size="11" font-weight="700" text-anchor="middle" font-family="Arial">' + i + '</text>'; }
    if (h != null) {
      var ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
      s += '<line x1="50" y1="50" x2="' + (50 + 22 * Math.sin(ha)).toFixed(1) + '" y2="' + (50 - 22 * Math.cos(ha)).toFixed(1) + '" stroke="#3F2E63" stroke-width="5" stroke-linecap="round"/>';
      s += '<line x1="50" y1="50" x2="' + (50 + 33 * Math.sin(ma)).toFixed(1) + '" y2="' + (50 - 33 * Math.cos(ma)).toFixed(1) + '" stroke="#EF4444" stroke-width="3" stroke-linecap="round"/>';
    }
    return s + '<circle cx="50" cy="50" r="3.5" fill="#3F2E63"/></svg>';
  }
  function fracSVG(n, d, sz) {
    var s = '<svg viewBox="0 0 100 100" width="' + (sz || 80) + '" height="' + (sz || 80) + '">';
    if (d === 1) return s + '<circle cx="50" cy="50" r="44" fill="#A78BFA" stroke="#3F2E63" stroke-width="3"/></svg>';
    for (var i = 0; i < d; i++) {
      var a0 = i / d * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / d * 2 * Math.PI - Math.PI / 2;
      var x0 = 50 + 44 * Math.cos(a0), y0 = 50 + 44 * Math.sin(a0), x1 = 50 + 44 * Math.cos(a1), y1 = 50 + 44 * Math.sin(a1);
      s += '<path d="M50 50L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'A44 44 0 ' + (1 / d > .5 ? 1 : 0) + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'z" fill="' + (i < n ? '#A78BFA' : '#fff') + '" stroke="#3F2E63" stroke-width="2.5"/>';
    }
    return s + '</svg>';
  }
  function barSVG(n, d, sz) {
    var w = 160, s = '<svg viewBox="0 0 ' + (w + 4) + ' 34" width="' + (sz || 160) + '" height="34">';
    for (var i = 0; i < d; i++) s += '<rect x="' + (2 + i * w / d).toFixed(1) + '" y="2" width="' + (w / d).toFixed(1) + '" height="30" fill="' + (i < n ? '#F59E0B' : '#fff') + '" stroke="#92400E" stroke-width="2"/>';
    return s + '</svg>';
  }
  function setSVG(n, d) { var s = '<svg viewBox="0 0 ' + (d * 26 + 4) + ' 30" width="' + (d * 26 + 4) + '" height="30">'; for (var i = 0; i < d; i++) s += '<circle cx="' + (15 + i * 26) + '" cy="15" r="11" fill="' + (i < n ? '#EF4444' : '#fff') + '" stroke="#7F1D1D" stroke-width="2"/>'; return s + '</svg>'; }
  function tensSVG(t, o, hund) {
    hund = hund || 0; var W = hund * 56 + t * 16 + o * 16 + 30, s = '<svg viewBox="0 0 ' + W + ' 110" height="84" style="max-width:100%">', x = 0;
    for (var h = 0; h < hund; h++) { s += '<rect x="' + x + '" y="5" width="50" height="50" fill="#C4B5FD" stroke="#5B21B6"/>'; for (var g = 1; g < 10; g++) s += '<path d="M' + (x + g * 5) + ' 5v50M' + x + ' ' + (5 + g * 5) + 'h50" stroke="#7C3AED" stroke-width=".5"/>'; x += 56; }
    for (var i = 0; i < t; i++) { for (var j = 0; j < 10; j++) s += '<rect x="' + x + '" y="' + (j * 10 + 5) + '" width="12" height="9" rx="1.5" fill="#60A5FA" stroke="#1D4ED8"/>'; x += 16; }
    x += 10; for (var k = 0; k < o; k++) { s += '<rect x="' + x + '" y="86" width="12" height="12" rx="2" fill="#FCA5A5" stroke="#B91C1C"/>'; x += 16; }
    return s + '</svg>';
  }
  var SHAPES = {
    'مربع': '<rect x="15" y="15" width="70" height="70" fill="#93C5FD" stroke="#1D4ED8" stroke-width="3"/>',
    'مستطيل': '<rect x="5" y="28" width="90" height="46" fill="#86EFAC" stroke="#15803D" stroke-width="3"/>',
    'مثلث': '<path d="M50 10L92 88H8z" fill="#FCD34D" stroke="#B45309" stroke-width="3"/>',
    'دائرة': '<circle cx="50" cy="50" r="40" fill="#F9A8D4" stroke="#BE185D" stroke-width="3"/>',
    'متوازي أضلاع': '<path d="M25 22h68l-18 56H7z" fill="#C4B5FD" stroke="#6D28D9" stroke-width="3"/>'
  };
  function shapeSVG(n, sz) { return SHAPES[n] ? '<svg viewBox="0 0 100 100" width="' + (sz || 80) + '" height="' + (sz || 80) + '">' + SHAPES[n] + '</svg>' : ''; }
  var MONEY = { 1: ['#A7F3D0', '#065F46'], 5: ['#C4B5FD', '#4C1D95'], 10: ['#FDE68A', '#78350F'], 50: ['#93C5FD', '#1E3A8A'], 100: ['#FCA5A5', '#7F1D1D'], 500: ['#BAE6FD', '#0C4A6E'] };
  function moneySVG(list) {
    var s = '<span style="display:inline-flex;flex-wrap:wrap;gap:4px;direction:ltr">';
    list.forEach(function (v) { var c = MONEY[v] || ['#eee', '#333']; s += '<svg viewBox="0 0 70 36" width="70" height="36"><rect x="1" y="1" width="68" height="34" rx="5" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="2"/><text x="35" y="24" text-anchor="middle" font-size="15" font-weight="800" font-family="Arial" fill="' + c[1] + '">' + v + ' ر</text></svg>'; });
    return s + '</span>';
  }
  function barsChart(data) {
    var max = Math.max.apply(null, data.map(function (d) { return d[1]; })), W = data.length * 56 + 30, s = '<svg viewBox="0 0 ' + W + ' 150" width="' + Math.min(W, 320) + '" style="max-width:100%">';
    for (var g = 0; g <= max; g++) s += '<line x1="24" x2="' + W + '" y1="' + (120 - g * 100 / max) + '" y2="' + (120 - g * 100 / max) + '" stroke="#eee"/><text x="18" y="' + (124 - g * 100 / max) + '" font-size="9" text-anchor="end" font-family="Arial">' + g + '</text>';
    data.forEach(function (d, i) { var h = d[1] * 100 / max; s += '<rect x="' + (34 + i * 56) + '" y="' + (120 - h) + '" width="34" height="' + h + '" fill="' + ['#8B5CF6', '#F59E0B', '#10B981', '#EF4444', '#3B82F6'][i % 5] + '"/><text x="' + (51 + i * 56) + '" y="138" font-size="11" text-anchor="middle" font-family="Cairo,Arial" font-weight="700">' + d[0] + '</text>'; });
    return s + '</svg>';
  }
  // مواصفة الصورة المكتوبة بين قوسين [ ] — قابلة للتعديل نصياً
  function PIC(spec, sz) {
    spec = String(spec || '').trim(); if (!spec) return '';
    var m;
    if ((m = spec.match(/^ساعة\s*(\d+):(\d+)$/))) return clockSVG(+m[1], +m[2], sz);
    if (spec === 'ساعة') return clockSVG(null, 0, sz);
    if ((m = spec.match(/^كسر\s*(\d+)\/(\d+)$/))) return fracSVG(+m[1], +m[2], sz);
    if ((m = spec.match(/^شريط\s*(\d+)\/(\d+)$/))) return barSVG(+m[1], +m[2]);
    if ((m = spec.match(/^مجموعة\s*(\d+)\/(\d+)$/))) return setSVG(+m[1], +m[2]);
    if ((m = spec.match(/^عشرات\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d+))?$/))) return m[3] != null ? tensSVG(+m[2], +m[3], +m[1]) : tensSVG(+m[1], +m[2]);
    if ((m = spec.match(/^نقود\s*([\d+\s]+)$/))) return moneySVG(m[1].split('+').map(function (x) { return +x.trim(); }).filter(Boolean));
    if ((m = spec.match(/^شكل\s*(.+)$/))) return shapeSVG(m[1].trim(), sz);
    if ((m = spec.match(/^أعمدة\s*(.+)$/))) return barsChart(m[1].split('،').map(function (p) { var q = p.split('='); return [q[0].trim(), +q[1]]; }));
    if (ICON[spec]) return icon(spec, sz);
    return '';
  }

  // ---------- بنوك المحتوى (لغتي) ----------
  var ANT = [['كبير', 'big', 'صغير', 'small'], ['حار', 'hot', 'بارد', 'cold'], ['نهار', 'day', 'ليل', 'night'], ['مفتوح', 'open', 'مغلق', 'closed'], ['ممتلئ', 'full', 'فارغ', 'empty'], ['سعيد', 'happy', 'حزين', 'sad'], ['طويل', 'tall', 'قصير', 'short'], ['سريع', 'fast', 'بطيء', 'slow'], ['نظيف', 'clean', 'متسخ', 'dirty'], ['فوق', 'up', 'تحت', 'down'], ['قريب', '', 'بعيد', ''], ['جديد', '', 'قديم', ''], ['قوي', '', 'ضعيف', ''], ['داخل', '', 'خارج', '']];
  var SYN = [['بيت', 'house', 'منزل', 'house'], ['سعيد', 'happy', 'مسرور', 'happy'], ['جلس', '', 'قعد', ''], ['رجع', '', 'عاد', ''], ['شجاع', '', 'جريء', ''], ['صديق', '', 'رفيق', ''], ['طريق', '', 'درب', ''], ['عام', '', 'سنة', ''], ['هدية', '', 'عطية', ''], ['كريم', '', 'جواد', ''], ['نظر', '', 'شاهد', ''], ['ذكي', '', 'فطن', '']];
  var WORDS = [['مدرسة', 'مدرسه', 'مدرصة', 'school'], ['قلم', 'قلن', 'كلم', 'pen'], ['شجرة', 'شجره', 'شجرت', 'tree'], ['سيارة', 'سياره', 'صيارة', 'car'], ['تفاحة', 'تفاحه', 'تفاحت', 'apple'], ['بيت', 'بيط', 'بيد', 'house'], ['شمس', 'شمص', 'سمس', 'sun'], ['قمر', 'كمر', 'قمل', 'moon'], ['سمكة', 'سمكه', 'صمكة', 'fish'], ['باب', 'بات', 'ياب', 'door'], ['كرة', 'كره', 'قرة', 'ball'], ['وردة', 'ورده', 'وردت', 'rose'], ['كتاب', 'كتب', 'كتاپ', 'book'], ['مسجد', 'مسجت', 'مصجد', 'mosque'], ['قطة', 'قطه', 'كطة', 'cat'], ['عصفور', 'عصفوور', 'أصفور', 'bird']];
  var DICT = ['الشَّمْسُ تُشْرِقُ فِي الصَّبَاحِ.', 'أَكَلَ الوَلَدُ التُّفَّاحَةَ.', 'رَكِبَ أَبِي السَّيَّارَةَ.', 'فِي الحَدِيقَةِ وَرْدَةٌ جَمِيلَةٌ.', 'ذَهَبْتُ إِلَى المَسْجِدِ مَعَ أَخِي.', 'القِطَّةُ تَشْرَبُ الحَلِيبَ.', 'أَقْرَأُ الكِتَابَ كُلَّ يَوْمٍ.', 'السَّمَكَةُ تَسْبَحُ فِي المَاءِ.'];
  var COPY = [['اَلْعِلْمُ نُورٌ وَالْجَهْلُ ظَلَامٌ.', 'أُحِبُّ وَطَنِي الْمَمْلَكَةَ الْعَرَبِيَّةَ السُّعُودِيَّةَ.', 'أَحْتَرِمُ مُعَلِّمِي وَأُطِيعُ وَالِدَيَّ.'], ['اَلنَّظَافَةُ مِنَ الْإِيمَانِ.', 'أَغْسِلُ يَدَيَّ قَبْلَ الطَّعَامِ وَبَعْدَهُ.', 'أَشْرَبُ الْمَاءَ وَأَنَامُ مُبَكِّرًا.']];
  var ORDERW = {
    3: [['أحمد يقرأ الكتاب', 'يقرأ أحمد الكتاب'], ['القطة تشرب الحليب', 'تشرب القطة الحليب'], ['الطالب يكتب الدرس', 'يكتب الطالب الدرس'], ['الولد يحب أمه', 'يحب الولد أمه']],
    4: [['ذهب الولد إلى المدرسة', 'الولد ذهب إلى المدرسة'], ['تلعب البنت في الحديقة', 'البنت تلعب في الحديقة'], ['أكل خالد تفاحة حمراء', 'خالد أكل تفاحة حمراء'], ['يسبح السمك في البحر', 'السمك يسبح في البحر']],
    5: [['ذهب أبي إلى السوق صباحا', 'أبي ذهب إلى السوق صباحا', 'ذهب أبي صباحا إلى السوق'], ['يشرب الطفل الحليب كل يوم', 'الطفل يشرب الحليب كل يوم'], ['غسل سعد يديه قبل الطعام', 'سعد غسل يديه قبل الطعام'], ['صلى محمد الفجر في المسجد', 'محمد صلى الفجر في المسجد']]
  };
  var STORY = ['استيقظ سعد من النوم مبكرًا.', 'توضأ سعد وصلى الفجر.', 'تناول الفطور مع أسرته.', 'لبس ملابس المدرسة.', 'ذهب إلى المدرسة سعيدًا.'];
  var PASS = {
    p25a: { t: 'ذَهَبَ أَحْمَدُ إِلَى المَدْرَسَةِ صَبَاحًا. سَلَّمَ عَلَى مُعَلِّمِهِ وَجَلَسَ فِي الصَّفِّ. قَرَأَ أَحْمَدُ الدَّرْسَ وَكَتَبَ الوَاجِبَ. فَرِحَ المُعَلِّمُ بِأَحْمَدَ وَشَكَرَهُ، ثُمَّ عَادَ أَحْمَدُ إِلَى البَيْتِ سَعِيدًا.',
      q: [['أين ذهب أحمد صباحًا؟', 'إلى المدرسة', ['إلى السوق', 'إلى الحديقة']], ['ماذا كتب أحمد؟', 'الواجب', ['رسالة', 'قصة']], ['كيف عاد أحمد إلى البيت؟', 'سعيدًا', ['حزينًا', 'غاضبًا']], ['على من سلّم أحمد؟', 'على معلمه', ['على صديقه', 'على أخيه']], ['من فرح بأحمد؟', 'المعلم', ['الطبيب', 'الجار']]] },
    p25b: { t: 'فِي حَدِيقَةِ بَيْتِنَا شَجَرَةٌ كَبِيرَةٌ. تَجْلِسُ عَلَيْهَا العَصَافِيرُ وَتُغَرِّدُ. أَسْقِي الشَّجَرَةَ كُلَّ يَوْمٍ، فَتُعْطِينَا ثِمَارًا لَذِيذَةً وَظِلًّا جَمِيلًا. أُحِبُّ حَدِيقَتَنَا كَثِيرًا وَأَلْعَبُ فِيهَا مَعَ إِخْوَتِي.',
      q: [['ماذا يوجد في حديقة البيت؟', 'شجرة كبيرة', ['سيارة', 'مسبح']], ['من يجلس على الشجرة؟', 'العصافير', ['القطط', 'الأسماك']], ['متى أسقي الشجرة؟', 'كل يوم', ['كل شهر', 'مرة في السنة']], ['ماذا تعطينا الشجرة؟', 'ثمارًا وظلًّا', ['حليبًا', 'كتبًا']], ['مع من ألعب في الحديقة؟', 'مع إخوتي', ['وحدي', 'مع المعلم']]] },
    p60: { t: 'خَرَجَ سَعْدٌ مَعَ أَبِيهِ إِلَى السُّوقِ يَوْمَ الخَمِيسِ. اشْتَرَى الأَبُ خُضَارًا وَفَوَاكِهَ، وَاخْتَارَ سَعْدٌ تُفَّاحًا أَحْمَرَ. وَفِي الطَّرِيقِ رَأَى سَعْدٌ رَجُلًا كَبِيرًا يَحْمِلُ أَكْيَاسًا ثَقِيلَةً، فَأَسْرَعَ إِلَيْهِ وَسَاعَدَهُ. شَكَرَ الرَّجُلُ سَعْدًا وَدَعَا لَهُ. قَالَ الأَبُ: أَنَا فَخُورٌ بِكَ يَا سَعْدُ، فَمُسَاعَدَةُ النَّاسِ خُلُقٌ جَمِيلٌ. عَادَ سَعْدٌ إِلَى البَيْتِ وَحَكَى لِأُمِّهِ مَا حَدَثَ، فَفَرِحَتْ بِهِ.',
      q: [['متى خرج سعد مع أبيه؟', 'يوم الخميس', ['يوم الجمعة', 'في الليل']], ['ماذا اختار سعد؟', 'تفاحًا أحمر', ['موزًا', 'عنبًا']], ['من ساعد سعد؟', 'رجلًا كبيرًا', ['صديقه', 'معلمه']], ['ماذا قال الأب لسعد؟', 'أنا فخور بك', ['لماذا تأخرت؟', 'هيا نلعب']], ['ما الخلق الجميل في القصة؟', 'مساعدة الناس', ['كثرة اللعب', 'النوم المبكر']]],
      ev: ['خرج سعد مع أبيه إلى السوق.', 'اختار سعد تفاحًا أحمر.', 'ساعد سعد رجلًا كبيرًا.', 'شكر الرجل سعدًا.', 'حكى سعد لأمه ما حدث.'] },
    p100: { t: 'فِي يَوْمِ الجُمُعَةِ ذَهَبَتْ عَائِلَةُ خَالِدٍ فِي رِحْلَةٍ إِلَى شَاطِئِ البَحْرِ فِي مَدِينَةِ جُدَّةَ. حَمَلَ الأَبُ الطَّعَامَ وَالمَاءَ، وَحَمَلَتِ الأُمُّ مِظَلَّةً كَبِيرَةً. وَصَلَتِ العَائِلَةُ قَبْلَ العَصْرِ، فَجَلَسُوا قُرْبَ المَاءِ. بَنَى خَالِدٌ وَأُخْتُهُ سَارَةُ بَيْتًا مِنَ الرَّمْلِ، وَجَمَعَا أَصْدَافًا مُلَوَّنَةً، ثُمَّ لَعِبَ خَالِدٌ بِالكُرَةِ مَعَ أَبِيهِ. وَعِنْدَ الغُرُوبِ نَظَرَتِ العَائِلَةُ إِلَى الشَّمْسِ وَهِيَ تَنْزِلُ خَلْفَ البَحْرِ، فَكَانَ المَنْظَرُ جَمِيلًا جِدًّا. وَقَبْلَ أَنْ يَرْجِعُوا جَمَعَ خَالِدٌ الأَوْرَاقَ وَالعُلَبَ وَوَضَعَهَا فِي سَلَّةِ المُهْمَلَاتِ، لِأَنَّ الشَّاطِئَ مَكَانٌ لِلْجَمِيعِ وَيَجِبُ أَنْ يَبْقَى نَظِيفًا. قَالَتِ الأُمُّ: أَحْسَنْتَ يَا خَالِدُ. عَادَتِ العَائِلَةُ إِلَى البَيْتِ مَسْرُورَةً.',
      q: [['أين ذهبت عائلة خالد؟', 'إلى شاطئ البحر', ['إلى الحديقة', 'إلى السوق']], ['ماذا بنى خالد وسارة؟', 'بيتًا من الرمل', ['سيارة', 'قصرًا من الحجارة']], ['ماذا فعل خالد قبل الرجوع؟', 'جمع الأوراق والعلب', ['نام', 'سبح في البحر']], ['لماذا وضع المهملات في السلة؟', 'ليبقى الشاطئ نظيفًا', ['ليلعب بها', 'لأنه جائع']], ['ما الفكرة الرئيسة للنص؟', 'رحلة إلى البحر والمحافظة على نظافته', ['بيع الأصداف', 'السباحة في المسبح']], ['لماذا قالت الأم: أحسنت؟', 'لأن خالدًا نظّف المكان', ['لأنه نام مبكرًا', 'لأنه أكل كثيرًا']]],
      ev: ['ذهبت العائلة إلى شاطئ البحر.', 'بنى خالد وسارة بيتًا من الرمل.', 'لعب خالد بالكرة مع أبيه.', 'نظرت العائلة إلى الغروب.', 'جمع خالد المهملات في السلة.'] },
    p150: { t: 'النَّحْلَةُ حَشَرَةٌ صَغِيرَةٌ، لَكِنَّهَا نَشِيطَةٌ وَمُفِيدَةٌ جِدًّا. يَعِيشُ النَّحْلُ فِي بُيُوتٍ تُسَمَّى الخَلَايَا، وَفِي كُلِّ خَلِيَّةٍ آلَافٌ مِنَ النَّحْلِ. لِكُلِّ نَحْلَةٍ عَمَلٌ: فَبَعْضُهَا يُنَظِّفُ الخَلِيَّةَ، وَبَعْضُهَا يَحْرُسُ البَابَ، وَبَعْضُهَا يَطِيرُ إِلَى الأَزْهَارِ. تَخْرُجُ النَّحْلَةُ فِي الصَّبَاحِ البَاكِرِ، وَتَنْتَقِلُ مِنْ زَهْرَةٍ إِلَى زَهْرَةٍ، فَتَمْتَصُّ الرَّحِيقَ الحُلْوَ، ثُمَّ تَعُودُ إِلَى الخَلِيَّةِ وَتَصْنَعُ مِنْهُ العَسَلَ. وَالعَسَلُ غِذَاءٌ لَذِيذٌ، وَفِيهِ شِفَاءٌ لِلنَّاسِ كَمَا أَخْبَرَنَا اللهُ تَعَالَى فِي القُرْآنِ الكَرِيمِ. وَعِنْدَمَا تَنْتَقِلُ النَّحْلَةُ بَيْنَ الأَزْهَارِ تَحْمِلُ مَعَهَا حُبُوبَ اللِّقَاحِ، فَتُسَاعِدُ النَّبَاتَاتِ عَلَى أَنْ تُثْمِرَ؛ لِذَلِكَ يَقُولُ العُلَمَاءُ: لَوْلَا النَّحْلُ لَقَلَّتِ الفَوَاكِهُ وَالخُضَارُ. وَالنَّحْلَةُ لَا تُؤْذِي أَحَدًا إِلَّا إِذَا خَافَتْ، فَإِذَا رَأَيْتَهَا فَلَا تَضْرِبْهَا، بَلِ ابْتَعِدْ عَنْهَا بِهُدُوءٍ. إِنَّ النَّحْلَةَ مِثَالٌ رَائِعٌ لِلْعَمَلِ وَالتَّعَاوُنِ وَالنِّظَامِ، وَعَلَيْنَا أَنْ نَتَعَلَّمَ مِنْهَا حُبَّ العَمَلِ.',
      q: [['أين يعيش النحل؟', 'في الخلايا', ['في البحر', 'تحت الأرض']], ['ماذا تمتص النحلة من الأزهار؟', 'الرحيق', ['الماء', 'الحليب']], ['ماذا تصنع النحلة؟', 'العسل', ['الخبز', 'الحرير']], ['ماذا نفعل إذا رأينا نحلة؟', 'نبتعد عنها بهدوء', ['نضربها', 'نصرخ']], ['ما الفكرة الرئيسة للنص؟', 'فوائد النحلة ونشاطها', ['خطر الحشرات', 'زراعة الأزهار']], ['ماذا نتعلم من النحلة؟', 'حب العمل والتعاون', ['الكسل', 'اللعب طوال اليوم']]],
      ev: ['تخرج النحلة في الصباح الباكر.', 'تنتقل من زهرة إلى زهرة.', 'تمتص الرحيق الحلو.', 'تعود إلى الخلية.', 'تصنع العسل.'] }
  };
  var HAMZA = {
    first: [['_سد', 'أ', ['إ', 'ء'], 'أسد'], ['_بريق', 'إ', ['أ', 'ء'], 'إبريق'], ['_رنب', 'أ', ['إ', 'ؤ'], 'أرنب'], ['_صبع', 'إ', ['أ', 'ئ'], 'إصبع'], ['_م', 'أ', ['إ', 'ء'], 'أم'], ['_سلام', 'إ', ['أ', 'ؤ'], 'إسلام']],
    mid: [['س_ل', 'أ', ['ؤ', 'ئ'], 'سأل'], ['ب_ر', 'ئ', ['أ', 'ؤ'], 'بئر'], ['م_من', 'ؤ', ['أ', 'ئ'], 'مؤمن'], ['ر_س', 'أ', ['ئ', 'ؤ'], 'رأس'], ['ف_اد', 'ؤ', ['أ', 'ئ'], 'فؤاد'], ['ذ_ب', 'ئ', ['أ', 'ؤ'], 'ذئب']],
    end: [['سما_', 'ء', ['أ', 'ئ'], 'سماء'], ['شاط_', 'ئ', ['ء', 'أ'], 'شاطئ'], ['لؤل_', 'ؤ', ['ء', 'أ'], 'لؤلؤ'], ['قر_', 'أ', ['ء', 'ئ'], 'قرأ'], ['ما_', 'ء', ['أ', 'ؤ'], 'ماء'], ['هاد_', 'ئ', ['ء', 'أ'], 'هادئ']]
  };
  var POS = [['ولد', 'اسم'], ['يأكل', 'فعل'], ['من', 'حرف'], ['مدرسة', 'اسم'], ['جلس', 'فعل'], ['إلى', 'حرف'], ['كرة', 'اسم'], ['شرب', 'فعل'], ['على', 'حرف'], ['قلم', 'اسم'], ['يكتب', 'فعل'], ['في', 'حرف']];
  var POSS = [['جلس الولد على الكرسي', 'جلس', 'الولد', 'على'], ['ذهب أبي إلى السوق', 'ذهب', 'أبي', 'إلى'], ['تسبح السمكة في الماء', 'تسبح', 'السمكة', 'في'], ['خرج الطالب من الصف', 'خرج', 'الطالب', 'من']];
  var DUAL = [['كتاب', 'كتابان', ['كتابون', 'كتب']], ['قلم', 'قلمان', ['قلمون', 'أقلام']], ['ولد', 'ولدان', ['ولدون', 'أولاد']], ['شجرة', 'شجرتان', ['شجرات', 'أشجار']], ['بنت', 'بنتان', ['بنات', 'بنتون']], ['باب', 'بابان', ['أبواب', 'بابون']]];
  var PLUR = [['معلم', 'معلمون', ['معلمات', 'معلمان']], ['معلمة', 'معلمات', ['معلمون', 'معلمتان']], ['ولد', 'أولاد', ['ولدات', 'ولدان']], ['كتاب', 'كتب', ['كتابون', 'كتابان']], ['طالب', 'طلاب', ['طالبان', 'طالبات']], ['مهندس', 'مهندسون', ['مهندسان', 'مهندسة']]];

  // ---------- الأعداد بالحروف ----------
  var U = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
  var T = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  var HN = ['', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];
  function w99(n) { if (n < 20) return U[n]; var u = n % 10, t = Math.floor(n / 10); return u ? U[u] + ' و' + T[t] : T[t]; }
  function w999(n) { var h = Math.floor(n / 100), r = n % 100, p = []; if (h) p.push(HN[h]); if (r) p.push(w99(r)); return p.join(' و'); }
  function words(n) {
    if (n === 0) return 'صفر';
    var th = Math.floor(n / 1000), r = n % 1000, p = [];
    if (th) p.push(th === 1 ? 'ألف' : th === 2 ? 'ألفان' : th <= 10 ? w999(th) + ' آلاف' : w999(th) + ' ألفًا');
    if (r) p.push(w999(r));
    return p.join(' و');
  }
  var PLACES = ['الآحاد', 'العشرات', 'المئات', 'الألوف', 'عشرات الألوف', 'مئات الألوف'];
  function rangeOf(txt) {
    if (/مئات الألوف|100000/.test(txt)) return 100000; if (/عشرات الألوف|10000/.test(txt)) return 99999;
    if (/الألوف|1000\b/.test(txt)) return 9999; if (/\b100\b|( 100 )/.test(txt)) return 99; return 999;
  }
  function numIn(R, max) { var lo = max >= 99999 ? 10000 : max >= 9999 ? 1000 : max >= 999 ? 100 : 10; return ri(R, lo, max); }
  function expanded(n) { var s = String(n), p = []; for (var i = 0; i < s.length; i++) if (s[i] !== '0') p.push(s[i] + '0'.repeat(s.length - 1 - i)); return p.join(' + '); }

  // ---------- مولّد ورقة العمل ----------
  // part = {type, title, mode:'help'|'ind', ask?, items:[...], text?}
  function P(type, title, mode, items, extra) { var o = { type: type, title: title, mode: mode, items: items || [] }; for (var k in extra || {}) o[k] = extra[k]; return o; }
  function numOf(s, d) { var m = String(s).match(/\(\s*(\d+)\s*\)/); return m ? +m[1] : d; }

  function genArabic(R, L, G, li) {
    var t = (L.topic || '') + ' ' + (L.beh || '') + ' ' + (G.text || ''), parts = [];
    var tp = L.topic || '';
    if (/التضاد|تضاد/.test(tp) || (/تضاد/.test(t) && !/الترادف/.test(tp))) {
      var a = pick(R, ANT, 7);
      parts.push(P('match', 'صِل الكلمة بضدها', 'help', a.slice(0, 4).map(function (x) { return { l: x[0], li: x[1], r: x[2], ri: x[3] }; }), { ask: 'ما ضد كلمة:' }));
      parts.push(P('mcq', 'ضع دائرة حول ضد الكلمة', 'ind', a.slice(4).map(function (x) { return mcq(R, x[0], x[2], pick(R, ANT.filter(function (y) { return y !== x; }), 2).map(function (y) { return y[2]; }), x[1]); }), { ask: 'ما ضد كلمة:' }));
    } else if (/الترادف|ترادف|مرادف/.test(t)) {
      var s = pick(R, SYN, 7);
      parts.push(P('match', 'صِل الكلمة بمعناها (مرادفها)', 'help', s.slice(0, 4).map(function (x) { return { l: x[0], li: x[1], r: x[2], ri: x[3] }; }), { ask: 'ما معنى كلمة:' }));
      parts.push(P('mcq', 'ضع دائرة حول الكلمة التي لها نفس المعنى', 'ind', s.slice(4).map(function (x) { return mcq(R, x[0], x[2], pick(R, SYN.filter(function (y) { return y !== x; }), 2).map(function (y) { return y[2]; }), x[1]); }), { ask: 'ما معنى كلمة:' }));
    } else if (/ينسخ|نسخ/.test(t)) {
      var n = /ثلاث/.test(tp) ? 3 : 2, c = COPY[li % 2].slice(0, n);
      parts.push(P('copy', 'انسخ النص الآتي بخط واضح', 'help', c));
      parts.push(P('mcq', 'اختر الكلمة المكتوبة بشكل صحيح', 'ind', pick(R, WORDS, 3).map(function (w) { return mcq(R, '', w[0], [w[1], w[2]], w[3]); }), { ask: 'أي الكلمات مكتوبة بشكل صحيح؟' }));
    } else if (/نموذج|بياناته/.test(tp + ' ' + (L.beh || ''))) {
      parts.push(P('form', 'عبّئ النموذج ببياناتك', 'help', ['الاسم', 'العمر', 'المدينة', 'الحي', 'رقم جوال ولي الأمر', 'المدرسة']));
      parts.push(P('mcq', 'اختر الإجابة الصحيحة', 'ind', [mcq(R, 'أين أكتب اسمي في النموذج؟', 'في خانة الاسم', ['في خانة العمر', 'في خانة المدينة']), mcq(R, 'العمر يُكتب:', 'بالأرقام', ['بالألوان', 'بالصور']), mcq(R, 'رقم الجوال يتكون من:', 'أرقام', ['حروف', 'كلمات'])]));
    } else if (/رسالة|دعوة/.test(tp + ' ' + (L.beh || ''))) {
      parts.push(P('mcq', 'اختر الإجابة الصحيحة عن أجزاء الرسالة', 'help', [mcq(R, 'بماذا تبدأ الرسالة؟', 'بالتحية', ['بالختام', 'بالتوقيع']), mcq(R, 'بماذا تنتهي الرسالة؟', 'بالختام والاسم', ['بالتحية', 'بالعنوان']), mcq(R, 'عبارة تحية مناسبة:', 'السلام عليكم ورحمة الله', ['مع السلامة', 'شكرًا لك'])]));
      parts.push(P('letter', 'اكتب رسالة شكر قصيرة لوالديك', 'ind', ['التحية', 'المضمون', 'الختام']));
    } else if (/الذاكرة|إملاء|يكتب الطالب نص|كتابة نص/.test(t)) {
      var cnt = numOf(tp, 5), ws = pick(R, WORDS, Math.min(6, Math.max(4, cnt > 5 ? 4 : cnt)));
      parts.push(P('lines', 'انظر إلى الصورة واكتب اسمها', 'help', ws.map(function (w) { return { q: '', pic: w[3] }; })));
      if (cnt > 5) parts.push(P('lines', 'اكتب ما يُملى عليك (يقرأ المعلم/ولي الأمر الجملة)', 'ind', pick(R, DICT, cnt >= 15 ? 3 : 2).map(function (d) { return { q: '', dict: d }; })));
      parts.push(P('mcq', 'اختر الكتابة الصحيحة', 'ind', pick(R, WORDS, 3).map(function (w) { return mcq(R, '', w[0], [w[1], w[2]], w[3]); }), { ask: 'أي الكلمات مكتوبة بشكل صحيح؟' }));
    } else if (/يرتب.*كلمات|ترتيب.*كلمات/.test(t)) {
      var k = numOf(tp, 3); k = ORDERW[k] ? k : 4;
      var ss = pick(R, ORDERW[k], 4);
      parts.push(P('order', 'رتّب الكلمات لتكوّن جملة مفيدة', 'help', ss.slice(0, 2).map(function (x) { return { words: shuffle(R, x[0].split(' ')), accept: x }; })));
      parts.push(P('order', 'رتّب الكلمات ثم اكتب الجملة', 'ind', ss.slice(2).map(function (x) { return { words: shuffle(R, x[0].split(' ')), accept: x }; })));
    } else if (/يرتب.*جمل|ترتيب.*جمل|ترتيب الأحداث|يرتب الطالب أحداث/.test(t)) {
      var k2 = Math.min(5, numOf(tp, 4)), ev = /أحداث/.test(t) ? PASS.p60.ev : STORY;
      if (/أحداث/.test(t)) parts.push(P('passage', 'استمع إلى القصة (يقرؤها المعلم/ولي الأمر)', 'help', [], { text: PASS.p60.t }));
      parts.push(P('seq', 'رتّب الجمل بكتابة الرقم (1، 2، 3...) بحسب حدوثها', 'ind', [{ sents: ev.slice(0, k2) }], { shuffled: shuffle(R, ev.slice(0, k2)) }));
    } else if (/همز|مهموز/.test(t)) {
      var key = /أول|أولها/.test(tp) ? 'first' : /وسط|المتوسطة/.test(tp) ? 'mid' : /آخر|المتطرفة/.test(tp) ? 'end' : null;
      var bank = key ? HAMZA[key] : HAMZA.first.concat(HAMZA.mid, HAMZA.end), hz = pick(R, bank, 6);
      parts.push(P('mcq', 'اختر الهمزة المناسبة لإكمال الكلمة', 'help', hz.slice(0, 3).map(function (x) { return mcq(R, x[0].replace('_', ' ـــ '), x[1], x[2]); }), { ask: 'أكمل الكلمة بالهمزة المناسبة:' }));
      parts.push(P('lines', 'اكتب الكلمة كاملة بعد إكمالها', 'ind', hz.slice(3).map(function (x) { return { q: x[0].replace('_', ' ـــ ') }; })));
    } else if (/الاسم والفعل|اسم وفعل|يصنّف|في الجملة/.test(t)) {
      if (/في الجملة|داخل جملة/.test(tp)) {
        var sn = pick(R, POSS, 3), items = [];
        sn.forEach(function (x) { items.push(mcq(R, 'في جملة «' + x[0] + '» ما الفعل؟', x[1], [x[2], x[3]])); items.push(mcq(R, 'في جملة «' + x[0] + '» ما الحرف؟', x[3], [x[1], x[2]])); });
        parts.push(P('mcq', 'حدّد المطلوب في كل جملة', 'help', items.slice(0, 3)));
        parts.push(P('mcq', 'حدّد المطلوب في كل جملة', 'ind', items.slice(3)));
      } else {
        var pw = pick(R, POS, 8);
        parts.push(P('mcq', 'صنّف الكلمة: اسم أم فعل أم حرف؟', 'help', pw.slice(0, 4).map(function (x) { var o = ['اسم', 'فعل', 'حرف']; return { q: x[0], opts: o, a: o.indexOf(x[1]), pic: '' }; }), { ask: 'هذه الكلمة:' }));
        parts.push(P('mcq', 'صنّف الكلمة: اسم أم فعل أم حرف؟', 'ind', pw.slice(4).map(function (x) { var o = ['اسم', 'فعل', 'حرف']; return { q: x[0], opts: o, a: o.indexOf(x[1]), pic: '' }; }), { ask: 'هذه الكلمة:' }));
      }
    } else if (/مثنى|الجمع|جمع \(/.test(t)) {
      var B = /مثنى/.test(tp) ? DUAL : PLUR, lab = /مثنى/.test(tp) ? 'المثنى' : 'الجمع', bx = pick(R, B, 6);
      parts.push(P('mcq', 'اختر ' + lab + ' الصحيح', 'help', bx.slice(0, 3).map(function (x) { return mcq(R, x[0], x[1], x[2]); }), { ask: 'ما ' + lab + ' من كلمة:' }));
      parts.push(P('lines', 'اكتب ' + lab + ' للكلمات الآتية', 'ind', bx.slice(3).map(function (x) { return { q: x[0] + ' ←' }; })));
    } else if (/جمل.*صورة|جملة تامة|جملاً تامة/.test(t)) {
      var pics = [['boy', 'الولد يلعب بالكرة', ['الولد بالكرة', 'يلعب']], ['cat', 'القطة تشرب الحليب', ['القطة الحليب', 'تشرب']], ['car', 'السيارة سريعة', ['السيارة', 'سريعة جدًا ال']], ['tree', 'الشجرة كبيرة وخضراء', ['الشجرة و', 'خضراء']]];
      parts.push(P('mcq', 'اختر الجملة التامة التي تصف الصورة', 'help', pick(R, pics, 2).map(function (x) { return mcq(R, '', x[1], x[2], x[0]); }), { ask: 'أي جملة تامة تصف الصورة؟' }));
      parts.push(P('lines', 'اكتب جملة تامة عن كل صورة', 'ind', pick(R, ['school', 'mosque', 'fish', 'apple', 'bird'], 3).map(function (p) { return { q: '', pic: p }; })));
    } else if (/فقرة/.test(t)) {
      parts.push(P('mcq', 'اختر أداة الربط المناسبة', 'help', [mcq(R, 'استيقظتُ ـــــ صليتُ الفجر.', 'ثم', ['لكن', 'في']), mcq(R, 'أحب التفاح ـــــ الموز.', 'و', ['ثم', 'على']), mcq(R, 'أردتُ اللعب ـــــ المطر نزل.', 'لكن', ['و', 'من'])]));
      parts.push(P('lines', 'اكتب فقرة من (3 – 5) جمل عن: يومي في المدرسة', 'ind', [{ q: '' }, { q: '' }, { q: '' }, { q: '' }, { q: '' }]));
    } else if (/يقرأ.*نص|قراءة نص|قراءة جهرية/.test(t)) {
      var nw = numOf(tp, 25), ps = nw >= 140 ? PASS.p150 : nw >= 90 ? PASS.p100 : nw >= 50 ? PASS.p60 : (li % 2 ? PASS.p25b : PASS.p25a);
      parts.push(P('passage', 'اقرأ النص قراءة جهرية سليمة', 'help', [], { text: ps.t, check: true }));
      parts.push(P('mcq', 'أجب عن الأسئلة بعد القراءة', 'ind', ps.q.slice(0, 3).map(function (x) { return mcq(R, x[0], x[1], x[2]); })));
    } else if (/يستنتج|فهم المقروء|الفكرة الرئيسة|استنتاج|يعرض الطالب أفكار|استمع|يستمع|إعادة السرد|يعيد الطالب سرد/.test(t)) {
      var listen = /استمع|يستمع|سرد/.test(t), pp = /الفكرة|استنتاج|الاستنتاج/.test(t) ? (li % 2 ? PASS.p150 : PASS.p100) : PASS.p60;
      parts.push(P('passage', listen ? 'استمع إلى النص (يقرؤه المعلم/ولي الأمر)' : 'اقرأ النص', 'help', [], { text: pp.t }));
      var qq = pp.q.map(function (x) { return mcq(R, x[0], x[1], x[2]); }), nq = numOf(tp + ' ' + (L.beh || ''), 5);
      parts.push(P('mcq', 'أجب عن الأسئلة', 'ind', qq.slice(0, Math.min(qq.length, Math.max(3, Math.min(nq, 6))))));
      if (/سرد/.test(t)) parts.push(P('lines', 'أعد سرد القصة بأسلوبك (اكتب أو احكِ لمعلمك/ولي أمرك)', 'ind', [{ q: '' }, { q: '' }, { q: '' }]));
    } else return null;
    return parts;
  }

  function vert(R, op, digits, regroup, cnt) {
    // يُبنى كل عمود بحيث يتحقق شرط إعادة التجميع أو عدمه
    var out = [], k3 = op === '+3';
    for (var t = 0; t < 200 && out.length < cnt; t++) {
      var A = [], B = [], C = [], need = regroup ? ri(R, 0, digits - 1) : -1;
      for (var d = 0; d < digits; d++) {
        var lead = d === 0, x, y, z = 0;
        if (op === '-') { x = ri(R, lead ? 2 : 0, 9); if (d === need) { if (x === 9) x = 8; y = ri(R, x + 1, 9); } else y = ri(R, lead ? 1 : 0, x); if (lead && d === need) { x = ri(R, 3, 9); y = ri(R, 1, x - 1); } }
        else { var lim = 9; x = ri(R, lead ? 1 : 0, k3 ? 5 : 8); y = d === need ? ri(R, Math.max(lead ? 1 : 0, 10 - x), 9) : ri(R, lead ? 1 : 0, Math.max(lead ? 1 : 0, (k3 ? 7 : 9) - x)); if (k3) z = d === need ? ri(R, 0, 9) : ri(R, lead ? 1 : 0, Math.max(lead ? 1 : 0, 9 - x - y)); }
        A.push(x); B.push(y); C.push(z);
      }
      var a = +A.join(''), b = +B.join(''), c = k3 ? +C.join('') : null;
      if (op === '-' && a <= b) continue;
      var sa = String(a), sb = String(b).padStart(digits, '0'), sc = k3 ? String(c).padStart(digits, '0') : '', rg = false;
      for (var e = 0; e < digits; e++) { if (op !== '-' && +sa[e] + +sb[e] + (k3 ? +sc[e] : 0) > 9) rg = true; if (op === '-' && +sa[e] < +sb[e]) rg = true; }
      if (rg !== !!regroup || String(b).length !== digits || (k3 && String(c).length !== digits)) continue;
      out.push(k3 ? { a: a, b: b, c: c, op: '+', ans: a + b + c } : { a: a, b: b, op: op, ans: op === '+' ? a + b : a - b });
    }
    return out;
  }
  function arithMcq(R, it) {
    var q = it.a + ' ' + it.op + ' ' + it.b + (it.c != null ? ' ' + it.op + ' ' + it.c : '') + ' = ؟', w = [it.ans + 10, it.ans - 1, it.ans + 1, it.ans - 10].filter(function (x) { return x >= 0 && x !== it.ans; });
    return mcq(R, q, String(it.ans), pick(R, w, 2).map(String));
  }
  function genMath(R, L, G, li) {
    var t = (L.topic || '') + ' ' + (L.beh || ''), parts = [], max = rangeOf(t), i;
    var rg = /بإعادة|مع إعادة/.test(t) && !/بدون/.test(t);
    if (/القيمة المنزلية/.test(t)) {
      if (max <= 99) {
        var ps = []; for (i = 0; i < 3; i++) ps.push([ri(R, 1, 9), ri(R, 0, 9)]);
        parts.push(P('mcq', 'عُدّ العشرات والآحاد واختر العدد', 'help', ps.map(function (x) { return mcq(R, 'ما العدد في الصورة؟', String(x[0] * 10 + x[1]), [String(x[1] * 10 + x[0] || 1), String(x[0] * 10 + x[1] + 10)], 'عشرات ' + x[0] + ',' + x[1]); })));
      } else {
        parts.push(P('table', 'اكتب كل رقم في منزلته', 'help', [], { cols: ['العدد'].concat(PLACES.slice(0, String(max).length).reverse()), rows: [numIn(R, max), numIn(R, max), numIn(R, max)].map(function (n) { return [String(n)]; }) }));
      }
      var ns = [numIn(R, max), numIn(R, max), numIn(R, max), numIn(R, max)];
      parts.push(P('mcq', 'ما قيمة الرقم الذي تحته خط؟', 'ind', ns.map(function (n) { var s = String(n), p = ri(R, 0, Math.min(s.length - 1, 4)), d = s[s.length - 1 - p]; if (d === '0') { p = 0; d = s[s.length - 1]; } var opts = PLACES.slice(0, s.length); return { q: s.slice(0, s.length - 1 - p) + '<u>' + d + '</u>' + s.slice(s.length - p), html: true, opts: opts.slice(0, 3).indexOf(PLACES[p]) >= 0 ? opts.slice(0, 3) : [PLACES[p], opts[0], opts[1]], a: (opts.slice(0, 3).indexOf(PLACES[p]) >= 0 ? opts.slice(0, 3) : [PLACES[p], opts[0], opts[1]]).indexOf(PLACES[p]), pic: '' }; }), { ask: 'الرقم الذي تحته خط في منزلة:' }));
    } else if (/يقرأ الطالب الأعداد|قراءة الأعداد/.test(t) && !/وكتابتها/.test(t)) {
      var nn = []; for (i = 0; i < 6; i++) nn.push(numIn(R, max));
      parts.push(P('match', 'صِل العدد بقراءته', 'help', nn.slice(0, 3).map(function (n) { return { l: String(n), li: '', r: words(n), ri: '' }; }), { ask: 'كيف نقرأ العدد:' }));
      parts.push(P('mcq', 'اختر القراءة الصحيحة للعدد', 'ind', nn.slice(3).map(function (n) { return mcq(R, String(n), words(n), [words(n + (n > 20 ? 10 : 1)), words(Math.max(1, n - (n > 20 ? 1 : 2)))]); }), { ask: 'كيف نقرأ العدد:' }));
    } else if (/يكتب الطالب الأعداد|كتابة الأعداد|وكتابتها/.test(t)) {
      var nk = []; for (i = 0; i < 6; i++) nk.push(numIn(R, max));
      parts.push(P('mcq', 'اختر الصيغة التحليلية للعدد', 'help', nk.slice(0, 3).map(function (n) { var e = expanded(n), w1 = expanded(n + Math.pow(10, String(n).length - 2 > 0 ? String(n).length - 2 : 0)); return mcq(R, String(n), e, [w1 === e ? expanded(n + 1) : w1, String(n).split('').join(' + ')]); }), { ask: 'الصيغة التحليلية للعدد:' }));
      parts.push(P('table', 'اكتب العدد بالصيغ الثلاث', 'ind', [], { cols: ['الصيغة القياسية', 'الصيغة التحليلية', 'الصيغة اللفظية'], rows: nk.slice(3).map(function (n, j) { return j === 0 ? [String(n), '', ''] : j === 1 ? ['', expanded(n), ''] : ['', '', words(n)]; }) }));
    } else if (/يرتب الطالب الأعداد|ترتيب الأعداد/.test(t) || /يرتب/.test(G.text || '') && /الأعداد/.test(G.text || '')) {
      var sets = []; for (i = 0; i < 4; i++) { var a4 = []; while (a4.length < 4) { var v = numIn(R, max); if (a4.indexOf(v) < 0) a4.push(v); } sets.push(a4); }
      parts.push(P('order', 'رتّب الأعداد من الأصغر إلى الأكبر', 'help', sets.slice(0, 2).map(function (s) { var so = s.slice().sort(function (x, y) { return x - y; }); return { words: s.map(String), accept: [so.join(' ')], num: true }; })));
      parts.push(P('order', 'رتّب الأعداد من الأكبر إلى الأصغر', 'ind', sets.slice(2).map(function (s) { var so = s.slice().sort(function (x, y) { return y - x; }); return { words: s.map(String), accept: [so.join(' ')], num: true }; })));
    } else if (/يقارن الطالب بين عددين|مقارنة الأعداد|^المقارنة/.test(t) || /بإستعمال الإشارات|باستعمال الإشارات/.test(t)) {
      var cp = []; for (i = 0; i < 8; i++) { var x = numIn(R, max), y = i === 3 ? x : R() < .5 ? numIn(R, max) : x + ri(R, -9, 9); cp.push([x, Math.max(1, y)]); }
      var sign = function (p) { return p[0] > p[1] ? '>' : p[0] < p[1] ? '<' : '='; };
      parts.push(P('mcq', 'اختر الإشارة المناسبة ( > ، < ، = )', 'help', cp.slice(0, 4).map(function (p) { return { q: '<span dir="ltr">' + p[0] + ' ◯ ' + p[1] + '</span>', html: true, opts: ['>', '<', '='], a: ['>', '<', '='].indexOf(sign(p)), pic: '' }; }), { ask: 'ضع الإشارة المناسبة:' }));
      parts.push(P('compare', 'ضع الإشارة المناسبة في الدائرة', 'ind', cp.slice(4)));
    } else if (/تقريب|يقرب/.test(t)) {
      var to = /ألف/.test(L.topic || t) && !/عشرة ومئة/.test(L.topic || '') ? 1000 : /مئة/.test(L.topic || '') ? 100 : 10, rr = [];
      for (i = 0; i < 6; i++) rr.push(ri(R, to === 1000 ? 1001 : to === 100 ? 101 : 11, to === 1000 ? 9899 : to === 100 ? 989 : 98));
      var rd = function (n) { return Math.round(n / to) * to; };
      parts.push(P('mcq', 'قرّب العدد إلى أقرب ' + (to === 10 ? 'عشرة' : to === 100 ? 'مئة' : 'ألف'), 'help', rr.slice(0, 3).map(function (n) { var r = rd(n), w = r === Math.floor(n / to) * to ? r + to : Math.floor(n / to) * to; return mcq(R, String(n), String(r), [String(w), String(n)]); }), { ask: 'قرّب العدد:' }));
      parts.push(P('lines', 'قرّب الأعداد الآتية واكتب الناتج', 'ind', rr.slice(3).map(function (n) { return { q: n + ' ←' }; })));
    } else if (/يجمع|جمع/.test(t) && !/الجمع \(/.test(t)) {
      var three = /ثلاث(ة)? أعداد/.test(t), dg = /ثلاث(ة)? أرقام|ثلاثة أرقام/.test(t) ? 3 : 2;
      var pr = vert(R, three ? '+3' : '+', dg, rg, 8);
      parts.push(P('vert', 'أوجد ناتج الجمع' + (rg ? ' (مع إعادة التجميع)' : ''), 'help', pr.slice(0, 4)));
      parts.push(P('mcq', 'اختر ناتج الجمع الصحيح', 'ind', pr.slice(4).map(function (it) { return arithMcq(R, it); })));
    } else if (/يطرح|طرح/.test(t)) {
      var dg2 = /ثلاث(ة)? أرقام|ثلاثة أرقام/.test(t) ? 3 : 2, pr2 = vert(R, '-', dg2, rg, 8);
      parts.push(P('vert', 'أوجد ناتج الطرح' + (rg ? ' (مع إعادة التجميع)' : ''), 'help', pr2.slice(0, 4)));
      parts.push(P('mcq', 'اختر ناتج الطرح الصحيح', 'ind', pr2.slice(4).map(function (it) { return arithMcq(R, it); })));
    } else if (/الضرب|يضرب/.test(t)) {
      var fs = (t.match(/\(([\d\s,،]+)\)/) || [])[1], facs = fs ? fs.split(/[,،]/).map(function (x) { return +x.trim(); }).filter(Boolean) : [2, 3, 4, 5], mul = [];
      if (/من رقمين في عدد من رقم/.test(t)) { for (i = 0; i < 8; i++) { var a2 = ri(R, 11, rg ? 49 : 34), b2 = ri(R, 2, rg ? 6 : 3); if (!rg) { a2 = ri(R, 1, 3) * 10 + ri(R, 1, 3); b2 = 2 + ri(R, 0, 1); } mul.push({ a: a2, b: b2, op: '×', ans: a2 * b2 }); } }
      else for (i = 0; i < 8; i++) { var f = facs[i % facs.length], g = ri(R, 1, 10); mul.push({ a: g, b: f, op: '×', ans: g * f }); }
      parts.push(P('vert', 'أوجد ناتج الضرب', 'help', mul.slice(0, 4)));
      parts.push(P('mcq', 'اختر ناتج الضرب الصحيح', 'ind', mul.slice(4).map(function (it) { var w = [it.ans + it.b, it.ans - it.b, it.ans + 1].filter(function (x) { return x > 0 && x !== it.ans; }); return mcq(R, it.a + ' × ' + it.b + ' = ؟', String(it.ans), pick(R, w, 2).map(String)); })));
      if (/لفظية/.test(t)) parts.push(P('lines', 'حل المسألة', 'ind', [{ q: 'في الصف 4 صفوف، في كل صف 12 كرسيًا. كم كرسيًا في الصف كله؟' }]));
    } else if (/القسمة|يقسم/.test(t)) {
      var fs2 = (t.match(/\(([\d\s,،]+)\)/) || [])[1], fc = fs2 ? fs2.split(/[,،]/).map(function (x) { return +x.trim(); }).filter(Boolean) : [2, 3, 4, 5], dv = [], rem = /مع باق/.test(t) && !/بدون/.test(t);
      for (i = 0; i < 8; i++) { var d1 = fc[i % fc.length] || 2, q1 = /من رقمين/.test(t) ? ri(R, 3, Math.floor(99 / d1)) : ri(R, 1, 10), r1 = rem ? ri(R, 1, d1 - 1) : 0; dv.push({ a: q1 * d1 + r1, b: d1, op: '÷', ans: q1, r: r1 }); }
      parts.push(P('lines', 'أوجد ناتج القسمة' + (rem ? ' والباقي' : ''), 'help', dv.slice(0, 4).map(function (it) { return { q: '<span dir="ltr">' + it.a + ' ÷ ' + it.b + ' =</span>', html: true }; })));
      parts.push(P('mcq', 'اختر ناتج القسمة الصحيح', 'ind', dv.slice(4).map(function (it) { var ans = it.r ? it.ans + ' والباقي ' + it.r : String(it.ans); return mcq(R, it.a + ' ÷ ' + it.b + ' = ؟', ans, it.r ? [(it.ans + 1) + ' والباقي ' + it.r, it.ans + ' والباقي ' + (it.r + 1)] : [String(it.ans + 1), String(Math.max(1, it.ans - 1))]); })));
    } else if (/الكسور|كسر/.test(t)) {
      var fr = []; for (i = 0; i < 6; i++) { var dd = [2, 3, 4, 5, 6, 8][ri(R, 0, 5)]; fr.push([ri(R, 1, dd - 1), dd]); }
      var grp = /مجموعة/.test(t), kind = grp ? 'مجموعة' : 'كسر';
      if (/متكافئ/.test(t)) {
        parts.push(P('mcq', 'اختر الكسر المكافئ', 'help', [[1, 2], [1, 3], [2, 4]].map(function (x) { return mcq(R, x[0] + '/' + x[1], (x[0] * 2) + '/' + (x[1] * 2), [(x[0] * 2 + 1) + '/' + (x[1] * 2), x[0] + '/' + (x[1] + 2)], 'شريط ' + x[0] + '/' + x[1]); }), { ask: 'الكسر المكافئ لـ' }));
        parts.push(P('lines', 'اكتب كسرين مكافئين لكل كسر', 'ind', ['1/2', '2/3', '3/4'].map(function (f) { return { q: '<span dir="ltr">' + f + ' = ___ = ___</span>', html: true }; })));
      } else if (/يقارن|مقارنة/.test(t)) {
        parts.push(P('mcq', 'قارن بين الكسرين باستعمال النموذج', 'help', [[2, 5, 4, 5], [3, 6, 1, 6], [2, 4, 3, 4]].map(function (x) { var s = x[0] > x[2] ? '>' : '<'; return { q: '<span dir="ltr">' + x[0] + '/' + x[1] + ' ◯ ' + x[2] + '/' + x[3] + '</span>', html: true, opts: ['>', '<', '='], a: ['>', '<', '='].indexOf(s), pic: 'شريط ' + x[0] + '/' + x[1] }; }), { ask: 'ضع الإشارة المناسبة:' }));
        parts.push(P('compare', 'ضع الإشارة المناسبة', 'ind', [['1/4', '3/4'], ['5/8', '2/8'], ['2/3', '2/3']]));
      } else {
        parts.push(P('mcq', (/يكتب/.test(t) ? 'اختر الكسر الذي يمثل الجزء الملوّن' : 'ما الكسر الذي يمثله الشكل؟'), 'help', fr.slice(0, 3).map(function (x) { return mcq(R, '', x[0] + '/' + x[1], [(x[1] - x[0]) + '/' + x[1] === x[0] + '/' + x[1] ? (x[0] + 1) + '/' + x[1] : (x[1] - x[0]) + '/' + x[1], x[1] + '/' + x[0]], kind + ' ' + x[0] + '/' + x[1]); }), { ask: 'الجزء الملوّن يمثل الكسر:' }));
        parts.push(P('lines', 'اكتب الكسر الذي يمثل الجزء الملوّن', 'ind', fr.slice(3).map(function (x) { return { q: '', pic: kind + ' ' + x[0] + '/' + x[1] }; })));
      }
    } else if (/الأشكال|الهندسية/.test(t + (G.text || ''))) {
      var sh = Object.keys(SHAPES), sp = shuffle(R, sh);
      parts.push(P('match', 'صِل الشكل باسمه', 'help', sp.slice(0, 4).map(function (n) { return { l: '', li: 'شكل ' + n, r: n, ri: '' }; }), { ask: 'ما اسم هذا الشكل؟' }));
      var sides = { 'مربع': 4, 'مستطيل': 4, 'مثلث': 3, 'دائرة': 0, 'متوازي أضلاع': 4 };
      parts.push(P('mcq', 'كم ضلعًا للشكل؟', 'ind', shuffle(R, ['مثلث', 'مربع', 'دائرة']).map(function (n) { return mcq(R, n, String(sides[n]), ['3', '4', '0', '5'].filter(function (x) { return x !== String(sides[n]); }).slice(0, 2), 'شكل ' + n); }), { ask: 'عدد أضلاع الشكل:' }));
    } else if (/النقود|الريال|شراء/.test(t)) {
      var notes = [1, 5, 10, 50, 100], mo = [];
      for (i = 0; i < 6; i++) { var l2 = pick(R, notes.slice(0, 4), ri(R, 2, 3)); mo.push(l2); }
      var sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); };
      if (/الباقي|شراء/.test(L.topic || '')) {
        var it2 = [['قلم', 3], ['دفتر', 7], ['عصير', 2], ['كرة', 15], ['شطيرة', 6]];
        parts.push(P('mcq', 'احسب الباقي', 'help', pick(R, it2, 3).map(function (x) { var paid = x[1] < 10 ? 10 : 20; return mcq(R, 'اشتريت ' + x[0] + ' بـ ' + x[1] + ' ريالات ودفعت ' + paid + ' ريالًا. كم الباقي؟', String(paid - x[1]), [String(paid - x[1] + 1), String(x[1])], 'نقود ' + paid); })));
        parts.push(P('lines', 'حل المسائل', 'ind', [{ q: 'معك 50 ريالًا، اشتريت كرة بـ 15 ريالًا. كم بقي معك؟' }, { q: 'ثمن العصير 2 ريال، وثمن الشطيرة 6 ريالات. كم الثمن كله؟' }]));
      } else {
        parts.push(P('mcq', 'كم ريالًا في الصورة؟', 'help', mo.slice(0, 3).map(function (l) { var s = sum(l); return mcq(R, '', String(s), [String(s + 5), String(Math.max(1, s - 1))], 'نقود ' + l.join('+')); }), { ask: 'مجموع النقود:' }));
        parts.push(P('lines', 'اكتب مجموع النقود', 'ind', mo.slice(3).map(function (l) { return { q: '', pic: 'نقود ' + l.join('+') }; })));
      }
    } else if (/الوقت|الساعة|المدة/.test(t)) {
      var tm = []; for (i = 0; i < 6; i++) tm.push([ri(R, 1, 12), [0, 15, 30, 45, 10, 20][ri(R, 0, 5)]]);
      var fmt = function (x) { return x[0] + ':' + String(x[1]).padStart(2, '0'); };
      if (/المدة/.test(L.topic || '')) {
        parts.push(P('mcq', 'احسب المدة الزمنية', 'help', [[7, 0, 7, 45], [9, 30, 10, 15], [11, 0, 11, 30]].map(function (x) { var d = (x[2] * 60 + x[3]) - (x[0] * 60 + x[1]); return mcq(R, 'بدأت الحصة الساعة ' + x[0] + ':' + String(x[1]).padStart(2, '0') + ' وانتهت ' + x[2] + ':' + String(x[3]).padStart(2, '0') + '. كم دقيقة؟', String(d), [String(d + 15), String(d - 5)]); })));
        parts.push(P('lines', 'من جدولك المدرسي: اكتب وقت البداية والنهاية والمدة', 'ind', [{ q: 'الحصة الأولى:' }, { q: 'الفسحة:' }]));
      } else {
        parts.push(P('mcq', 'كم الساعة؟', 'help', tm.slice(0, 3).map(function (x) { return mcq(R, '', fmt(x), [fmt([x[0] % 12 + 1, x[1]]), fmt([x[0], (x[1] + 15) % 60])], 'ساعة ' + x[0] + ':' + x[1]); }), { ask: 'الساعة تشير إلى:' }));
        parts.push(P('clocks', 'ارسم العقارب لتوضح الوقت', 'ind', tm.slice(3).map(fmt)));
      }
    } else if (/يقيس|الطول|الكتلة|السعة/.test(t)) {
      var mq = /الكتلة|السعة/.test(L.topic || '') ? [['كيس أرز', 'كجم', ['لتر', 'سم']], ['ماء في قارورة', 'لتر', ['كجم', 'م']], ['قطعة شوكولاتة', 'جم', ['لتر', 'م']], ['بطيخة', 'كجم', ['سم', 'لتر']]] : [['طول القلم', 'سم', ['م', 'كجم']], ['طول السبورة', 'م', ['جم', 'لتر']], ['طول الكتاب', 'سم', ['لتر', 'كجم']], ['طول الملعب', 'م', ['جم', 'سم']]];
      parts.push(P('mcq', 'اختر الوحدة المناسبة للقياس', 'help', mq.slice(0, 2).map(function (x) { return mcq(R, x[0], x[1], x[2]); }), { ask: 'الوحدة المناسبة لقياس:' }));
      parts.push(P('mcq', 'اختر الوحدة المناسبة للقياس', 'ind', mq.slice(2).map(function (x) { return mcq(R, x[0], x[1], x[2]); }), { ask: 'الوحدة المناسبة لقياس:' }));
      parts.push(P('lines', 'قِس واكتب الناتج مع الوحدة', 'ind', /الكتلة|السعة/.test(L.topic || '') ? [{ q: 'كتلة حقيبتي:' }, { q: 'سعة قارورة الماء:' }] : [{ q: 'طول قلمي:' }, { q: 'طول طاولتي:' }]));
    } else if (/البيانات|جدول|بالأعمدة/.test(t)) {
      var data = [['تفاح', ri(R, 2, 6)], ['موز', ri(R, 1, 6)], ['برتقال', ri(R, 2, 7)], ['عنب', ri(R, 1, 5)]], spec = 'أعمدة ' + data.map(function (d) { return d[0] + '=' + d[1]; }).join('، ');
      var mx = data.slice().sort(function (a, b) { return b[1] - a[1]; })[0], mn = data.slice().sort(function (a, b) { return a[1] - b[1]; })[0];
      parts.push(P('mcq', 'اقرأ التمثيل بالأعمدة ثم أجب (الفاكهة المفضلة لطلاب الصف)', 'help', [mcq(R, 'ما الفاكهة الأكثر تفضيلًا؟', mx[0], data.filter(function (d) { return d !== mx; }).slice(0, 2).map(function (d) { return d[0]; }), spec), mcq(R, 'كم طالبًا يفضّل ' + data[0][0] + '؟', String(data[0][1]), [String(data[0][1] + 1), String(Math.max(0, data[0][1] - 1))], spec), mcq(R, 'ما الفاكهة الأقل تفضيلًا؟', mn[0], data.filter(function (d) { return d !== mn; }).slice(0, 2).map(function (d) { return d[0]; }), spec)]));
      parts.push(P('table', 'اسأل 5 من زملائك أو أفراد أسرتك عن لونهم المفضل وسجّل', 'ind', [], { cols: ['اللون', 'العدد'], rows: [['أحمر'], ['أزرق'], ['أخضر'], ['أصفر']] }));
    } else return null;
    return parts;
  }
  function genGeneric(L) {
    return [P('lines', 'تدريب بمساعدة المعلم: ' + (L.topic || ''), 'help', [{ q: '' }, { q: '' }, { q: '' }]), P('lines', 'تدريب باستقلالية', 'ind', [{ q: '' }, { q: '' }, { q: '' }])];
  }
  function forLesson(k, lesson, goal, gi, li) {
    if (lesson && lesson.ws && lesson.ws.parts) return lesson.ws;
    var R = rng(hash(k + '|' + (goal && goal.text) + '|' + (lesson && (lesson.topic + lesson.beh)) + '|' + li));
    var parts = null;
    try { parts = (k === 'math' ? genMath : genArabic)(R, lesson || {}, goal || {}, li || 0); } catch (e) { if (window.console) console.error(e); }
    return { title: (lesson && lesson.topic) || 'ورقة عمل', parts: parts || genGeneric(lesson || {}), auto: !!parts };
  }
  function maxScore(ws) { var n = 0; ws.parts.forEach(function (p) { n += (p.type === 'seq' ? (p.items[0] && p.items[0].sents.length) || 0 : p.type === 'passage' || p.type === 'letter' ? 0 : p.type === 'form' ? p.items.length : p.items.length); }); return n; }

  // ---------- الطباعة ----------
  var CSS = '*{box-sizing:border-box}body{margin:0;font-family:Cairo,Tahoma,sans-serif;background:#eee;color:#222}' +
    '.sheet{background:#fff;width:210mm;min-height:297mm;margin:10px auto;padding:12mm 12mm 10mm;position:relative;page-break-after:always}' +
    '.sheet:before{content:"";position:absolute;inset:5mm;border:2px solid #CDBBEA;border-radius:10px;pointer-events:none}' +
    '.hd{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;font-size:9.5pt;font-weight:700;line-height:1.6}.hd img{height:56px}.hd .l{text-align:left;font-weight:600}' +
    '.ttl{text-align:center;margin:6px 0 2px;font-size:16pt;font-weight:900;color:#3F2E63}.ttl small{display:block;font-size:9pt;color:#6E5F82;font-weight:700}' +
    '.info{display:grid;grid-template-columns:2.2fr 1fr 1.4fr;gap:8px;margin:8px 0;font-size:10pt;font-weight:700}.info div{border-bottom:1.5px dotted #999;padding:3px 2px}.info b{color:#3F2E63}' +
    '.obj{background:#F3EEFB;border-right:4px solid #6B4C9A;border-radius:8px;padding:6px 10px;font-size:9.5pt;line-height:1.8;margin-bottom:8px}' +
    '.part{border:1.5px solid #E6DDF3;border-radius:10px;padding:8px 12px;margin-bottom:8px;page-break-inside:avoid}.part h3{margin:0 0 8px;font-size:11pt;display:flex;align-items:center;gap:8px;color:#3F2E63}' +
    '.tag{font-size:8pt;background:#E0F2FE;color:#075985;border-radius:999px;padding:1px 9px}.tag.ind{background:#FCE7F3;color:#9D174D}' +
    '.match{display:grid;grid-template-columns:1fr 60px 1fr;row-gap:8px;align-items:center}.card{display:flex;align-items:center;gap:8px;border:1.5px solid #ddd;border-radius:9px;padding:4px 10px;font-size:12pt;font-weight:800;min-height:46px}.dot{width:11px;height:11px;border-radius:50%;background:#333;flex:none}' +
    '.q{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:11.5pt;font-weight:700;margin:6px 0}.w{min-width:70px;background:#FFF5DB;border-radius:8px;padding:2px 10px;text-align:center;font-weight:900}' +
    '.opt{display:inline-flex;align-items:center;gap:6px;border:1.5px solid #bbb;border-radius:999px;padding:2px 12px}.opt:before{content:"";width:12px;height:12px;border:2px solid #555;border-radius:50%}' +
    '.ln{display:flex;align-items:center;gap:10px;font-size:11.5pt;font-weight:700;margin:6px 0}.ln i{flex:1;border-bottom:2px solid #999;height:30px}' +
    '.copy{font-size:15pt;font-weight:700;line-height:2.1;background:#FAFAFA;border-radius:8px;padding:2px 12px;margin:4px 0}.copy+.ln i{height:36px}' +
    '.pass{font-size:13pt;line-height:2.15;font-weight:600;background:#FFFDF6;border:1px solid #EAD9B0;border-radius:8px;padding:8px 12px;text-align:justify}' +
    '.chk{display:flex;gap:14px;flex-wrap:wrap;font-size:9.5pt;margin-top:6px}.chk span:before{content:"☐ ";font-size:12pt}' +
    '.tiles{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}.tiles span{border:1.5px solid #8B5CF6;border-radius:8px;padding:2px 12px;font-weight:800;font-size:12pt;background:#F5F3FF}' +
    '.vt{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.vt div{border:1.5px solid #ddd;border-radius:9px;padding:6px 14px;font:800 15pt/1.5 "Courier New",monospace;direction:ltr;text-align:right}.vt div p{margin:0}.vt div hr{border:0;border-top:2px solid #333;margin:2px 0 26px}' +
    'table.t{border-collapse:collapse;width:100%;font-size:11pt}table.t td,table.t th{border:1.5px solid #888;height:34px;text-align:center;padding:2px 6px}table.t th{background:#F3EEFB}' +
    '.cmp{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;font-size:15pt;font-weight:800;direction:ltr;text-align:center}.cmp span{display:inline-block;width:32px;height:32px;border:2px solid #555;border-radius:50%;vertical-align:middle;margin:0 10px}' +
    '.clk{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;text-align:center;font-weight:800}' +
    '.seq div{display:flex;align-items:center;gap:10px;font-size:12pt;font-weight:700;margin:5px 0}.seq div b{width:32px;height:32px;border:2px solid #555;border-radius:8px;flex:none}' +
    '.eval{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-size:8.5pt;text-align:center}.eval div{border:1.5px solid #ddd;border-radius:8px;padding:4px;font-weight:700}.eval div span{display:block;font-size:12pt;color:#999}' +
    '.sg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;font-size:9pt;font-weight:700;margin-top:8px;text-align:center}.sg div{line-height:1.9}.sg i{display:block;border-bottom:1.5px dotted #999;height:20px}' +
    '.bar{position:sticky;top:0;background:#3F2E63;color:#fff;padding:10px 16px;display:flex;gap:10px;align-items:center;justify-content:space-between;font-weight:800;z-index:9}.bar button{background:#C9A24A;color:#fff;border:0;border-radius:10px;padding:8px 16px;font:800 .9rem Cairo,sans-serif;cursor:pointer}' +
    '@media print{body{background:#fff}.bar{display:none}.sheet{margin:0;box-shadow:none}@page{size:A4;margin:0}}';
  function partHTML(p, R) {
    var tag = '<span class="tag' + (p.mode === 'ind' ? ' ind' : '') + '">' + (p.mode === 'ind' ? 'باستقلالية' : 'بمساعدة المعلم') + '</span>';
    var h = '<div class="part"><h3>' + esc(p.title) + ' ' + tag + '</h3>';
    var q = function (it) { return it.html ? it.q : esc(it.q); };
    if (p.type === 'match') {
      var right = shuffle(R, p.items.map(function (x, i) { return i; }));
      h += '<div class="match">' + p.items.map(function (x, i) { var y = p.items[right[i]]; return '<div class="card">' + PIC(x.li, 40) + esc(x.l) + '<span style="flex:1"></span><span class="dot"></span></div><div></div><div class="card"><span class="dot"></span><span style="flex:1"></span>' + esc(y.r) + PIC(y.ri, 40) + '</div>'; }).join('') + '</div>';
    } else if (p.type === 'mcq') {
      h += p.items.map(function (it) { return '<div class="q">' + (it.pic ? PIC(it.pic, 56) : '') + (it.q ? '<span class="w">' + q(it) + '</span>' : '') + it.opts.map(function (o) { return '<span class="opt">' + esc(o) + '</span>'; }).join('') + '</div>'; }).join('');
    } else if (p.type === 'lines') {
      h += p.items.map(function (it) { return (it.dict ? '<div style="font-size:8.5pt;color:#888">(للمعلم/ولي الأمر: ' + esc(it.dict) + ')</div>' : '') + '<div class="ln">' + (it.pic ? PIC(it.pic, 50) : '') + (it.q ? (it.html ? it.q : esc(it.q)) : '') + '<i></i></div>'; }).join('');
    } else if (p.type === 'copy') {
      h += p.items.map(function (s) { return '<div class="copy">' + esc(s) + '</div><div class="ln"><i></i></div>'; }).join('');
    } else if (p.type === 'passage') {
      h += '<div class="pass">' + esc(p.text) + '</div>' + (p.check ? '<div class="chk"><span>قرأ بطلاقة</span><span>راعى الحركات</span><span>راعى الوقف</span><span>عدد الأخطاء: ____</span><span>الزمن: ____ د</span></div>' : '');
    } else if (p.type === 'order') {
      h += p.items.map(function (it) { return '<div class="tiles">' + it.words.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div><div class="ln"><i></i></div>'; }).join('');
    } else if (p.type === 'vert') {
      h += '<div class="vt">' + p.items.map(function (it) { return '<div><p>' + it.a + '</p>' + (it.c != null ? '<p>' + it.b + '</p><p>' + it.op + ' ' + it.c + '</p>' : '<p>' + it.op + ' ' + it.b + '</p>') + '<hr></div>'; }).join('') + '</div>';
    } else if (p.type === 'table') {
      h += '<table class="t"><tr>' + p.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>' + p.rows.map(function (r) { return '<tr>' + p.cols.map(function (c, i) { return '<td>' + esc(r[i] || '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    } else if (p.type === 'compare') {
      h += '<div class="cmp">' + p.items.map(function (x) { return '<div>' + esc(x[0]) + '<span></span>' + esc(x[1]) + '</div>'; }).join('') + '</div>';
    } else if (p.type === 'clocks') {
      h += '<div class="clk">' + p.items.map(function (s) { return '<div>' + clockSVG(null, 0, 110) + '<div dir="ltr">' + esc(s) + '</div></div>'; }).join('') + '</div>';
    } else if (p.type === 'seq') {
      h += '<div class="seq">' + (p.shuffled || []).map(function (s) { return '<div><b></b>' + esc(s) + '</div>'; }).join('') + '</div>';
    } else if (p.type === 'form') {
      h += '<table class="t">' + p.items.map(function (f) { return '<tr><th style="width:35%">' + esc(f) + '</th><td></td></tr>'; }).join('') + '</table>';
    } else if (p.type === 'letter') {
      h += p.items.map(function (f) { return '<div class="ln"><b style="min-width:60px">' + esc(f) + ':</b><i></i></div>' + (f === 'المضمون' ? '<div class="ln"><i></i></div><div class="ln"><i></i></div>' : ''); }).join('');
    }
    return h + '</div>';
  }
  function sheetHTML(o) {
    // o = {k, ws, lesson, goal, gi, li, meta}
    var M = o.meta, R = rng(hash('p' + o.ws.title + o.gi + o.li));
    var lvl = { 1: 'المستوى الأول', 2: 'المستوى الثاني', 3: 'المستوى الثالث' }[M.level] || '';
    var head = '<div class="hd"><div>المملكة العربية السعودية<br>وزارة التعليم<br>الإدارة العامة للتعليم بمحافظة جدة<br>متوسطة مكة المكرمة — برنامج يسير</div><img src="' + M.base + 'assets/plans/img/moe.jpg" alt="وزارة التعليم"><div class="l">' + (o.k === 'math' ? 'الرياضيات' : 'لغتي') + '<br>' + lvl + '<br>' + esc(M.termName(o.lesson.from)) + '</div></div>';
    var n = maxScore(o.ws);
    return '<section class="sheet">' + head +
      '<div class="ttl">ورقة عمل: ' + esc(o.ws.title) + '<small>الهدف القصير (' + (o.gi + 1) + ') — الخطة التعليمية (' + (o.gi + 1) + '-' + (o.li + 1) + ')</small></div>' +
      '<div class="info"><div>اسم الطالب: <b>' + esc(M.student) + '</b></div><div>الصف: <b>' + esc(M.grade || '') + '</b></div><div>التاريخ: <b>' + M.hijri(o.lesson.from) + '</b></div></div>' +
      '<div class="obj"><b style="color:#3F2E63">🎯 الهدف السلوكي:</b> ' + esc(o.lesson.beh || o.goal.text) + '</div>' +
      o.ws.parts.map(function (p) { return partHTML(p, R); }).join('') +
      '<div class="part" style="margin-bottom:0"><h3>📊 التقييم</h3><div class="eval"><div><span>☐</span>أتقن (80% فأكثر)</div><div><span>☐</span>أتقن جزئياً</div><div><span>☐</span>يحتاج إعادة تدريب</div><div><span>' + (n ? '___ / ' + n : '______') + '</span>الدرجة</div></div>' +
      '<div class="sg"><div>معلم البرنامج<br><b>' + esc(M.teacher) + '</b><i></i>التوقيع</div><div>مدير المدرسة<br><b>' + esc(M.principal) + '</b><i></i>التوقيع</div><div>ولي الأمر<br><b>&nbsp;</b><i></i>التوقيع</div></div></div></section>';
  }
  function printSheets(list, meta, title) {
    var w = window.open('', '_blank'); if (!w) { alert('يرجى السماح بالنوافذ المنبثقة للطباعة'); return; }
    w.document.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(title) + '</title><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap" rel="stylesheet"><style>' + CSS + '</style></head><body><div class="bar"><span>' + esc(title) + ' — ' + list.length + ' ورقة</span><button onclick="window.print()">🖨️ طباعة / حفظ PDF</button></div>' +
      list.map(function (o) { return sheetHTML({ k: o.k, ws: o.ws, lesson: o.lesson, goal: o.goal, gi: o.gi, li: o.li, meta: meta }); }).join('') + '</body></html>');
    w.document.close();
  }

  // ---------- النسخة الإلكترونية ----------
  function toQuestions(ws, R) {
    var qs = [];
    ws.parts.forEach(function (p) {
      var m = p.mode === 'ind' ? 1 : 0;
      if (p.type === 'passage') qs.push({ read: true, text: p.text, title: p.title, m: m });
      else if (p.type === 'mcq') p.items.forEach(function (it) { qs.push({ m: m, ask: it.q ? (p.ask || p.title) : (p.ask || p.title), big: it.q, html: it.html, pic: it.pic, opts: it.opts, a: it.a }); });
      else if (p.type === 'match') p.items.forEach(function (it, i) { var others = p.items.filter(function (y, j) { return j !== i; }).map(function (y) { return y.r; }); var o = shuffle(R, [it.r].concat(pick(R, others, Math.min(2, others.length)))); qs.push({ m: m, ask: p.ask || p.title, big: it.l, pic: it.li, opts: o, a: o.indexOf(it.r) }); });
      else if (p.type === 'order') p.items.forEach(function (it) { qs.push({ m: m, ask: p.title, order: it.words, accept: it.accept }); });
      else if (p.type === 'vert') p.items.forEach(function (it) { var w = [it.ans + 10, it.ans + 1, it.ans - 1].filter(function (x) { return x >= 0 && x !== it.ans; }); var o = shuffle(R, [String(it.ans)].concat(pick(R, w, 2).map(String))); qs.push({ m: m, ask: p.title, big: it.a + ' ' + it.op + ' ' + it.b + (it.c != null ? ' ' + it.op + ' ' + it.c : '') + ' = ؟', ltr: true, opts: o, a: o.indexOf(String(it.ans)) }); });
      else if (p.type === 'compare') p.items.forEach(function (x) { var va = String(x[0]).indexOf('/') > 0 ? eval(x[0]) : +x[0], vb = String(x[1]).indexOf('/') > 0 ? eval(x[1]) : +x[1]; var s = va > vb ? '>' : va < vb ? '<' : '='; qs.push({ m: m, ask: 'اختر الإشارة المناسبة', big: x[0] + ' ◯ ' + x[1], ltr: true, opts: ['>', '<', '='], a: ['>', '<', '='].indexOf(s) }); });
      else if (p.type === 'seq' && p.items[0]) qs.push({ m: m, ask: 'رتّب الأحداث: اضغط على الجمل بحسب حدوثها', order: shuffle(R, p.items[0].sents), accept: [p.items[0].sents.join(' ')], seq: true });
    });
    return qs;
  }
  var ACSS = '.wsx{position:fixed;inset:0;z-index:99999;background:rgba(30,20,50,.55);display:flex;align-items:center;justify-content:center;padding:10px;font-family:Cairo,Tahoma,sans-serif;direction:rtl}' +
    '.wsx .app{background:linear-gradient(180deg,#FFF9EC,#F3EEFB);border-radius:22px;padding:14px;width:100%;max-width:430px;max-height:96vh;overflow:auto;display:flex;flex-direction:column;position:relative;box-shadow:0 10px 30px rgba(0,0,0,.3)}' +
    '.wsx .top{display:flex;align-items:center;gap:10px}.wsx .pr{flex:1;height:12px;background:#E6DDF3;border-radius:999px;overflow:hidden}.wsx .pr i{display:block;height:100%;background:linear-gradient(90deg,#F59E0B,#16A34A);transition:width .4s}' +
    '.wsx .top span{font-weight:800;font-size:.85rem;color:#3F2E63}.wsx .x{border:0;background:#fff;border-radius:50%;width:34px;height:34px;font-size:1rem;cursor:pointer}' +
    '.wsx .goal{font-size:.75rem;color:#6E5F82;background:#fff;border-radius:10px;padding:6px 10px;margin:10px 0 4px;line-height:1.7}.wsx .mode{display:inline-block;font-size:.7rem;font-weight:800;border-radius:999px;padding:1px 10px;background:#E0F2FE;color:#075985}.wsx .mode.ind{background:#FCE7F3;color:#9D174D}' +
    '.wsx .qa{display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;padding:10px 0}.wsx .ask{font-size:1.08rem;font-weight:800;color:#2B2340}.wsx .big{font-size:1.7rem;font-weight:900;color:#3F2E63;background:#fff;border-radius:18px;padding:6px 22px;box-shadow:0 4px 12px rgba(0,0,0,.06)}' +
    '.wsx .pic svg{max-width:100%;animation:wsbob 2.4s ease-in-out infinite}@keyframes wsbob{50%{transform:translateY(-5px)}}' +
    '.wsx .opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}.wsx .opts.c3{grid-template-columns:1fr 1fr 1fr}.wsx .opts button{border:2.5px solid #E6DDF3;background:#fff;border-radius:16px;font:900 1.1rem Cairo,sans-serif;padding:12px 6px;color:#2B2340;cursor:pointer;min-height:58px;display:flex;flex-direction:column;align-items:center;gap:4px}' +
    '.wsx .opts button.ok{border-color:#16A34A;background:#E7F6EC;animation:wspop .4s}.wsx .opts button.no{border-color:#DC2626;background:#FDECEC;animation:wsshake .4s}@keyframes wspop{50%{transform:scale(1.08)}}@keyframes wsshake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}' +
    '.wsx .fb{min-height:28px;font-weight:800}.wsx .snd{border:0;background:transparent;color:#6B4C9A;font:700 .82rem Cairo,sans-serif;cursor:pointer;text-decoration:underline}' +
    '.wsx .tiles{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.wsx .tiles button{border:2px solid #8B5CF6;background:#F5F3FF;border-radius:12px;padding:8px 14px;font:800 1rem Cairo,sans-serif;cursor:pointer;min-height:44px}.wsx .tiles button:disabled{opacity:.25}' +
    '.wsx .built{min-height:52px;width:100%;border:2px dashed #CDBBEA;border-radius:12px;padding:8px;font-weight:800;font-size:1.05rem;background:#fff;line-height:1.9}' +
    '.wsx .pass{font-size:1.05rem;line-height:2.1;background:#fff;border-radius:14px;padding:12px;text-align:justify;font-weight:600}' +
    '.wsx .btn{background:#3F2E63;color:#fff;border:0;border-radius:12px;font:800 .95rem Cairo,sans-serif;padding:10px 20px;cursor:pointer;min-height:44px}.wsx .btn2{background:#fff;color:#3F2E63;border:1.5px solid #CDBBEA}' +
    '.wsx .end{text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center;padding:20px 0}.wsx .pct{font-size:3rem;font-weight:900;color:#16A34A}.wsx .st{font-size:2rem;letter-spacing:6px}' +
    '.wsx .cf{position:absolute;top:-10px;width:9px;height:14px;border-radius:2px;animation:wsfall 1.6s linear forwards}@keyframes wsfall{to{transform:translateY(700px) rotate(540deg);opacity:.2}}';
  function say(t) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>/g, '')); u.lang = 'ar-SA'; u.rate = .85; speechSynthesis.speak(u); } catch (e) {} }
  var HINTS = ['حاول مرة ثانية 💪', 'فكّر جيدًا وحاول من جديد 🤔', 'قريب! جرّب إجابة أخرى 🌟'];
  function runApp(ws, info, onDone) {
    if (!document.getElementById('wsx-css')) { var st = document.createElement('style'); st.id = 'wsx-css'; st.textContent = ACSS; document.head.appendChild(st); }
    var R = rng(hash('a' + ws.title + Date.now())), qs = toQuestions(ws, R), n = qs.filter(function (q) { return !q.read; }).length;
    var box = document.createElement('div'); box.className = 'wsx'; box.innerHTML = '<div class="app"></div>'; document.body.appendChild(box);
    var app = box.querySelector('.app'), S = { i: 0, score: 0, done: 0 };
    function close() { try { speechSynthesis.cancel(); } catch (e) {} box.remove(); }
    function top() { return '<div class="top"><button class="x" aria-label="إغلاق">✕</button><span>' + Math.min(S.done + 1, n) + '/' + n + '</span><div class="pr"><i style="width:' + (S.done / Math.max(1, n) * 100) + '%"></i></div><span>⭐ ' + S.score + '</span></div><div class="goal">🎯 ' + esc(info.goal || '') + '</div>'; }
    function next() { S.i++; render(); }
    function render() {
      var q = qs[S.i]; if (!q) return end();
      if (q.read) {
        app.innerHTML = top() + '<div class="qa"><div class="ask">📖 ' + esc(q.title) + '</div><div class="pass">' + esc(q.text) + '</div><div style="display:flex;gap:8px"><button class="btn btn2" data-s>🔊 استمع</button><button class="btn" data-n>✅ قرأت النص — إلى الأسئلة</button></div></div>';
        app.querySelector('[data-s]').onclick = function () { say(q.text); }; app.querySelector('[data-n]').onclick = function () { try { speechSynthesis.cancel(); } catch (e) {} next(); };
      } else if (q.order) {
        var built = [], tries = 0;
        app.innerHTML = top() + '<div class="qa"><span class="mode' + (q.m ? ' ind' : '') + '">' + (q.m ? 'باستقلالية' : 'بمساعدة') + '</span><div class="ask">' + esc(q.ask) + '</div><div class="built" id="wsb"></div><div class="tiles">' + q.order.map(function (w, i) { return '<button data-i="' + i + '">' + esc(w) + '</button>'; }).join('') + '</div><div class="fb" id="wsf"></div><div style="display:flex;gap:8px"><button class="btn btn2" data-u>↩ تراجع</button><button class="btn" data-c>✔ تحقّق</button></div></div>';
        var upd = function () { app.querySelector('#wsb').innerHTML = built.map(function (i) { return esc(q.order[i]); }).join(q.seq ? '<br>' : ' '); app.querySelectorAll('.tiles button').forEach(function (b) { b.disabled = built.indexOf(+b.dataset.i) >= 0; }); };
        app.querySelectorAll('.tiles button').forEach(function (b) { b.onclick = function () { built.push(+b.dataset.i); upd(); }; });
        app.querySelector('[data-u]').onclick = function () { built.pop(); upd(); };
        app.querySelector('[data-c]').onclick = function () {
          var s = built.map(function (i) { return q.order[i]; }).join(' '), f = app.querySelector('#wsf');
          if (built.length < q.order.length) { f.style.color = '#B45309'; f.textContent = 'استخدم كل البطاقات أولًا'; return; }
          if (q.accept.indexOf(s) >= 0) { if (!tries) S.score++; S.done++; f.style.color = '#16A34A'; f.textContent = 'أحسنت! 🌟'; say('أحسنت'); setTimeout(next, 1100); }
          else { tries++; f.style.color = '#DC2626'; f.textContent = HINTS[tries % 3]; built = []; upd(); if (tries >= 3) { f.textContent = 'الترتيب الصحيح: ' + q.accept[0]; S.done++; setTimeout(next, 2600); } }
        };
      } else {
        var tr = 0;
        app.innerHTML = top() + '<div class="qa"><span class="mode' + (q.m ? ' ind' : '') + '">' + (q.m ? 'باستقلالية' : 'بمساعدة') + '</span><div class="ask">' + esc(q.ask) + '</div>' + (q.big ? '<div class="big"' + (q.ltr ? ' dir="ltr"' : '') + '>' + (q.html ? q.big : esc(q.big)) + '</div>' : '') + (q.pic ? '<div class="pic">' + PIC(q.pic, 110) + '</div>' : '') +
          '<div class="opts' + (q.opts.length === 3 && q.opts.join('').length < 18 ? ' c3' : '') + '">' + q.opts.map(function (o, j) { return '<button data-j="' + j + '">' + esc(o) + '</button>'; }).join('') + '</div><div class="fb" id="wsf"></div><button class="snd" data-s>🔊 اسمع السؤال</button></div>';
        app.querySelector('[data-s]').onclick = function () { say(q.ask + ' ' + (q.big || '')); };
        app.querySelectorAll('.opts button').forEach(function (b) { b.onclick = function () {
          var j = +b.dataset.j, f = app.querySelector('#wsf');
          if (j === q.a) { b.classList.add('ok'); if (!tr) S.score++; S.done++; f.style.color = '#16A34A'; f.textContent = ['أحسنت! 🌟', 'ممتاز! 👏', 'رائع! 🎉'][S.i % 3]; say('أحسنت'); app.querySelectorAll('.opts button').forEach(function (x) { x.disabled = true; }); setTimeout(next, 1100); }
          else { b.classList.add('no'); tr++; f.style.color = '#DC2626'; f.textContent = '💡 ' + HINTS[tr % 3]; setTimeout(function () { b.classList.remove('no'); }, 500); if (tr >= 3) { app.querySelectorAll('.opts button')[q.a].classList.add('ok'); S.done++; app.querySelectorAll('.opts button').forEach(function (x) { x.disabled = true; }); setTimeout(next, 1600); } }
        }; });
      }
      app.querySelector('.x').onclick = close;
    }
    function end() {
      var p = n ? Math.round(S.score / n * 100) : 0, st = p >= 80 ? 3 : p >= 60 ? 2 : 1;
      app.innerHTML = '<div class="end"><div style="font-size:2.4rem">' + (p >= 80 ? '🏆' : '💪') + '</div><div class="pct">' + p + '%</div><div class="st">' + '⭐'.repeat(st) + '☆'.repeat(3 - st) + '</div><div style="font-weight:800">' + (p >= 80 ? 'أتقنت المهارة! ممتاز' : 'تحتاج تدريبًا أكثر — حاول مرة ثانية') + '</div><div id="wss" style="font-size:.82rem;color:#6E5F82">⏳ جارٍ حفظ النتيجة...</div><div style="display:flex;gap:8px"><button class="btn btn2" data-a>🔁 إعادة</button><button class="btn" data-c>إنهاء</button></div></div>';
      if (p >= 80) for (var i = 0; i < 40; i++) { var c = document.createElement('i'); c.className = 'cf'; c.style.left = Math.random() * 100 + '%'; c.style.background = ['#F59E0B', '#8B5CF6', '#16A34A', '#EC4899', '#38BDF8'][i % 5]; c.style.animationDelay = Math.random() * .6 + 's'; app.appendChild(c); }
      app.querySelector('[data-a]').onclick = function () { S = { i: 0, score: 0, done: 0 }; render(); };
      app.querySelector('[data-c]').onclick = close;
      var res = { score: S.score, n: n, pct: p, date: new Date().toISOString(), by: info.by || '' };
      Promise.resolve(onDone ? onDone(res) : true).then(function (ok) { var e = app.querySelector('#wss'); if (e) e.textContent = ok === false ? '⚠️ تعذّر حفظ النتيجة' : '✅ حُفظت النتيجة في ملف الطالب'; });
    }
    render();
  }

  // ---------- محرر ورقة العمل (نصي بسيط) ----------
  var HELP = {
    mcq: 'كل سطر سؤال: [صورة اختيارية] السؤال | خيار صحيح* | خيار | خيار',
    match: 'كل سطر: الكلمة = الإجابة (ويمكن إضافة صورة: [صورة] الكلمة = الإجابة)',
    lines: 'كل سطر: نص السؤال (ويمكن [صورة] في أوله)',
    copy: 'كل سطر: سطر يُنسخ', passage: 'نص القراءة', order: 'كل سطر: الجملة بترتيبها الصحيح (ترتيبات أخرى مقبولة بعد ||)',
    vert: 'كل سطر: 34 + 25 أو 67 - 12 أو 6 × 4', compare: 'كل سطر: العدد الأول , العدد الثاني', table: 'السطر الأول: الأعمدة مفصولة بـ | ، ثم كل سطر صف',
    clocks: 'كل سطر: وقت مثل 3:15', seq: 'كل سطر: جملة بالترتيب الصحيح', form: 'كل سطر: خانة', letter: 'كل سطر: جزء من الرسالة'
  };
  function partToText(p) {
    if (p.type === 'mcq') return p.items.map(function (it) { return (it.pic ? '[' + it.pic + '] ' : '') + String(it.q || '').replace(/<[^>]+>/g, '') + ' | ' + it.opts.map(function (o, j) { return o + (j === it.a ? '*' : ''); }).join(' | '); }).join('\n');
    if (p.type === 'match') return p.items.map(function (it) { return (it.li ? '[' + it.li + '] ' : '') + it.l + ' = ' + it.r; }).join('\n');
    if (p.type === 'lines') return p.items.map(function (it) { return (it.pic ? '[' + it.pic + '] ' : '') + String(it.q || '').replace(/<[^>]+>/g, ''); }).join('\n');
    if (p.type === 'copy' || p.type === 'clocks' || p.type === 'form' || p.type === 'letter') return p.items.join('\n');
    if (p.type === 'passage') return p.text || '';
    if (p.type === 'order') return p.items.map(function (it) { return it.accept.join(' || '); }).join('\n');
    if (p.type === 'vert') return p.items.map(function (it) { return it.a + ' ' + it.op + ' ' + it.b + (it.c != null ? ' ' + it.op + ' ' + it.c : ''); }).join('\n');
    if (p.type === 'compare') return p.items.map(function (x) { return x[0] + ' , ' + x[1]; }).join('\n');
    if (p.type === 'table') return [p.cols.join(' | ')].concat(p.rows.map(function (r) { return r.join(' | '); })).join('\n');
    if (p.type === 'seq') return (p.items[0] ? p.items[0].sents : []).join('\n');
    return '';
  }
  function textToPart(p, txt) {
    var L = String(txt || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean), q = JSON.parse(JSON.stringify(p)), R = rng(hash(txt));
    var picOf = function (s) { var m = s.match(/^\[([^\]]+)\]\s*/); return m ? [m[1], s.slice(m[0].length)] : ['', s]; };
    if (p.type === 'mcq') q.items = L.map(function (s) { var x = picOf(s), f = x[1].split('|').map(function (y) { return y.trim(); }), opts = f.slice(1).filter(Boolean), a = opts.findIndex(function (o) { return /\*$/.test(o); }); opts = opts.map(function (o) { return o.replace(/\*$/, '').trim(); }); return { q: f[0], opts: opts, a: a < 0 ? 0 : a, pic: x[0], html: false }; });
    else if (p.type === 'match') q.items = L.map(function (s) { var x = picOf(s), f = x[1].split('='); return { l: (f[0] || '').trim(), li: x[0], r: (f[1] || '').trim(), ri: '' }; });
    else if (p.type === 'lines') q.items = L.map(function (s) { var x = picOf(s); return { q: x[1], pic: x[0] }; });
    else if (p.type === 'copy' || p.type === 'clocks' || p.type === 'form' || p.type === 'letter') q.items = L;
    else if (p.type === 'passage') q.text = L.join(' ');
    else if (p.type === 'order') q.items = L.map(function (s) { var acc = s.split('||').map(function (y) { return y.trim(); }).filter(Boolean); return { words: shuffle(R, acc[0].split(/\s+/)), accept: acc, num: p.items[0] && p.items[0].num }; });
    else if (p.type === 'vert') q.items = L.map(function (s) { var m = s.replace(/x/g, '×').match(/(\d+)\s*([+\-×])\s*(\d+)(?:\s*[+]\s*(\d+))?/); if (!m) return null; var a = +m[1], b = +m[3], c = m[4] != null ? +m[4] : null; return { a: a, b: b, c: c, op: m[2], ans: m[2] === '+' ? a + b + (c || 0) : m[2] === '-' ? a - b : a * b }; }).filter(Boolean);
    else if (p.type === 'compare') q.items = L.map(function (s) { var f = s.split(/[,،]/); return [(f[0] || '').trim(), (f[1] || '').trim()]; });
    else if (p.type === 'table') { q.cols = (L[0] || '').split('|').map(function (y) { return y.trim(); }); q.rows = L.slice(1).map(function (s) { return s.split('|').map(function (y) { return y.trim(); }); }); }
    else if (p.type === 'seq') { q.items = [{ sents: L }]; q.shuffled = shuffle(R, L); }
    return q;
  }

  window.WS = { forLesson: forLesson, printSheets: printSheets, sheetHTML: sheetHTML, runApp: runApp, PIC: PIC, words: words, partToText: partToText, textToPart: textToPart, HELP: HELP, maxScore: maxScore, toQuestions: toQuestions };
})();
