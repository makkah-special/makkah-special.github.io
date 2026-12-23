/* محتوى اختبارات تحديد المستوى الإلكترونية (مأخوذ من النماذج الورقية لبرنامج يسير)
   skill = رقم المهارة في نموذج النتيجة (يبدأ من 0) */
(function () {
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var ar = function (n) { return String(n).replace(/\d/g, function (d) { return AR[d]; }); };
  var R = function (e, n, size) { var s = ''; for (var i = 0; i < n; i++) s += e; return size ? '<span style="font-size:' + size + '">' + s + '</span>' : s; };
  var big = function (e) { return '<span style="font-size:2.8rem">' + e + '</span>'; };
  var small = function (e) { return '<span style="font-size:1.3rem">' + e + '</span>'; };
  var SH = {
    tri: '<svg width="90" height="80" viewBox="0 0 90 80"><polygon points="45,6 84,74 6,74" fill="#c7dbf3" stroke="#5b7fb0" stroke-width="3"/></svg>',
    sq: '<svg width="80" height="80" viewBox="0 0 80 80"><rect x="8" y="8" width="64" height="64" fill="#f3d9d9" stroke="#b06060" stroke-width="3"/></svg>',
    circ: '<svg width="80" height="80" viewBox="0 0 80 80"><circle cx="40" cy="40" r="32" fill="#c7d9f3" stroke="#4a6fa8" stroke-width="3"/></svg>',
    rect: '<svg width="110" height="70" viewBox="0 0 110 70"><rect x="6" y="10" width="98" height="50" fill="#fbd8b8" stroke="#b07a40" stroke-width="3"/></svg>'
  };
  // قطع العشرات والآحاد
  function blocks(t, o) {
    var w = t * 18 + 40 + Math.ceil(o / 5) * 18, s = '<svg width="' + w + '" height="120" viewBox="0 0 ' + w + ' 120">';
    for (var i = 0; i < t; i++) { for (var j = 0; j < 10; j++) s += '<rect x="' + (w - 18 - i * 18) + '" y="' + (6 + j * 11) + '" width="13" height="10" fill="#7cc576" stroke="#2f7a2c"/>'; }
    for (var k = 0; k < o; k++) s += '<rect x="' + (8 + Math.floor(k / 5) * 18) + '" y="' + (60 + (k % 5) * 11) + '" width="10" height="9" fill="#7cc576" stroke="#2f7a2c"/>';
    return s + '</svg><div style="font-size:.9rem;color:#6E5F82">العشرات ← &nbsp;&nbsp;&nbsp; → الآحاد</div>';
  }
  function hundred(mark) {
    var s = '<table style="border-collapse:collapse;margin:auto;font-size:1rem;direction:rtl">';
    for (var r = 0; r < 10; r++) { s += '<tr>'; for (var c = 1; c <= 10; c++) { var n = r * 10 + c; s += '<td style="border:1px solid #333;width:34px;height:28px;text-align:center;font-weight:700;' + (mark && mark.indexOf(n) >= 0 ? 'background:#FFE9A8' : '') + '">' + ar(n) + '</td>'; } s += '</tr>'; }
    return s + '</table>';
  }
  var CMP = ['>', '<', '='];
  var NAMES = ['مثلث', 'مربع', 'دائرة', 'مستطيل'];


  // كسر: دائرة مقسومة n أجزاء، المظلل k
  function pie(n, k, sz) {
    sz = sz || 90; var r = sz / 2 - 4, c = sz / 2, s = '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 ' + sz + ' ' + sz + '">';
    for (var i = 0; i < n; i++) {
      var a1 = (i / n) * 2 * Math.PI - Math.PI / 2, a2 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
      var x1 = c + r * Math.cos(a1), y1 = c + r * Math.sin(a1), x2 = c + r * Math.cos(a2), y2 = c + r * Math.sin(a2);
      s += '<path d="M' + c + ',' + c + ' L' + x1.toFixed(1) + ',' + y1.toFixed(1) + ' A' + r + ',' + r + ' 0 ' + (n === 1 ? 1 : 0) + ',1 ' + x2.toFixed(1) + ',' + y2.toFixed(1) + ' Z" fill="' + (i < k ? '#8fb3e0' : '#fff') + '" stroke="#333" stroke-width="2"/>';
    }
    return s + '</svg>';
  }
  function bar(n, k) {
    var w = n * 30 + 4, s = '<svg width="' + w + '" height="54" viewBox="0 0 ' + w + ' 54">';
    for (var i = 0; i < n; i++) s += '<rect x="' + (w - 32 - i * 30) + '" y="4" width="30" height="46" fill="' + (i < k ? '#9bd27f' : '#fff') + '" stroke="#333" stroke-width="2"/>';
    return s + '</svg>';
  }
  function clock(h, m) {
    var s = '<svg width="130" height="130" viewBox="0 0 130 130"><circle cx="65" cy="65" r="58" fill="#fff" stroke="#5aa9e6" stroke-width="7"/>';
    for (var i = 1; i <= 12; i++) { var a = i * Math.PI / 6 - Math.PI / 2; s += '<text x="' + (65 + 44 * Math.cos(a)).toFixed(1) + '" y="' + (69 + 44 * Math.sin(a)).toFixed(1) + '" font-size="12" text-anchor="middle" font-family="Tahoma" fill="#333">' + ar(i) + '</text>'; }
    var ma = m * Math.PI / 30 - Math.PI / 2, ha = ((h % 12) + m / 60) * Math.PI / 6 - Math.PI / 2;
    s += '<line x1="65" y1="65" x2="' + (65 + 40 * Math.cos(ma)).toFixed(1) + '" y2="' + (65 + 40 * Math.sin(ma)).toFixed(1) + '" stroke="#222" stroke-width="3" stroke-linecap="round"/>';
    s += '<line x1="65" y1="65" x2="' + (65 + 26 * Math.cos(ha)).toFixed(1) + '" y2="' + (65 + 26 * Math.sin(ha)).toFixed(1) + '" stroke="#222" stroke-width="5" stroke-linecap="round"/><circle cx="65" cy="65" r="4" fill="#222"/></svg>';
    return s;
  }
  var tm = function (h, m) { return ar(h) + ':' + ar(m < 10 ? '0' + m : m); };
  var SOL = {
    cyl: '<svg width="70" height="90" viewBox="0 0 70 90"><ellipse cx="35" cy="14" rx="28" ry="9" fill="#f6d1d1" stroke="#a55" stroke-width="2"/><path d="M7,14 V76 A28,9 0 0 0 63,76 V14" fill="#f6d1d1" stroke="#a55" stroke-width="2"/></svg>',
    cone: '<svg width="70" height="90" viewBox="0 0 70 90"><path d="M35,6 L64,76 A29,9 0 0 1 6,76 Z" fill="#f4a259" stroke="#a85d1e" stroke-width="2"/></svg>',
    cube: '<svg width="80" height="80" viewBox="0 0 80 80"><path d="M10,25 L30,8 H72 V52 L52,70 H10 Z" fill="#cfe3c4" stroke="#4d7a3a" stroke-width="2"/><path d="M10,25 H52 V70 M52,25 L72,8" fill="none" stroke="#4d7a3a" stroke-width="2"/></svg>',
    cuboid: '<svg width="110" height="70" viewBox="0 0 110 70"><path d="M6,22 L26,6 H104 V44 L84,62 H6 Z" fill="#cfe7f2" stroke="#3a7a95" stroke-width="2"/><path d="M6,22 H84 V62 M84,22 L104,6" fill="none" stroke="#3a7a95" stroke-width="2"/></svg>',
    pyr: '<svg width="90" height="80" viewBox="0 0 90 80"><path d="M45,6 L84,60 L60,74 L6,66 Z" fill="#a8d38b" stroke="#4d7a3a" stroke-width="2"/><path d="M45,6 L60,74" stroke="#4d7a3a" stroke-width="2"/></svg>',
    hex: '<svg width="90" height="80" viewBox="0 0 90 80"><polygon points="24,6 66,6 86,40 66,74 24,74 4,40" fill="#cdeb9a" stroke="#5a7a2a" stroke-width="2"/></svg>',
    trap: '<svg width="100" height="70" viewBox="0 0 100 70"><polygon points="26,8 74,8 94,62 6,62" fill="#f9c39b" stroke="#a8673a" stroke-width="2"/></svg>',
    para: '<svg width="100" height="60" viewBox="0 0 100 60"><polygon points="28,8 94,8 72,52 6,52" fill="#d4e2f7" stroke="#4a6fa8" stroke-width="2"/></svg>'
  };
  var lab = function (svg, t) { return svg + '<br><small style="font-size:.8rem">' + t + '</small>'; };
  var cmpRow = function (a, b) { return { label: ar(a) + ' ◯ ' + ar(b), choices: CMP, answer: a > b ? '>' : a < b ? '<' : '=' }; };
  var ordAsc = function (nums) { var sorted = nums.slice().sort(function (x, y) { return x - y; }); return { tokens: nums.map(ar), answer: sorted.map(function (v) { return nums.indexOf(v); }) }; };
  var ordDesc = function (nums) { var o = ordAsc(nums); o.answer = o.answer.slice().reverse(); return o; };
  var calc = function (pairs, op) { return pairs.map(function (p) { var r = op === '+' ? p.reduce(function (a, b) { return a + b; }, 0) : op === '−' ? p[0] - p[1] : op === '×' ? p[0] * p[1] : p[0] / p[1]; return { label: p.map(ar).join(' ' + op + ' ') + ' =', answer: String(r) }; }); };

  var T = {};

  // ========== الرياضيات — اختبار المستوى الأول ==========
  T['math-1'] = { title: 'اختبار تحديد المستوى — الرياضيات · المستوى الأول', items: [
    // 0 تصنيف الأشياء
    { skill: 0, type: 'choice', q: 'اختر الشيء الذي له نفس صفة المجموعة:', vis: R('🧁', 3), options: ['🍰', '🧁', '🎂'], answer: 1 },
    { skill: 0, type: 'choice', q: 'اختر الشيء الذي له نفس صفة المجموعة:', vis: '⚽🏀🏐', options: ['🎾', '🍎', '🚗'], answer: 0 },
    { skill: 0, type: 'choice', multi: true, q: 'اختر كل الطائرات الكبيرة:', options: [big('✈️'), small('✈️'), big('🌼'), big('✈️'), small('🌼'), small('✈️')], answer: [0, 3] },
    { skill: 0, type: 'choice', multi: true, q: 'اختر كل الورود الصغيرة:', options: [big('🌼'), small('🌼'), big('✈️'), small('🌼'), big('🌼'), small('✈️')], answer: [1, 3] },
    // 1 الأنماط
    { skill: 1, type: 'choice', q: 'ما الشكل التالي في النمط؟', vis: '🍊🍊🍎🍊🍊🍎🍊🍊🍎 ؟', options: ['🍊', '🍎'], answer: 0 },
    { skill: 1, type: 'choice', q: 'ما الشكل التالي في النمط؟', vis: '🧃☕☕🧃☕☕🧃☕☕ ؟', options: ['☕', '🧃'], answer: 1 },
    { skill: 1, type: 'inputs', q: 'أكمل النمط باختيار اللون المناسب:', vis: '🟢🩷🩷 🟢🩷🩷 ؟ ؟ ؟', blanks: [{ label: 'الأول', choices: ['🟢', '🩷'], answer: '🟢' }, { label: 'الثاني', choices: ['🟢', '🩷'], answer: '🩷' }, { label: 'الثالث', choices: ['🟢', '🩷'], answer: '🩷' }] },
    { skill: 1, type: 'choice', q: 'ما الشكل التالي في النمط؟', vis: '🔺🔵🔺🔵🔺 ؟', options: ['🔺', '🔵'], answer: 1 },
    // 2 الأعداد ضمن 20
    { skill: 2, type: 'inputs', q: 'عُدّ الأشياء، ثم اكتب العدد:', blanks: [{ label: R('🍭', 8), answer: '8' }, { label: R('🎒', 11), answer: '11' }] },
    { skill: 2, type: 'teacher', q: 'اقرأ الأعداد التالية:', items: [ar(6), ar(13), ar(17), ar(10)] },
    { skill: 2, type: 'inputs', q: 'اكتب الأعداد التالية بالأرقام:', blanks: [{ label: 'أربعة', answer: '4' }, { label: 'اثنا عشر', answer: '12' }, { label: 'تسعة', answer: '9' }, { label: 'عشرون', answer: '20' }] },
    // 3 المقارنة ضمن 20
    { skill: 3, type: 'choice', q: 'عُدّ كل مجموعة، ثم اختر المجموعة الأقل:', options: [R('🍓', 11), R('🍋', 9)], answer: 1 },
    { skill: 3, type: 'choice', q: 'هل المجموعتان متساويتان؟', vis: R('🧢', 6) + '<br>' + R('👒', 6), options: ['نعم، متساويتان', 'لا'], answer: 0 },
    { skill: 3, type: 'inputs', q: 'اكتب العدد الناقص على خط الأعداد:', blanks: [{ label: ar(18) + ' ، ـــ ، ' + ar(20), answer: '19' }, { label: ar(14) + ' ، ' + ar(15) + ' ، ـــ', answer: '16' }, { label: ar(1) + ' ، ' + ar(2) + ' ، ـــ', answer: '3' }, { label: ar(9) + ' ، ـــ ، ' + ar(11), answer: '10' }] },
    // 4 الأعداد الترتيبية (العدّ من اليمين)
    { skill: 4, type: 'choice', q: 'اختر الكمثرى <b>الثالثة</b> (نبدأ العدّ من اليمين):', row: true, options: Array(10).fill('🍐'), answer: 2 },
    { skill: 4, type: 'choice', q: 'اختر المفتاح <b>السابع</b> (نبدأ العدّ من اليمين):', row: true, options: Array(10).fill('🔑'), answer: 6 },
    { skill: 4, type: 'choice', q: 'اختر السيارة <b>العاشرة</b> (نبدأ العدّ من اليمين):', row: true, options: Array(10).fill('🚙'), answer: 9 },
    { skill: 4, type: 'choice', q: 'اختر الكرسي <b>الأول</b> (نبدأ العدّ من اليمين):', row: true, options: Array(10).fill('🪑'), answer: 0 },
    // 5 الأعداد ضمن 100
    { skill: 5, type: 'inputs', q: 'اكتب عدد الآحاد والعشرات، ثم اكتب العدد:', vis: blocks(6, 7), blanks: [{ label: 'الآحاد', answer: '7' }, { label: 'العشرات', answer: '6' }, { label: 'العدد', answer: '67' }] },
    { skill: 5, type: 'inputs', q: 'اكتب الأعداد التالية بالأرقام:', blanks: [{ label: 'سبعة وثلاثون', answer: '37' }, { label: 'واحد وتسعون', answer: '91' }, { label: 'اثنان وسبعون', answer: '72' }, { label: 'خمسة وعشرون', answer: '25' }] },
    { skill: 5, type: 'teacher', q: 'اقرأ الأعداد التالية:', items: [ar(74), ar(52), ar(23), ar(48), ar(69)] },
    // 6 المقارنة ضمن 100
    { skill: 6, type: 'inputs', q: 'اختر الإشارة المناسبة ( &gt; أو &lt; أو = ):', blanks: [{ label: ar(45) + ' ◯ ' + ar(38), choices: CMP, answer: '>' }, { label: ar(93) + ' ◯ ' + ar(93), choices: CMP, answer: '=' }, { label: ar(37) + ' ◯ ' + ar(38), choices: CMP, answer: '<' }, { label: ar(51) + ' ◯ ' + ar(80), choices: CMP, answer: '<' }, { label: ar(86) + ' ◯ ' + ar(68), choices: CMP, answer: '>' }] },
    { skill: 6, type: 'inputs', q: 'اكتب العدد المناسب حسب ترتيبه:', blanks: [{ label: ar(57) + ' ، ـــ ، ' + ar(59), answer: '58' }, { label: ar(66) + ' ، ـــ', answer: '67' }, { label: ar(68) + ' ، ـــ ، ' + ar(70), answer: '69' }, { label: ar(55) + ' ، ـــ', answer: '56' }, { label: ar(60) + ' ، ـــ', answer: '61' }] },
    // 7 الجمع إلى صفر وطرح الصفر أو الكل
    { skill: 7, type: 'inputs', q: 'أوجد ناتج الجمع:', blanks: [[4, 0], [3, 0], [5, 0], [10, 0], [7, 0]].map(function (p) { return { label: ar(p[0]) + ' + ' + ar(p[1]) + ' =', answer: String(p[0] + p[1]) }; }) },
    { skill: 7, type: 'inputs', q: 'أوجد ناتج الطرح:', blanks: [[8, 0], [4, 4], [5, 5], [10, 0], [6, 0]].map(function (p) { return { label: ar(p[0]) + ' − ' + ar(p[1]) + ' =', answer: String(p[0] - p[1]) }; }) },
    // 8 الجمع ضمن 12
    { skill: 8, type: 'inputs', q: 'أوجد ناتج الجمع:', blanks: [[3, 6], [8, 1], [9, 3], [1, 5]].map(function (p) { return { label: ar(p[0]) + ' + ' + ar(p[1]) + ' =', answer: String(p[0] + p[1]) }; }) },
    // 9 الطرح ضمن 12
    { skill: 9, type: 'inputs', q: 'أوجد ناتج الطرح:', blanks: [[11, 5], [9, 1], [8, 3], [7, 4]].map(function (p) { return { label: ar(p[0]) + ' − ' + ar(p[1]) + ' =', answer: String(p[0] - p[1]) }; }) },
    // 10 المسائل
    { skill: 10, type: 'inputs', q: 'حُلّ المسائل التالية:', blanks: [
      { label: 'لدى خالد ٤ أقلام، ولدى محمد ٣ أقلام. كم عدد أقلام الاثنين معاً؟', answer: '7' },
      { label: 'مع أسماء ٩ ريالات، أعطت أختها ٦ ريالات. كم ريالاً بقي معها؟', answer: '3' },
      { label: 'في الصندوق ٥ كرات، وأضفنا كرتين. كم كرة في الصندوق الآن؟', answer: '7' }] },
    // 11 مقارنة الأشياء (اضغط بالترتيب)
    { skill: 11, type: 'order', q: 'رتّب الأشياء <b>من الأثقل إلى الأخف</b> (اضغط عليها بالترتيب):', tokens: ['🚲', '✈️', '🚗'], answer: [1, 2, 0] },
    { skill: 11, type: 'order', q: 'رتّب الأشياء <b>من الأقل سعة إلى الأكبر سعة</b>:', tokens: ['🫖<br><small style="font-size:.8rem">إبريق</small>', '🥛<br><small style="font-size:.8rem">كأس</small>', '🛢️<br><small style="font-size:.8rem">قارورة كبيرة</small>'], answer: [1, 0, 2] },
    { skill: 11, type: 'order', q: 'رتّب الأشياء <b>من الأطول إلى الأقصر</b>:', tokens: ['📌<br><small style="font-size:.8rem">دبوس</small>', '🩼<br><small style="font-size:.8rem">عكاز</small>', '🥄<br><small style="font-size:.8rem">ملعقة</small>'], answer: [1, 2, 0] },
    // 12 تصنيف المجسمات
    { skill: 12, type: 'choice', multi: true, q: 'اختر المجسمات التي <b>تتدحرج</b>:', options: ['⚽<br><small style="font-size:.8rem">كرة</small>', '📦<br><small style="font-size:.8rem">صندوق</small>', '🥫<br><small style="font-size:.8rem">علبة أسطوانية</small>', '🧊<br><small style="font-size:.8rem">مكعب</small>'], answer: [0, 2] },
    { skill: 12, type: 'choice', multi: true, q: 'اختر المجسمات التي <b>تتراص</b> (يوضع بعضها فوق بعض):', options: ['🧊<br><small style="font-size:.8rem">مكعب</small>', '⚽<br><small style="font-size:.8rem">كرة</small>', '🥫<br><small style="font-size:.8rem">علبة أسطوانية</small>', '🏐<br><small style="font-size:.8rem">كرة طائرة</small>'], answer: [0, 2] },
    { skill: 12, type: 'choice', multi: true, q: 'اختر المجسمات التي <b>تنزلق</b>:', options: ['📦<br><small style="font-size:.8rem">صندوق</small>', '⚽<br><small style="font-size:.8rem">كرة</small>', '🧊<br><small style="font-size:.8rem">مكعب</small>', '🏀<br><small style="font-size:.8rem">كرة سلة</small>'], answer: [0, 2] },
    // 13 الأشكال المستوية
    { skill: 13, type: 'inputs', q: 'تعرّف على الشكل، ثم اكتب عدد الأضلاع والرؤوس:', blanks: [
      { label: SH.tri + ' الاسم', choices: NAMES, answer: 'مثلث' }, { label: 'المثلث: عدد الأضلاع', answer: '3' }, { label: 'المثلث: عدد الرؤوس', answer: '3' },
      { label: SH.sq + ' الاسم', choices: NAMES, answer: 'مربع' }, { label: 'المربع: عدد الأضلاع', answer: '4' }, { label: 'المربع: عدد الرؤوس', answer: '4' },
      { label: SH.circ + ' الاسم', choices: NAMES, answer: 'دائرة' }, { label: 'الدائرة: عدد الأضلاع', answer: '0' }, { label: 'الدائرة: عدد الرؤوس', answer: '0' },
      { label: SH.rect + ' الاسم', choices: NAMES, answer: 'مستطيل' }, { label: 'المستطيل: عدد الأضلاع', answer: '4' }, { label: 'المستطيل: عدد الرؤوس', answer: '4' }] },
    // 14 لوحة المئة
    { skill: 14, type: 'teacher', q: 'استخدم لوحة المئة: عُدّ من ٥٧ حتى ٦٣ وأشر إلى كل عدد عند قراءته.', vis: hundred([57, 58, 59, 60, 61, 62, 63]), hint: 'اضغط على كل عدد قرأه الطالب وأشار إليه صحيحاً.', items: [57, 58, 59, 60, 61, 62, 63].map(ar) },
    { skill: 14, type: 'teacher', q: 'عُدّ من ٩٤ حتى ١٠٠ وأشر إلى كل عدد عند قراءته.', vis: hundred([94, 95, 96, 97, 98, 99, 100]), hint: 'اضغط على كل عدد قرأه الطالب وأشار إليه صحيحاً.', items: [94, 95, 96, 97, 98, 99, 100].map(ar) },
    { skill: 14, type: 'order', q: 'رتّب الأعداد من الأصغر إلى الأكبر:', tokens: [ar(43), ar(41), ar(14)], answer: [2, 1, 0] },
    { skill: 14, type: 'order', q: 'رتّب الأعداد من الأصغر إلى الأكبر:', tokens: [ar(80), ar(57), ar(19)], answer: [2, 1, 0] }
  ] };


  // ========== الرياضيات — اختبار المستوى الثاني ==========
  var PV = ['آحاد', 'عشرات', 'مئات'];
  T['math-2'] = { title: 'اختبار تحديد المستوى — الرياضيات · المستوى الثاني', items: [
    { skill: 0, type: 'inputs', q: 'اختر القيمة المنزلية للرقم الذي تحته خط:', blanks: [
      { label: ar(9) + '<u style="text-decoration-thickness:3px">' + ar(4) + '</u>' + ar(7), choices: [ar(4), ar(40), ar(400)], answer: ar(40) },
      { label: ar(23) + '<u style="text-decoration-thickness:3px">' + ar(6) + '</u>', choices: [ar(6), ar(60), ar(600)], answer: ar(6) },
      { label: '<u style="text-decoration-thickness:3px">' + ar(8) + '</u>' + ar(54), choices: [ar(8), ar(80), ar(800)], answer: ar(800) }] },
    { skill: 0, type: 'inputs', q: 'اكتب الصورة التحليلية للعدد (مئات + عشرات + آحاد):', blanks: [
      { label: 'العدد ' + ar(368) + ': المئات', answer: '300' }, { label: 'العشرات', answer: '60' }, { label: 'الآحاد', answer: '8' },
      { label: 'العدد ' + ar(912) + ': المئات', answer: '900' }, { label: 'العشرات', answer: '10' }, { label: 'الآحاد', answer: '2' },
      { label: 'العدد ' + ar(540) + ': المئات', answer: '500' }, { label: 'العشرات', answer: '40' }, { label: 'الآحاد', answer: '0' }] },
    { skill: 1, type: 'teacher', q: 'اقرأ الأعداد التالية:', items: [835, 147, 261, 704, 970, 914].map(ar) },
    { skill: 1, type: 'inputs', q: 'اكتب الأعداد التالية بالأرقام:', blanks: [{ label: 'ثلاثمئة وسبعة وعشرون', answer: '327' }, { label: 'تسعمئة وأربعة', answer: '904' }, { label: 'ثمانمئة وخمسة عشر', answer: '815' }, { label: 'ألف', answer: '1000' }] },
    { skill: 2, type: 'inputs', q: 'قارن بين العددين، واختر الإشارة المناسبة ( &gt; أو &lt; أو = ):', blanks: [cmpRow(568, 468), cmpRow(299, 900), cmpRow(100, 1000), cmpRow(834, 834), cmpRow(750, 705), cmpRow(613, 411)] },
    Object.assign({ skill: 3, type: 'order', q: 'رتّب الأعداد <b>من الأصغر إلى الأكبر</b>:' }, ordAsc([459, 792, 630])),
    Object.assign({ skill: 3, type: 'order', q: 'رتّب الأعداد <b>من الأصغر إلى الأكبر</b>:' }, ordAsc([718, 817, 178])),
    Object.assign({ skill: 3, type: 'order', q: 'رتّب الأعداد <b>من الأكبر إلى الأصغر</b>:' }, ordDesc([592, 910, 709])),
    Object.assign({ skill: 3, type: 'order', q: 'رتّب الأعداد <b>من الأكبر إلى الأصغر</b>:' }, ordDesc([163, 316, 613])),
    { skill: 4, type: 'inputs', q: 'استخدم لوحة المئة وأكمل العدّ القفزي:', vis: hundred(), blanks: [
      { label: 'ثلاثة ثلاثة: ' + [13, 16, 19].map(ar).join(' ، ') + ' ، ـــ', answer: '22' }, { label: '… ، ' + ar(22) + ' ، ـــ', answer: '25' }, { label: '… ، ' + ar(25) + ' ، ـــ', answer: '28' },
      { label: 'خمسة خمسة: ' + [65, 70].map(ar).join(' ، ') + ' ، ـــ', answer: '75' }, { label: '… ، ' + ar(80) + ' ، ـــ', answer: '85' }, { label: '… ، ' + ar(85) + ' ، ـــ', answer: '90' }] },
    { skill: 5, type: 'inputs', q: 'أكمل الحقائق المترابطة للأعداد ( ٥ ، ٦ ، ١١ ):', blanks: [
      { label: ar(5) + ' + ' + ar(6) + ' =', answer: '11' }, { label: ar(6) + ' + ' + ar(5) + ' =', answer: '11' }, { label: ar(11) + ' − ' + ar(6) + ' =', answer: '5' }, { label: ar(11) + ' − ' + ar(5) + ' =', answer: '6' }] },
    { skill: 5, type: 'inputs', q: 'أكمل الحقائق المترابطة للأعداد ( ٤ ، ٩ ، ١٣ ):', blanks: [
      { label: ar(9) + ' + ـــ = ' + ar(13), answer: '4' }, { label: 'ـــ + ' + ar(9) + ' = ' + ar(13), answer: '4' }, { label: ar(13) + ' − ـــ = ' + ar(9), answer: '4' }, { label: ar(13) + ' − ـــ = ' + ar(4), answer: '9' }] },
    { skill: 6, type: 'inputs', q: 'أوجد ناتج الجمع:', blanks: calc([[42, 53], [21, 19, 34], [15, 73], [36, 30]], '+') },
    { skill: 7, type: 'inputs', q: 'أوجد ناتج الطرح:', blanks: calc([[37, 25], [49, 7], [84, 59], [60, 48]], '−') },
    { skill: 8, type: 'inputs', q: 'أوجد ناتج الطرح، ثم تحقّق باستعمال الجمع:', blanks: [
      { label: ar(69) + ' − ' + ar(54) + ' =', answer: '15' }, { label: 'التحقق: ' + ar(15) + ' + ' + ar(54) + ' =', answer: '69' },
      { label: ar(74) + ' − ' + ar(35) + ' =', answer: '39' }, { label: 'التحقق: ' + ar(39) + ' + ' + ar(35) + ' =', answer: '74' },
      { label: ar(25) + ' − ' + ar(15) + ' =', answer: '10' }, { label: 'التحقق: ' + ar(10) + ' + ' + ar(15) + ' =', answer: '25' }] },
    { skill: 9, type: 'inputs', q: 'اختر الوقت الذي تشير إليه الساعة:', blanks: [[3, 0], [12, 0], [6, 30], [9, 30]].map(function (t) {
      return { label: clock(t[0], t[1]), choices: [tm(3, 0), tm(6, 30), tm(9, 30), tm(12, 0), tm(6, 0), tm(9, 0)], answer: tm(t[0], t[1]) }; }) },
    { skill: 10, type: 'inputs', q: 'اكتب الكسر الدال على الجزء المظلل:', blanks: [
      { label: pie(3, 1), choices: ['١/٢', '١/٣', '١/٤'], answer: '١/٣' }, { label: bar(2, 1), choices: ['١/٢', '١/٣', '١/٤'], answer: '١/٢' }, { label: pie(4, 1), choices: ['١/٢', '١/٣', '١/٤'], answer: '١/٤' }] },
    { skill: 10, type: 'choice', q: 'اختر الشكل الذي يمثّل الكسر <b>١/٥</b>:', options: [pie(5, 1, 80), pie(4, 1, 80), pie(5, 2, 80)], answer: 0 },
    { skill: 10, type: 'choice', q: 'اختر الشكل الذي يمثّل الكسر <b>١/٦</b>:', options: [bar(6, 2), bar(6, 1), bar(3, 1)], answer: 1 },
    { skill: 10, type: 'choice', q: 'اختر الشكل الذي يمثّل الكسر <b>١/٨</b>:', options: [pie(8, 1, 80), pie(6, 1, 80), pie(8, 3, 80)], answer: 0 },
    { skill: 11, type: 'choice', q: 'اختر الشكل الذي اسمه <b>أسطوانة</b>:', options: [SOL.cone, SOL.para, SOL.cyl, SH.circ], answer: 2 },
    { skill: 11, type: 'choice', q: 'اختر الشكل الذي اسمه <b>مستطيل</b>:', options: [SH.rect, '🏀', SOL.trap, SOL.cube], answer: 0 },
    { skill: 11, type: 'choice', q: 'اختر الشكل الذي اسمه <b>هرم</b>:', options: [SOL.cuboid, SH.sq, SOL.pyr, SOL.hex], answer: 2 },
    { skill: 11, type: 'inputs', q: 'اختر الوصف المناسب لكل شكل:', blanks: [
      { label: SH.circ, choices: ['ليس لها رؤوس', '١ وجه، ٠ حرف، ١ رأس', '٤ أضلاع، ٤ رؤوس'], answer: 'ليس لها رؤوس' },
      { label: SOL.cone, choices: ['ليس لها رؤوس', '١ وجه، ٠ حرف، ١ رأس', '٤ أضلاع، ٤ رؤوس'], answer: '١ وجه، ٠ حرف، ١ رأس' },
      { label: SOL.trap, choices: ['ليس لها رؤوس', '١ وجه، ٠ حرف، ١ رأس', '٤ أضلاع، ٤ رؤوس'], answer: '٤ أضلاع، ٤ رؤوس' }] },
    { skill: 12, type: 'inputs', q: 'أوجد ناتج الجمع والطرح مستعملاً الحقائق الأساسية:', blanks: calc([[30, 20], [10, 40], [600, 100]], '+').concat(calc([[70, 20], [30, 10], [900, 400]], '−')) },
    { skill: 13, type: 'teacher', q: 'قدّر طول هذه الأشياء، ثم قِسها بمسطرة السنتيمترات:', items: ['🖊️ قلم سبورة', '🧽 ممحاة', '📓 دفتر'], hint: 'أعطِ الطالب مسطرة والأشياء الحقيقية، واضغط على كل شيء قدّر طوله وقاسه قياساً صحيحاً.' }
  ] };

  // ========== الرياضيات — اختبار المستوى الثالث ==========
  var PV3 = ['آحاد', 'عشرات', 'مئات', 'آلاف', 'عشرات الألوف'];
  var ul = function (n, i) { var d = String(n).split(''); return d.map(function (c, k) { return k === i ? '<u style="text-decoration-thickness:3px">' + ar(c) + '</u>' : ar(c); }).join(''); };
  T['math-3'] = { title: 'اختبار تحديد المستوى — الرياضيات · المستوى الثالث', items: [
    { skill: 0, type: 'inputs', q: 'حدّد النمط، ثم اكتب العدد المناسب:', blanks: [
      { label: [7, 11].map(ar).join(' ، ') + ' ، ـــ ، ' + ar(19), answer: '15' }, { label: ar(19) + ' ، ـــ ، ' + ar(27), answer: '23' },
      { label: ar(40) + ' ، ـــ ، ' + [80, 100].map(ar).join(' ، '), answer: '60' }, { label: ar(100) + ' ، ـــ ، ' + ar(140), answer: '120' },
      { label: ar(5) + ' ، ـــ ، ' + [15, 20].map(ar).join(' ، '), answer: '10' }, { label: ar(20) + ' ، ـــ ، ' + ar(30), answer: '25' }] },
    { skill: 1, type: 'inputs', q: 'حدّد اسم المنزلة للرقم الذي تحته خط:', blanks: [
      { label: ul(27358, 3), choices: PV3, answer: 'عشرات' }, { label: ul(50436, 2), choices: PV3, answer: 'مئات' },
      { label: ul(91480, 1), choices: PV3, answer: 'آلاف' }, { label: ul(64227, 0), choices: PV3, answer: 'عشرات الألوف' }] },
    { skill: 2, type: 'teacher', q: 'اقرأ الأعداد التالية:', items: [50936, 94003, 34851, 60008].map(ar) },
    { skill: 2, type: 'inputs', q: 'اكتب الأعداد التالية بالأرقام:', blanks: [
      { label: 'ثلاثة وعشرون ألفاً وستمئة وأربعة وسبعون', answer: '23674' }, { label: 'خمسة وثمانون ألفاً وتسعمئة وثلاثة', answer: '85903' },
      { label: 'تسعة وعشرون ألفاً وستمئة وأربعة وسبعون', answer: '29674' }, { label: 'أربعة عشر ألفاً وثمانية وخمسون', answer: '14058' }] },
    { skill: 3, type: 'inputs', q: 'قارن بين العددين، واختر الإشارة المناسبة:', blanks: [cmpRow(29398, 28389), cmpRow(94151, 94151), cmpRow(97409, 85713), cmpRow(17603, 18306)] },
    Object.assign({ skill: 3, type: 'order', q: 'رتّب الأعداد <b>من الأصغر إلى الأكبر</b>:' }, ordAsc([41828, 90512, 69728])),
    Object.assign({ skill: 3, type: 'order', q: 'رتّب الأعداد <b>من الأصغر إلى الأكبر</b>:' }, ordAsc([57348, 75834, 57843])),
    Object.assign({ skill: 3, type: 'order', q: 'رتّب الأعداد <b>من الأكبر إلى الأصغر</b>:' }, ordDesc([29600, 92006, 69200])),
    Object.assign({ skill: 3, type: 'order', q: 'رتّب الأعداد <b>من الأكبر إلى الأصغر</b>:' }, ordDesc([13495, 50472, 88013])),
    { skill: 4, type: 'inputs', q: 'قرّب الأعداد التالية:', blanks: [
      { label: ar(98) + ' ← لأقرب عشرة', answer: '100' }, { label: ar(573) + ' ← لأقرب عشرة', answer: '570' },
      { label: ar(1347) + ' ← لأقرب مئة', answer: '1300' }, { label: ar(791) + ' ← لأقرب مئة', answer: '800' },
      { label: ar(4653) + ' ← لأقرب ألف', answer: '5000' }, { label: ar(3690) + ' ← لأقرب ألف', answer: '4000' }] },
    { skill: 5, type: 'inputs', q: 'أوجد ناتج الجمع:', blanks: calc([[263, 35], [653, 284], [709, 142], [490, 207]], '+') },
    { skill: 6, type: 'inputs', q: 'أوجد ناتج الطرح:', blanks: calc([[584, 383], [460, 237], [357, 26], [931, 765]], '−') },
    { skill: 7, type: 'inputs', q: 'حدّد العملية الأنسب (الجمع أم الطرح) لحل كل مسألة:', blanks: [
      { label: 'دفع خالد ٨ ريالات لشراء برتقال، و١٠ ريالات لشراء تفاح. كم ريالاً دفع لشرائهما معاً؟', choices: ['الجمع', 'الطرح'], answer: 'الجمع' },
      { label: 'عند أسماء ١٦ كتاباً، وعند زينب ٩ كتب. فكم يزيد عدد كتب أسماء عن كتب زينب؟', choices: ['الجمع', 'الطرح'], answer: 'الطرح' },
      { label: 'مع سارة ١٠٠ ريال، اشترت هدية بـ ٦٨ ريالاً. فكم ريالاً بقي معها؟', choices: ['الجمع', 'الطرح'], answer: 'الطرح' },
      { label: 'أعطى الأب ابنه أحمد ١٠ ريالات، وابنته فاطمة ٨ ريالات، وابنته سعاد ٦ ريالات. كم مجموع الريالات معاً؟', choices: ['الجمع', 'الطرح'], answer: 'الجمع' }] },
    { skill: 8, type: 'inputs', q: 'أوجد ناتج الضرب:', blanks: calc([[2, 5], [10, 8], [5, 6], [3, 7]], '×') },
    { skill: 9, type: 'inputs', q: 'أوجد ناتج القسمة:', blanks: calc([[16, 2], [32, 4], [28, 7], [63, 9]], '÷') },
    { skill: 10, type: 'inputs', q: 'اختر الوحدة الأنسب لقياس كل من الأطوال الآتية:', blanks: [
      { label: 'طول السيارة', choices: ['مليمتر', 'سنتيمتر', 'متر', 'كيلومتر'], answer: 'متر' }, { label: 'طول القلم', choices: ['مليمتر', 'سنتيمتر', 'متر', 'كيلومتر'], answer: 'سنتيمتر' },
      { label: 'طول النملة', choices: ['مليمتر', 'سنتيمتر', 'متر', 'كيلومتر'], answer: 'مليمتر' }, { label: 'المسافة بين مدينتين', choices: ['مليمتر', 'سنتيمتر', 'متر', 'كيلومتر'], answer: 'كيلومتر' }] },
    { skill: 11, type: 'inputs', q: 'اختر الوقت الذي تشير إليه الساعة:', blanks: [[2, 15], [9, 45], [7, 35], [12, 5]].map(function (t) {
      return { label: clock(t[0], t[1]), choices: [tm(2, 15), tm(3, 10), tm(9, 45), tm(7, 35), tm(12, 5), tm(1, 0)], answer: tm(t[0], t[1]) }; }) },
    { skill: 12, type: 'inputs', q: 'حدّد اسم كل مجسّم، وعدد أوجهه وأحرفه ورؤوسه:', blanks: [
      { label: SOL.cuboid + ' الاسم', choices: ['متوازي مستطيلات', 'هرم', 'أسطوانة'], answer: 'متوازي مستطيلات' }, { label: 'متوازي المستطيلات: الأوجه', answer: '6' }, { label: 'الأحرف', answer: '12' }, { label: 'الرؤوس', answer: '8' },
      { label: SOL.pyr + ' الاسم', choices: ['متوازي مستطيلات', 'هرم', 'أسطوانة'], answer: 'هرم' }, { label: 'الهرم (قاعدته مربعة): الأوجه', answer: '5' }, { label: 'الأحرف', answer: '8' }, { label: 'الرؤوس', answer: '5' },
      { label: SOL.cyl + ' الاسم', choices: ['متوازي مستطيلات', 'هرم', 'أسطوانة'], answer: 'أسطوانة' }, { label: 'الأسطوانة: الرؤوس', answer: '0' }] },
    { skill: 13, type: 'inputs', q: 'حدّد اسم كل شكل، وعدد أضلاعه وزواياه:', blanks: [
      { label: SOL.hex + ' الاسم', choices: ['سداسي', 'مستطيل', 'مثلث'], answer: 'سداسي' }, { label: 'السداسي: الأضلاع', answer: '6' }, { label: 'الزوايا', answer: '6' },
      { label: SH.rect + ' الاسم', choices: ['سداسي', 'مستطيل', 'مثلث'], answer: 'مستطيل' }, { label: 'المستطيل: الأضلاع', answer: '4' }, { label: 'الزوايا', answer: '4' },
      { label: SH.tri + ' الاسم', choices: ['سداسي', 'مستطيل', 'مثلث'], answer: 'مثلث' }, { label: 'المثلث: الأضلاع', answer: '3' }, { label: 'الزوايا', answer: '3' }] },
    { skill: 14, type: 'inputs', q: 'في الكيس هذه البالونات. صف احتمال اختيار كل لون:', vis: '🎈' + R('🟢', 5), blanks: [
      { label: 'أحمر', choices: ['أكيد', 'أكثر احتمالاً', 'أقل احتمالاً', 'مستحيل'], answer: 'أقل احتمالاً' },
      { label: 'أزرق', choices: ['أكيد', 'أكثر احتمالاً', 'أقل احتمالاً', 'مستحيل'], answer: 'مستحيل' },
      { label: 'أخضر', choices: ['أكيد', 'أكثر احتمالاً', 'أقل احتمالاً', 'مستحيل'], answer: 'أكثر احتمالاً' },
      { label: 'أخضر أو أحمر', choices: ['أكيد', 'أكثر احتمالاً', 'أقل احتمالاً', 'مستحيل'], answer: 'أكيد' }] },
    { skill: 15, type: 'inputs', q: 'اكتب الكسر الدال على الأجزاء المظللة:', blanks: [
      { label: bar(5, 3), choices: ['٣/٥', '٢/٥', '٣/٨'], answer: '٣/٥' }, { label: pie(8, 3), choices: ['٣/٥', '٥/٨', '٣/٨'], answer: '٣/٨' }, { label: pie(6, 4), choices: ['٤/٦', '٢/٦', '٤/٨'], answer: '٤/٦' }] },
    { skill: 15, type: 'choice', q: 'اختر الشكل الذي يمثّل الكسر <b>١/٥</b>:', options: [pie(5, 2, 80), pie(5, 1, 80), pie(4, 1, 80)], answer: 1 },
    { skill: 15, type: 'choice', q: 'اختر الشكل الذي يمثّل الكسر <b>٤/٦</b>:', options: [bar(6, 4), bar(6, 2), bar(4, 4)], answer: 0 },
    { skill: 15, type: 'choice', q: 'اختر الشكل الذي يمثّل الكسر <b>٣/٨</b>:', options: [pie(8, 5, 80), pie(8, 3, 80), pie(3, 1, 80)], answer: 1 },
    { skill: 16, type: 'inputs', q: 'حُلّ المسائل التالية:', blanks: [
      { label: 'اشترى أحمد قلماً بـ ٧ ريالات، واشترى ٤ أقلام بسعر ريال واحد لكل قلم. كم ريالاً دفع ثمناً للأقلام كلها؟', answer: '11' },
      { label: 'قضت ليلى ساعة في مساعدة أمها، ثم ساعتين بالمذاكرة، وأنهت المذاكرة في تمام الساعة الرابعة عصراً. في أي ساعة بدأت مساعدة أمها؟', answer: ['1', 'الواحدة', 'الساعة الواحدة', '1:00'] },
      { label: 'أنتجت المزرعة ٥٤ صندوقاً من الطماطم، ويبيع المزارع كل يوم ٩ صناديق. فكم يوماً يحتاج لبيعها كلها؟', answer: '6' }] }
  ] };

  // ========== لغتي ==========
  var DICT = 'اقرأ على الطالب كل كلمة من القائمة (لا تعرضها عليه)، ويكتبها في دفتره أو على السبورة، ثم اضغط على كل كلمة كتبها صحيحة.';
  var LAM = ['شمسية', 'قمرية'];
  var w = function (t) { return t.split(' ').filter(Boolean); };
  var ordW = function (words, correct) { // words: الكلمات بترتيب العرض، correct: مصفوفة جمل صحيحة (كل جملة كلمات)
    return { tokens: words, answer: correct.map(function (c) { return c.map(function (x) { return words.indexOf(x); }); }) };
  };
  var choose = function (label, opts, ans) { return { label: label, choices: opts, answer: ans }; };

  T['arabic-1'] = { title: 'اختبار تحديد المستوى — لغتي · المستوى الأول', items: [
    { skill: 0, type: 'teacher', q: 'اقرأ الحروف التالية بالحركات:', items: w('دُ ظِ خَ شِ تَ عُ قِ طَ صَ مُ حَ هُ رَ بِ نُ غَ جِ يُ سَ ذِ كَ ضُ وِ فُ أُ زِ لَ ثِ') },
    { skill: 1, type: 'teacher', q: 'اكتب الحروف التي تُملى عليك بالحركات:', hint: 'أملِ الحروف على الطالب بحركاتها، واضغط على كل حرف كتبه صحيحاً.', items: w('بَ تُ ثِ جَ حُ خِ دَ ذُ رِ زَ سُ شِ صَ ضُ طِ ظَ عُ غِ فَ قُ كِ لَ مُ نِ هَ وُ يِ أَ') },
    { skill: 2, type: 'inputs', q: 'اختر الشكل المناسب للحرف حسب موقعه من الكلمة:', blanks: [
      choose('حرف التاء: ؟مْر', ['تـ', 'ـتـ', 'ـت'], 'تـ'), choose('حرف التاء: يَكْ؟ُب', ['تـ', 'ـتـ', 'ـت'], 'ـتـ'), choose('حرف التاء: بَيْ؟', ['تـ', 'ـتـ', 'ـت'], 'ـت'),
      choose('حرف الخاء: ؟الِد', ['خـ', 'ـخـ', 'ـخ'], 'خـ'), choose('حرف الخاء: نَ؟ْلَة', ['خـ', 'ـخـ', 'ـخ'], 'ـخـ'), choose('حرف الخاء: بِطِّي؟', ['خـ', 'ـخـ', 'ـخ'], 'ـخ'),
      choose('حرف العين: ؟َلَم', ['عـ', 'ـعـ', 'ـع'], 'عـ'), choose('حرف العين: يَ؟ْمَل', ['عـ', 'ـعـ', 'ـع'], 'ـعـ'), choose('حرف العين: يَسْمَ؟', ['عـ', 'ـعـ', 'ـع'], 'ـع')] },
    { skill: 2, type: 'inputs', q: 'اختر الشكل المناسب للحرف حسب موقعه من الكلمة:', blanks: [
      choose('حرف القاف: ؟َلَم', ['قـ', 'ـقـ', 'ـق'], 'قـ'), choose('حرف القاف: بَ؟َرَة', ['قـ', 'ـقـ', 'ـق'], 'ـقـ'), choose('حرف القاف: طَرِي؟', ['قـ', 'ـقـ', 'ـق'], 'ـق'),
      choose('حرف الكاف: ؟ِتاب', ['كـ', 'ـكـ', 'ـك'], 'كـ'), choose('حرف الكاف: سَمَ؟َة', ['كـ', 'ـكـ', 'ـك'], 'ـكـ'), choose('حرف الكاف: دِي؟', ['كـ', 'ـكـ', 'ـك'], 'ـك'),
      choose('حرف الهاء: ؟َدِيَّة', ['هـ', 'ـهـ', 'ـه'], 'هـ'), choose('حرف الهاء: نَ؟ْر', ['هـ', 'ـهـ', 'ـه'], 'ـهـ'), choose('حرف الهاء: وَجْ؟', ['هـ', 'ـهـ', 'ـه'], 'ـه')] },
    { skill: 3, type: 'inputs', q: 'حلّل الكلمات التالية إلى حروفها (اكتب كل حرف في خانة):', blanks: [
      { label: 'شَكَرَ ← الحرف ١', text: true, answer: 'ش' }, { label: 'الحرف ٢', text: true, answer: 'ك' }, { label: 'الحرف ٣', text: true, answer: 'ر' },
      { label: 'نَطْلُبُ ← الحرف ١', text: true, answer: 'ن' }, { label: 'الحرف ٢', text: true, answer: 'ط' }, { label: 'الحرف ٣', text: true, answer: 'ل' }, { label: 'الحرف ٤', text: true, answer: 'ب' },
      { label: 'يَجْتَهِدُ ← الحرف ١', text: true, answer: 'ي' }, { label: 'الحرف ٢', text: true, answer: 'ج' }, { label: 'الحرف ٣', text: true, answer: 'ت' }, { label: 'الحرف ٤', text: true, answer: 'ه' }, { label: 'الحرف ٥', text: true, answer: 'د' }] },
    { skill: 4, type: 'order', q: 'كوّن الكلمة المناسبة للصورة من الحروف (اضغط على الحروف بالترتيب): <span style="font-size:2rem">🇸🇦</span> عَلَم', tokens: ['م', 'ل', 'ع'], answer: [2, 1, 0] },
    { skill: 4, type: 'order', q: 'كوّن الكلمة المناسبة للصورة من الحروف: <span style="font-size:2rem">✍️</span> يَكْتُب', tokens: ['ب', 'ك', 'ت', 'ي'], answer: [3, 1, 2, 0] },
    { skill: 4, type: 'order', q: 'كوّن الكلمة المناسبة للصورة من الحروف: <span style="font-size:2rem">🐯</span> نَمِر', tokens: ['ر', 'ن', 'م'], answer: [1, 2, 0] },
    { skill: 5, type: 'teacher', q: 'اقرأ الكلمات التالية بالحركات:', items: w('طَلَبَ تَشْهَدُ يَقْتَرِبُ فَهِمَ قِطَعُ فُلُّ') },
    { skill: 6, type: 'teacher', q: 'اقرأ الكلمات التالية (فيها حروف المد):', items: w('مُعاذُ عِيدُ تَصُومُ طُولُ جَمِيلُ سافَرَ') },
    { skill: 7, type: 'teacher', q: 'اقرأ الكلمات التالية بالحركات (فيها تنوين):', items: w('عَمَلٌ هَدَفًا مَطَرٍ جَرَسٍ وَرَقَةً مَكْتَبٌ') },
    { skill: 8, type: 'inputs', q: 'اقرأ الكلمات التالية، وحدّد نوع اللام:', blanks: [choose('الْجَبَلُ', LAM, 'قمرية'), choose('الذَّهَبُ', LAM, 'شمسية'), choose('الْكِتابُ', LAM, 'قمرية'), choose('اللَّبَنُ', LAM, 'شمسية'), choose('الْقِطارُ', LAM, 'قمرية'), choose('الصُّوفُ', LAM, 'شمسية')] },
    { skill: 9, type: 'teacher', q: 'اقرأ الكلمات التالية بالحركات:', items: w('سَجَدَتْ لُقْمَةُ الْفِقْهُ عَمَلُهُ شَكَرْتُ الْجُمْلَةُ') },
    { skill: 10, type: 'teacher', q: 'اقرأ الجمل التالية بالحركات:', items: ['راجَعَ أَحْمَدُ دَرْسَهُ', 'الْفَصْلُ نَظِيفٌ', 'تَقْرَأُ سُعادُ سُورَةَ النّاسِ'], hint: 'اضغط على كل جملة قرأها الطالب قراءة صحيحة.' },
    { skill: 11, type: 'teacher', q: 'انسخ الجملة التالية مضبوطة بالشكل في ورقة الكتابة:', vis: '<span style="font-size:1.6rem">شَرَحَ الْمُعَلِّمُ الدَّرْسَ</span>', items: w('شَرَحَ الْمُعَلِّمُ الدَّرْسَ'), hint: 'بعد أن ينسخ الطالب الجملة، اضغط على كل كلمة نسخها صحيحة.' },
    { skill: 12, type: 'teacher', q: 'اكتب الكلمات التي تُملى عليك:', hint: DICT, items: w('سَمَكٌ لَعِبَ بَحْرٌ زَرَعَ') },
    { skill: 13, type: 'teacher', q: 'اكتب الكلمات التي تُملى عليك (حروف المد):', hint: DICT, items: w('نارٌ فِيلٌ نُورٌ صابُونٌ') },
    { skill: 14, type: 'teacher', q: 'اكتب الكلمات التي تُملى عليك (التنوين):', hint: DICT, items: w('كِتابٌ بابًا وَلَدٍ شَجَرَةٌ') },
    { skill: 15, type: 'teacher', q: 'اكتب الكلمات التي تُملى عليك (اللام الشمسية والقمرية):', hint: DICT, items: w('الشَّمْسُ الْقَمَرُ النَّجْمُ الْبَيْتُ') },
    { skill: 16, type: 'teacher', q: 'اكتب الكلمات التي تُملى عليك (التاء المفتوحة والمربوطة والهاء):', hint: DICT, items: w('بِنْتٌ مَدْرَسَةٌ كَتَبَتْ وَجْهٌ') },
    { skill: 17, type: 'teacher', q: 'اكتب الجمل التي تُملى عليك:', hint: 'أملِ الجملتين على الطالب، واضغط على كل جملة كتبها صحيحة.', items: ['ذَهَبَ الْوَلَدُ إلى الْمَدْرَسَةِ', 'الشَّمْسُ ساطِعَةٌ'] }
  ] };

  T['arabic-2'] = { title: 'اختبار تحديد المستوى — لغتي · المستوى الثاني', items: [
    { skill: 0, type: 'teacher', q: 'اقرأ الكلمات التالية (فيها حروف المد):', items: w('يَمْحُو عَدا رَصِيدُ أَعْلامٌ يَقْضِي مَعْقُولٌ') },
    { skill: 1, type: 'teacher', q: 'اقرأ الكلمات التالية بالحركات (فيها تنوين):', items: w('مَعْدِنٌ ساعِدٍ فَلَكًا وَجْهًا أَعْمالٌ شَرْقٍ') },
    { skill: 2, type: 'inputs', q: 'اقرأ الكلمات التالية، وحدّد نوع اللام:', blanks: [choose('الصِّدْقُ', LAM, 'شمسية'), choose('الْخَبَرُ', LAM, 'قمرية'), choose('اللَّقَبُ', LAM, 'شمسية'), choose('الْأَجْمَلُ', LAM, 'قمرية'), choose('الطُّرُقُ', LAM, 'شمسية'), choose('الْكَتِفُ', LAM, 'قمرية')] },
    { skill: 3, type: 'teacher', q: 'اقرأ الكلمات التالية بالحركات:', items: w('ثابَرَتْ حَسَنَةٌ أَسْماهُ الْقِبْلَةُ أَجْرُهُ الْمَطاراتُ') },
    { skill: 4, type: 'count', q: 'اقرأ النص التالي بالحركات:', max: 80, text: 'قالَ الْفِيلُ الصَّغِيرُ لِصَدِيقِهِ الْجَمَلِ: أَنا أَقْوى مِنْكَ. اُنْظُرْ إلى خُرْطُومِي!\nقالَ الْجَمَلُ: صَحِيحٌ، وَلَكِنْ لِكُلِّ مَخْلُوقٍ صِفاتٌ تُمَيِّزُهُ عَنْ غَيْرِهِ مِنَ الْمَخْلُوقاتِ.\nقالَ الْفِيلُ: كَلامُكَ يُضْحِكُنِي.\nقالَ الْجَمَلُ: هَلْ تَسْتَطِيعُ أَنْ تَسِيرَ يَوْمًا كامِلًا فِي الصَّحْراءِ؟\nقالَ الْفِيلُ: هَذا سَهْلٌ.\nوَاتَّفَقا عَلى أَنْ يَسِيرا فِي الصَّحْراءِ، مِنْ شُرُوقِ الشَّمْسِ حَتّى غُرُوبِها.\nسارَ الْفِيلُ وَالْجَمَلُ فِي الصَّحْراءِ، مَعَ شِدَّةِ الْحَرارَةِ.\nبَعْدَ ساعَةٍ شَعَرَ الْفِيلُ بِالْجُوعِ وَالْعَطَشِ، فَصاحَ: أَنا عَطْشانُ! وَسَقَطَ عَلى الْأَرْضِ\nوَقالَ: أَنا آسِفٌ يا صَدِيقِي، اِرْجِعْ بِي وَلَكَ الشُّكْرُ.' },
    { skill: 5, type: 'teacher', q: 'انسخ النص التالي مضبوطاً بالشكل في ورقة الكتابة:', vis: '<span style="font-size:1.4rem;line-height:2">اِسْتَيْقَظَ خالِدٌ مِنْ نَوْمِهِ، وَذَهَبَ مَعَ والِدِهِ إلى الْمَسْجِدِ لِصَلاةِ الْفَجْرِ.</span>', items: w('اِسْتَيْقَظَ خالِدٌ مِنْ نَوْمِهِ وَذَهَبَ مَعَ والِدِهِ إلى الْمَسْجِدِ لِصَلاةِ الْفَجْرِ'), hint: 'بعد أن ينسخ الطالب النص، اضغط على كل كلمة نسخها صحيحة مضبوطة.' },
    { skill: 6, type: 'teacher', q: 'اكتب الكلمات التي تُملى عليك (حروف المد):', hint: DICT, items: w('يَطِيرُ نُورٌ كِتابٌ صَدِيقٌ') },
    { skill: 7, type: 'teacher', q: 'اكتب الكلمات التي تُملى عليك (التنوين):', hint: DICT, items: w('قَمَرٌ شَمْسًا بَحْرٍ رَجُلٌ') },
    { skill: 8, type: 'teacher', q: 'اكتب الكلمات التي تُملى عليك (اللام الشمسية والقمرية):', hint: DICT, items: w('النَّهْرُ الْكُرَةُ الشَّجَرَةُ الْمَدْرَسَةُ') },
    { skill: 9, type: 'teacher', q: 'اكتب الكلمات التي تُملى عليك (التاء والهاء):', hint: DICT, items: w('جَلَسَتْ مَكْتَبَةٌ كِتابُهُ فاكِهَةٌ') },
    { skill: 10, type: 'teacher', q: 'اكتب النص الذي يُملى عليك:', hint: 'أملِ النص على الطالب، ثم اضغط على كل كلمة كتبها صحيحة.', items: w('ذَهَبَ أَحْمَدُ إلى الْحَدِيقَةِ مَعَ أَبِيهِ فَرَأى أَشْجارًا كَثِيرَةً وَأَزْهارًا جَمِيلَةً وَطُيُورًا تُغَرِّدُ') },
    Object.assign({ skill: 11, type: 'order', q: 'رتّب الكلمات التالية لبناء جملة مفيدة:' }, ordW(['أَسْنانِي', 'قَبْلَ', 'النَّوْمِ', 'أُنَظِّفُ'], [['أُنَظِّفُ', 'أَسْنانِي', 'قَبْلَ', 'النَّوْمِ'], ['قَبْلَ', 'النَّوْمِ', 'أُنَظِّفُ', 'أَسْنانِي']])),
    Object.assign({ skill: 11, type: 'order', q: 'رتّب الكلمات التالية لبناء جملة مفيدة:' }, ordW(['مَعَ', 'يَلْعَبُ', 'أَحْمَدُ', 'صَدِيقِهِ'], [['يَلْعَبُ', 'أَحْمَدُ', 'مَعَ', 'صَدِيقِهِ'], ['أَحْمَدُ', 'يَلْعَبُ', 'مَعَ', 'صَدِيقِهِ']]))
  ] };

  var NAML = 'دَخَلَ الْوالِدُ عَلى ابْنِهِ سَهْلٍ، وَأَمامَهُ مَسْأَلَةُ رِياضِيّاتٍ يُحاوِلُ حَلَّها، وَهُوَ فِي شَيْءٍ مِنَ الضِّيقِ. انْتَظَرَ الْأَبُ صامِتًا لا يَتَكَلَّمُ وَلَكِنَّ الطِّفْلَ بادَرَهُ بِقَوْلِهِ:\nأَبِي، لَنْ أَحُلَّ هَذِهِ الْمَسْأَلَةَ، لَقَدْ حاوَلْتُ كَثِيرًا، وَفِي كُلِّ مَرَّةٍ يَأْتِي الْجَوابُ غَيْرَ صَحِيحٍ.\nحُلَّ لِي هَذِهِ الْمَسْأَلَةَ الصَّعْبَةَ يا أَبِي.\nقالَ الْأَبُ: لا يا بُنَيَّ اِعْتَمِدْ عَلى اللهِ أَوَّلًا، ثُمَّ عَلى نَفْسِكَ.\nاشْتَدَّ ضِيقُ سَهْلٍ وَقالَ: سَأَتْرُكُها.\nقالَ الْأَبُ: لا، يَجِبُ أَنْ تُحاوِلَ حَتّى تَصِلَ إلى الْحَلِّ. هَلْ تَعْرِفُ حِكايَةَ النَّمْلَةِ يا بُنَيَّ؟\nقالَ الابْنُ: وَما حِكايَتُها؟\nقالَ الْأَبُ: بَحَثَتْ نَمْلَةٌ حَتّى وَجَدَتْ حَبَّةَ قَمْحٍ كَبِيرَةٍ فَحَمَلَتْها وَحاوَلَتْ أَنْ تَصْعَدَ بِها صَخْرَةً فِي أَعْلاها جُحْرُها. وَوَقَعَتِ النَّمْلَةُ، فَسَقَطَتْ مِنْها الْحَبَّةُ وَلَكِنَّها عادَتْ فَحَمَلَتْها، وَحاوَلَتْ فَوَقَعَتْ، وَتَكَرَّرَ ذَلِكَ مَرّاتٍ فَلَمْ تَيْأَسْ، وَكافَحَتْ حَتّى نَجَحَتْ وَحَمَلَتِ الْحَبَّةَ إلى جُحْرِها وَهِيَ مَسْرُورَةٌ بِنَجاحِها.\nقالَ الابْنُ: الْآنَ فَهِمْتُ.';
  T['arabic-3'] = { title: 'اختبار تحديد المستوى — لغتي · المستوى الثالث', items: [
    { skill: 0, type: 'count', q: 'اقرأ النص التالي بالحركات:', max: 70, text: NAML },
    { skill: 1, type: 'teacher', q: 'أجب عن الأسئلة التالية شفهياً (حول النص السابق):', items: ['كَيْفَ وَجَدَ سَهْلٌ مَسْأَلَةَ الرِّياضِيّاتِ؟', 'لِماذا لَمْ يَحُلَّ الْأَبُ الْمَسْأَلَةَ؟', 'ماذا لَوْ تَرَكَتِ النَّمْلَةُ الْمُحاوَلَةَ مِنْ أَوَّلِ مَرَّةٍ؟'], hint: 'اضغط على كل سؤال أجاب عنه الطالب إجابة مناسبة. (إجابات متوقعة: صعبة — ليعتمد سهل على الله ثم على نفسه — لما وصلت الحبة إلى جحرها)' },
    { skill: 2, type: 'inputs', q: 'أكمل الفراغ بما يناسبه من النص:', blanks: [
      choose('دَخَلَ والِدُ سَهْلٍ عَلَيْهِ وَهُوَ يُحاوِلُ حَلَّ مَسْأَلَةٍ فِي مادَّةِ ـــــ', ['الرِّياضِيّاتِ', 'الْعُلُومِ', 'لُغَتِي'], 'الرِّياضِيّاتِ'),
      choose('طَلَبَ الْأَبُ مِنْ سَهْلٍ أَنْ ـــــ حَتّى يَصِلَ إلى الْحَلِّ.', ['يُحاوِلَ', 'يَنامَ', 'يَتْرُكَها'], 'يُحاوِلَ'),
      choose('سَقَطَتْ حَبَّةُ الْقَمْحِ مِنَ النَّمْلَةِ أَكْثَرَ مِنْ مَرَّةٍ وَلَكِنَّها ـــــ', ['لَمْ تَيْأَسْ', 'تَرَكَتْها', 'نامَتْ'], 'لَمْ تَيْأَسْ')] },
    { skill: 3, type: 'count', q: 'انسخ النص التالي مضبوطاً بالشكل في ورقة الكتابة:', max: 24, label: 'عدد الكلمات المنسوخة صحيحة', hint: 'بعد أن ينسخ الطالب النص، اكتب عدد الكلمات التي نسخها صحيحة مضبوطة.', text: 'أُحِبُّ أَبِي وَأَحْتَرِمُهُ، فَفَضْلُهُ عَلَيَّ عَظِيمٌ، فَهُوَ يَسْعى دائِمًا لِإِسْعادِي وَيَكْدَحُ لِنَجاحِي وَفَلاحِي، وَأُمِّي أَحَبُّ أَهْلِي إِلَيَّ، حَمَلَتْنِي وَوَلَدَتْنِي وَرَبَّتْنِي فَلَها رُوحِي وَحَياتِي فِداءٌ.' },
    { skill: 4, type: 'count', q: 'اكتب النص الذي يُملى عليك:', max: 20, label: 'عدد الكلمات المكتوبة صحيحة', hint: 'أملِ النص التالي على الطالب (لا تعرضه عليه)، ثم اكتب عدد الكلمات التي كتبها صحيحة.', text: 'خَرَجَ سَعِيدٌ مَعَ أُسْرَتِهِ فِي رِحْلَةٍ إلى الْبَحْرِ، فَلَعِبَ عَلى الشّاطِئِ، وَبَنى بَيْتًا مِنَ الرَّمْلِ، وَرَأى السُّفُنَ تَسِيرُ فَوْقَ الْماءِ، ثُمَّ عادُوا إلى الْبَيْتِ مَسْرُورِينَ.' },
    Object.assign({ skill: 5, type: 'order', q: 'رتّب الكلمات التالية لبناء جملة مفيدة:' }, ordW(['أُمِّي', 'تَرْتِيبِ', 'أُساعِدُ', 'فِي', 'الْمَنْزِلِ'], [['أُساعِدُ', 'أُمِّي', 'فِي', 'تَرْتِيبِ', 'الْمَنْزِلِ']])),
    Object.assign({ skill: 5, type: 'order', q: 'رتّب الكلمات التالية لبناء جملة مفيدة:' }, ordW(['الرِّياضِ', 'إلى', 'أَحْمَدُ', 'سافَرَ', 'مَدِينَةِ'], [['سافَرَ', 'أَحْمَدُ', 'إلى', 'مَدِينَةِ', 'الرِّياضِ']])),
    Object.assign({ skill: 5, type: 'order', q: 'رتّب الكلمات التالية لبناء جملة مفيدة:' }, ordW(['الْوالِدَيْنِ', 'أَخْلاقِ', 'طاعَةُ', 'مِنْ', 'الْمُسْلِمِ'], [['طاعَةُ', 'الْوالِدَيْنِ', 'مِنْ', 'أَخْلاقِ', 'الْمُسْلِمِ']])),
    Object.assign({ skill: 5, type: 'order', q: 'رتّب الكلمات التالية لبناء جملة مفيدة:' }, ordW(['سُعادُ', 'الصَّلاةَ', 'تُؤَدِّي', 'وَقْتِها', 'فِي'], [['تُؤَدِّي', 'سُعادُ', 'الصَّلاةَ', 'فِي', 'وَقْتِها'], ['سُعادُ', 'تُؤَدِّي', 'الصَّلاةَ', 'فِي', 'وَقْتِها']]))
  ] };

  var JUNOOD = 'اصْطَفَّ التَّلامِيذُ فِي الصَّباحِ، وَانْتَظَمَ كُلُّ تِلْمِيذٍ فِي مَكانِهِ، وَكانَ مَعَ كُلِّ صَفٍّ مُدَرِّسُهُ، وَأَمامَ الْجَمِيعِ مُدِيرُ الْمَدْرَسَةِ... وَبَدَأَتْ إِذاعَةُ الصَّباحِ بِالْقُرْآنِ الْكَرِيمِ وَحَدِيثٍ نَبَوِيٍّ شَرِيفٍ، ثُمَّ أَلْقى ياسِرٌ كَلِمَتَهُ، وَكانَ عُنْوانُها: (كُلُّنا جُنُودٌ) قالَ ياسِرٌ:\nيَظُنُّ بَعْضُ النّاسِ أَنَّ جُنُودَ الْجَيْشِ هُمْ جُنُودُ الْوَطَنِ وَحْدَهُمْ، وَهَذا غَيْرُ صَحِيحٍ، إِنَّ جُنُودَهُ كَثِيرُونَ.\nمِنْ جُنُودِهِ الْعُمّالُ الَّذِينَ يُشَيِّدُونَ الْأَبْنِيَةَ، وَيُعَبِّدُونَ الطُّرُقَ، وَيُنْشِئُونَ الْجُسُورَ وَيَكْدَحُونَ تَحْتَ وَقْدَةِ الشَّمْسِ، وَلَذْعِ الْبَرْدِ.\nوَمِنْ جُنُودِهِ الْفَلّاحُونَ، الَّذِينَ يَحْرُثُونَ الْأَرْضَ، وَيَحْفِرُونَ الْآبارَ، وَيَعْمَلُونَ عَلى أَنْ تَكُونَ الصَّحْراءُ جَنَّةً خَضْراءَ.\nوَمِنْ جُنُودِهِ رِجالُ الْإِطْفاءِ، فَهُمْ يُكافِحُونَ النّارَ، وَقَدْ يَدْخُلُونَ فِي وَسَطِها، وَيَتَحَمَّلُونَ لَهِيبَها؛ لِكَيْ يُنْقِذُوا مَنِ امْتَدَّتْ إِلَيْهِمْ. وَقَدْ يَصْعَدُ الْواحِدُ مِنْهُمْ سَلالِمَ عالِيَةً، وَيُحَطِّمُ النّافِذَةَ، وَيَدْخُلُ لِيَعُودَ بِشَيْخٍ عاجِزٍ، أَوِ امْرَأَةٍ واهِنَةٍ، أَوْ طِفْلٍ رَضِيعٍ.\nوَمِنْ جُنُودِ الْوَطَنِ الْمُعَلِّمُونَ وَرِجالُ الْإِسْعافِ، وَالْأَطِبّاءُ، وَالشُّرْطَةُ وَغَيْرُهُمْ.\nوَسَكَتَ لَحْظَةً، ثُمَّ قالَ: وَأَنا وَأَنْتَ يا أَخِي مِنْ جُنُودِ الْوَطَنِ، إِذا اجْتَهَدَ الْواحِدُ مِنّا وَأَعَدَّ نَفْسَهُ إِعْدادًا صَحِيحًا لِخِدْمَتِهِ.';
  T['arabic-4'] = { title: 'اختبار تحديد المستوى — لغتي · المستوى الرابع', items: [
    { skill: 0, type: 'count', q: 'اقرأ النص التالي بالحركات:', max: 74, text: JUNOOD },
    { skill: 1, type: 'inputs', q: 'اختر المعنى المناسب للكلمات:', blanks: [choose('يُعَبِّدُونَ', ['يَكْسِرُونَ', 'يُمَهِّدُونَ', 'يَزْرَعُونَ'], 'يُمَهِّدُونَ'), choose('وَقْدَة', ['حَرارَة', 'ضَوْء', 'لَوْن'], 'حَرارَة'), choose('الْأَبْنِيَة', ['الْمَزارِع', 'الْمَبانِي', 'الطُّرُق'], 'الْمَبانِي')] },
    { skill: 2, type: 'inputs', q: 'اختر الأضداد المناسبة للكلمات:', blanks: [choose('سَكَتَ', ['صَمَتَ', 'سَمِعَ', 'تَحَدَّثَ'], 'تَحَدَّثَ'), choose('عاجِز', ['ضَعِيف', 'قادِر', 'مَرِيض'], 'قادِر'), choose('يُشَيِّدُونَ', ['يَبْنُونَ', 'يَهْدِمُونَ', 'يَصْنَعُونَ'], 'يَهْدِمُونَ')] }
  ] };

  var MADINA = 'كُلُّنا سَمِعَ عَنِ الْمَدِينَةِ الْمُنَوَّرَةِ، وَاكْتَحَلَتْ عَيْنُهُ بِرُؤْيَةِ الْمَسْجِدِ النَّبَوِيِّ، الَّذِي بَناهُ رَسُولُ اللهِ صَلّى اللهُ عَلَيْهِ وَسَلَّمَ، وَكانَ مُصَلّى الْمُسْلِمِينَ وَمَدْرَسَتَهُمْ، وَمِنْهُ أَشْرَقَ نُورُ الْإِسْلامِ، فَعَمَّ الْجَزِيرَةَ، وَبِجِوارِهِ قَبْرُهُ عَلَيْهِ الصَّلاةُ وَالسَّلامُ، وَقَبْرا خَلِيفَتَيْهِ أَبِي بَكْرٍ الصِّدِّيقِ وَالْفارُوقِ عُمَرَ بْنِ الْخَطّابِ رَضِيَ اللهُ عَنْهُما، وَفِيهِ جاءَ الْحَدِيثُ الشَّرِيفُ: ((لا تُشَدُّ الرِّحالُ إِلّا إِلى ثَلاثَةِ مَساجِدَ: الْمَسْجِدِ الْحَرامِ، وَمَسْجِدِي هَذا، وَالْمَسْجِدِ الْأَقْصى)).\nوَقَدْ تَوالَتِ الْجُهُودُ لِعِمارَتِهِ وَتَوْسِيعِهِ وَتَجْمِيلِهِ، مُنْذُ عَهْدِ الْخُلَفاءِ الرّاشِدِينَ حَتّى عَصْرِنا، حَيْثُ شَهِدَ أَكْبَرَ تَوْسِعَةٍ فِي عَهْدِ خادِمِ الْحَرَمَيْنِ الشَّرِيفَيْنِ الْمَلِكِ فَهْدِ بْنِ عَبْدِ الْعَزِيزِ يَرْحَمُهُ اللهُ. وَلَكِنْ قَلَّ مِنّا مَنْ يَعْرِفُ الْكَثِيرَ عَنْ تارِيخِ هَذِهِ الْمَدِينَةِ قَبْلَ الْإِسْلامِ.\nإِنَّها تَقَعُ عَلى طَرِيقِ الْقَوافِلِ بَيْنَ مَكَّةَ وَالشّامِ، وَفِي شَمالِيِّها جَبَلُ أُحُدٍ وَفِي جَنُوبِيِّها جَبَلُ عَيْرٍ، وَبَيْنَ الْجِبالِ مُنْخَفَضٌ سَهْلٌ رَحِيبٌ تَنْتَشِرُ فِيهِ الْوِدْيانُ وَتَكْثُرُ بِهِ الْيَنابِيعُ وَالْآبارُ، وَتَغْمُرُهُ جَنّاتُ النَّخِيلِ وَالْأَعْنابِ وَالثِّمارِ، وَتَجُودُ أَرْضُهُ بِأَنْواعِ الزُّرُوعِ، وَفِي هَذا الْمُنْخَفَضِ السَّهْلِ شُيِّدَتْ هَذِهِ الْمَدِينَةُ.\nوَأَوَّلُ مَنْ سَكَنَها الْعَمالِقَةُ، وَهُمْ شَعْبٌ كانَ قَدِيمًا يَقْطُنُ جَنُوبِيَّ فِلَسْطِينَ، وَاتَّخَذُوا فِيها النَّخِيلَ وَالزُّرُوعَ، ثُمَّ سَكَنَتْها قَبِيلَتا الْأَوْسِ وَالْخَزْرَجِ وَكانَتْ بَيْنَهُما حُرُوبٌ طاحِنَةٌ حَتّى كانَتْ هِجْرَتُهُ صَلّى اللهُ عَلَيْهِ وَسَلَّمَ إِلَيْها، وَبِها انْطَفَأَتِ الْحَرْبُ بَيْنَ الْقَبِيلَتَيْنِ وَصارَ الْمُسْلِمُونَ فِيها إِخْوانًا بِنِعْمَةِ اللهِ، وَأَصْبَحَتْ عاصِمَةَ الدَّوْلَةِ الْإِسْلامِيَّةِ، وَظَلَّتْ كَذَلِكَ طُولَ عَهْدِ الْخُلَفاءِ الرّاشِدِينَ رَضِيَ اللهُ عَنْهُمْ.';
  T['arabic-5'] = { title: 'اختبار تحديد المستوى — لغتي · المستوى الخامس', items: [
    { skill: 0, type: 'count', q: 'اقرأ النص التالي بالحركات:', max: 100, text: MADINA },
    { skill: 1, type: 'inputs', q: 'اختر المعنى المناسب للكلمات:', blanks: [choose('تَوالَتْ', ['تَتابَعَتْ', 'جاءَتْ', 'تَقَدَّمَتْ'], 'تَتابَعَتْ'), choose('يَقْطُنُ', ['يَسِيرُ', 'يَبْدَأُ', 'يَسْكُنُ'], 'يَسْكُنُ'), choose('طاحِنَة', ['مُسْرِعَة', 'مُهْلِكَة', 'ضَخْمَة'], 'مُهْلِكَة')] },
    { skill: 2, type: 'inputs', q: 'اختر الأضداد المناسبة للكلمات:', blanks: [choose('رَحِيب', ['فَسِيح', 'ضَيِّق', 'واسِع'], 'ضَيِّق'), choose('قَلَّ', ['كَثُرَ', 'قَلِيل', 'أَقَلّ'], 'كَثُرَ'), choose('مُنْخَفَض', ['أَسْفَل', 'مُعْتَدِل', 'مُرْتَفِع'], 'مُرْتَفِع')] },
    { skill: 3, type: 'inputs', q: 'أجب عن الأسئلة التالية:', blanks: [
      choose('مَنِ الَّذِي بَنى الْمَسْجِدَ النَّبَوِيَّ الشَّرِيفَ بِالْمَدِينَةِ الْمُنَوَّرَةِ؟', ['رَسُولُ اللهِ ﷺ', 'أَبُو بَكْرٍ الصِّدِّيقُ', 'الْمَلِكُ فَهْدٌ'], 'رَسُولُ اللهِ ﷺ'),
      choose('اذْكُرْ واحِدًا مِنَ الْمَساجِدِ الَّتِي تُشَدُّ إِلَيْها الرِّحالُ.', ['الْمَسْجِدُ الْحَرامُ', 'مَسْجِدُ الْحَيِّ', 'مَسْجِدُ الْمَدْرَسَةِ'], 'الْمَسْجِدُ الْحَرامُ'),
      choose('مَنْ أَوَّلُ مَنْ سَكَنَ الْمَدِينَةَ الْمُنَوَّرَةَ؟', ['الْعَمالِقَةُ', 'الْأَوْسُ وَالْخَزْرَجُ', 'أَهْلُ الشّامِ'], 'الْعَمالِقَةُ')] }
  ] };

  var HAMAM = 'كانَ الْحَمامُ يَطِيرُ فِي انْدِفاعَةٍ نَشِيطَةٍ، وَكانَتْ تَتَقَدَّمُهُ الْحَمامَةُ الْمُطَوَّقَةُ، تَبْحَثُ لَهُ عَنْ حَبٍّ يَهْبِطُ عَلَيْهِ، فَيَأْكُلُ ما شاءَ مِنْهُ.\nوَنَظَرَتِ الْحَمامَةُ الْمُطَوَّقَةُ، وَأَمْعَنَتْ فِي النَّظَرِ، ثُمَّ الْتَفَتَتْ إِلى الْحَمامِ، وَقالَتْ: حَبٌّ، حَبٌّ كَثِيرٌ!\nهَبَطَ الْحَمامُ عَلى الْحَبِّ، وَأَخَذَ يَلْتَقِطُ فِي مَرَحٍ، وَهُوَ يَظُنُّ أَنَّهُ فِي أَمانٍ.\nوَفَجْأَةً ظَهَرَ أَنَّهُ حَبٌّ أَلْقاهُ الصَّيّادُ، وَمِنْ وَرائِهِ شَبَكَةٌ، ما لَبِثَتْ أَنِ انْطَبَقَتْ عَلى الْحَمامِ وَكانَتْ مُحْكَمَةً، لَمْ يَسْتَطِعْ أَنْ يُفْلِتَ مِنْها. وَحارَ الْحَمامُ، وَتَحَرَّكَ هُنا وَهُناكَ طَلَبًا لِلنَّجاةِ، وَلَكِنْ بِغَيْرِ جَدْوى.\nكانَتْ كُلُّ حَمامَةٍ تُحاوِلُ أَنْ تُخَلِّصَ نَفْسَها مِنَ الشَّبَكَةِ، وَكانَتْ وَحْدَها، وَلَكِنَّها لا تَسْتَطِيعُ تَخْلِيصَ نَفْسِها، وَأَخِيرًا وَقَفَ الْحَمامُ فِي حَيْرَةٍ، فَالْتَفَتَتْ إِلَيْهِ الْحَمامَةُ الْمُطَوَّقَةُ وَقالَتْ: مِنَ الْعَبَثِ ما تَصْنَعُ. إِنَّ كُلَّ حَمامَةٍ إِنْ عَمِلَتْ وَحْدَها ما قَدَرَتْ عَلى هَذِهِ الشَّبَكَةِ الْمُحْكَمَةِ. قالَ الْحَمامُ: وَبِماذا تُشِيرِينَ؟\nقالَتْ: مِنَ الرَّأْيِ أَنْ نَتَعاوَنَ، وَنَعْمَلَ مَعًا، فَتَجْتَمِعَ جُهُودُنا، وَنَصِيرَ أَقْوى، وَأَقْدَرَ عَلى نَزْعِ الشَّبَكَةِ.\nأَطاعَ الْحَمامُ، وَعَمِلَ مَعًا وَاسْتَمَرَّ يُحاوِلُ حَتّى خَلَعَ الشَّبَكَةَ وَطارَ بِها، وَاخْتَفى عَنْ نَظَرِ الصَّيّادِ. ثُمَّ هَبَطَتْ بِهِ الْحَمامَةُ الْمُطَوَّقَةُ عِنْدَ جُحْرِ فَأْرٍ تَعْرِفُهُ وَنادَتْهُ فَأَسْرَعَ إِلَيْها وَأَخَذَ يَقْرِضُ الشَّبَكَةَ، حَتّى صَنَعَ فِيها فَتْحَةً، خَرَجَتْ مِنْها الْحَماماتُ واحِدَةً بَعْدَ واحِدَةٍ.\nوَعَرَفَ الْفَأْرُ الْقِصَّةَ، فَقالَ لِلْحَمامِ، حَقًّا! هَذا فَضْلُ التَّعاوُنِ وَحُسْنِ الرَّأْيِ.';
  T['arabic-6'] = { title: 'اختبار تحديد المستوى — لغتي · المستوى السادس', items: [
    { skill: 0, type: 'count', q: 'اقرأ النص التالي بالحركات:', max: 95, text: HAMAM },
    { skill: 1, type: 'inputs', q: 'اختر المعنى المناسب للكلمات:', blanks: [choose('يُفْلِتَ', ['يَقْطَعَ', 'يَهْرُبَ', 'يَأْكُلَ'], 'يَهْرُبَ'), choose('وَراءَهُ', ['فَوْقَهُ', 'أَمامَهُ', 'خَلْفَهُ'], 'خَلْفَهُ'), choose('مُحْكَمَة', ['مُتْقَنَة', 'جَدِيدَة', 'صَغِيرَة'], 'مُتْقَنَة')] },
    { skill: 2, type: 'inputs', q: 'اختر الأضداد المناسبة للكلمات:', blanks: [choose('هَبَطَ', ['وَقَعَ', 'طارَ', 'أَسْرَعَ'], 'طارَ'), choose('خَرَجَتْ', ['طارَتْ', 'وَقَفَتْ', 'دَخَلَتْ'], 'دَخَلَتْ'), choose('نَشِيطَة', ['سَرِيعَة', 'كَسُولَة', 'قَوِيَّة'], 'كَسُولَة')] },
    { skill: 3, type: 'inputs', q: 'أجب عن الأسئلة التالية:', blanks: [
      choose('مَنِ الَّتِي كانَتْ تَتَقَدَّمُ الْحَمامَ؟', ['الْحَمامَةُ الْمُطَوَّقَةُ', 'الْفَأْرُ', 'الصَّيّادُ'], 'الْحَمامَةُ الْمُطَوَّقَةُ'),
      choose('عَنْ أَيِّ شَيْءٍ كانَ يَبْحَثُ الْحَمامُ؟', ['عَنْ حَبٍّ يَأْكُلُهُ', 'عَنْ عُشٍّ جَدِيدٍ', 'عَنِ الْماءِ'], 'عَنْ حَبٍّ يَأْكُلُهُ'),
      choose('كَيْفَ نَجا الْحَمامُ مِنَ الشَّبَكَةِ؟', ['بِالتَّعاوُنِ وَالْعَمَلِ مَعًا', 'بِمُساعَدَةِ الصَّيّادِ', 'طارَتْ كُلُّ حَمامَةٍ وَحْدَها'], 'بِالتَّعاوُنِ وَالْعَمَلِ مَعًا')] },
    { skill: 4, type: 'choice', q: 'ماذا نَسْتَفِيدُ مِنْ هَذِهِ الْقِصَّةِ؟ (الفكرة الرئيسة)', options: ['فَضْلُ التَّعاوُنِ وَحُسْنُ الرَّأْيِ', 'الْحَمامُ يُحِبُّ الْحَبَّ', 'الْفَأْرُ حَيَوانٌ صَغِيرٌ'], answer: 0 }
  ] };

  window.DIAG_TESTS = T;
})();
