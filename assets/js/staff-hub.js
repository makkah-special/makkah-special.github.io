/* ============================================================
   لوحتا الموجه الطلابي ووكيل الشؤون التعليمية — مبنيتان على LeaderHub
   الموجه الطلابي: التقارير النفسية والطبية (رفع/استبدال)، سجل الإرشاد ودراسة الحالة، الإحالات وخطاب الإحالة،
                   متابعة الغياب، تقرير أعمال التوجيه. السجل سري (الموجه + مدير المدرسة فقط).
   الوكيل: الحضور والغياب، الجداول الدراسية، المعلمون والإسناد، الخطط (مع طلب تعديل)، المؤشرات، المناهج، التقارير.
   ============================================================ */
(function () {
  'use strict';
  var A = null; // LeaderHub.api
  var E = function (s) { return A.E(s); }, AR = function (v) { return A.AR(v); };
  var PN = { yaseer: 'يسير التعليمي', dumaj: 'الدمج الفكري' };
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
  var TT_NAMES = { suhaimy: 'محمد السهيمي', alqarni: 'زين العابدين القرني', alghamdi: 'علي الغامدي', almalki: 'علي المالكي', alyani: 'حسن العلياني', husain: 'حسين الكبيشي', saad: 'سعد الزهراني', rami: 'رامي المالكي' };
  var REP = { psych: ['🧠', 'التقرير النفسي الموحد'], medical: ['🏥', 'التقرير الطبي'] };
  var S_TYPES = ['جلسة إرشاد فردي', 'جلسة إرشاد جماعي', 'دراسة حالة', 'لقاء ولي الأمر', 'متابعة غياب', 'متابعة سلوك', 'متابعة تحصيل', 'تعزيز وتحفيز', 'أخرى'];
  var R_TO = ['وحدة القياس والتشخيص', 'أخصائي النطق والتخاطب', 'الوحدة الصحية / طبيب', 'الأخصائي النفسي', 'الضمان / الخدمات الاجتماعية', 'أخرى'];
  var R_ST = { sent: ['📤', 'أُرسلت', 'wt'], done: ['🧪', 'تم الفحص', 'wt'], report: ['✅', 'وصل التقرير', 'ok'] };
  var CS = { idx: {}, can: false, loaded: false };

  function today() { return new Date().toISOString().slice(0, 10); }
  function sess() { return (window.MAAK && MAAK.session()) || {}; }
  function me() { var s = sess(); return (s.user && s.user.name) || ''; }
  function rowsOf(p) { return A.H.rows.filter(function (r) { return !p || r.prog === p; }); }
  function stuKey(r) { return r.prog + ':' + r.s.pin; }
  function byKey(k) { var p = k.split(':'); return A.H.rows.filter(function (r) { return r.prog === p[0] && String(r.s.pin) === p[1]; })[0]; }
  function chip(t, c) { return '<span class="pl ' + (c || 'no') + '">' + t + '</span>'; }
  function kp(ic, l, v, sub, col) { return '<div class="k"><i>' + ic + '</i><small>' + l + '</small><b style="color:' + (col || '#2E2148') + '">' + v + '</b><small>' + (sub || '') + '</small></div>'; }
  function dt(d) { if (!d) return ''; try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d + (d.length === 10 ? 'T12:00:00' : ''))); } catch (e) { return d; } }
  function opt(L, v) { return L.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + E(x) + '</option>'; }).join(''); }
  var FCSS = '#lh .fm,#lh-md .fm{display:grid;grid-template-columns:1fr 1fr;gap:8px}#lh-md .fm label{font-size:12px;font-weight:800;color:#6E5F82;display:flex;flex-direction:column;gap:4px}#lh-md .fm .w{grid-column:1/-1}#lh-md .fm input,#lh-md .fm select,#lh-md .fm textarea{font:600 14px Tajawal,Cairo,sans-serif;border:1.5px solid #E6DDF3;border-radius:10px;padding:8px 10px;background:#fff}#lh-md .fm textarea{min-height:70px;resize:vertical}#lh-md .it{border:1px solid #EEE7F8;border-radius:12px;padding:10px 12px;margin-bottom:8px;background:#FCFBFE}#lh-md .it b{font-size:13.5px}#lh-md .it p{margin:4px 0 0;font-size:13px;white-space:pre-wrap;color:#3F2E63}#lh-md .it small{color:#7A6B93}#lh .sel{font:700 13px Tajawal,Cairo,sans-serif;border:1.5px solid #E6DDF3;border-radius:10px;padding:6px 10px;background:#fff}#lh .ttb td,#lh .ttb th{text-align:center;font-size:12px}#lh .ttb td small{display:block;color:#7A6B93}@media(max-width:700px){#lh-md .fm{grid-template-columns:1fr}}';
  function css() { if (document.getElementById('sh-css')) return; var s = document.createElement('style'); s.id = 'sh-css'; s.textContent = FCSS; document.head.appendChild(s); }

  // ---------------- التقارير النفسية والطبية ----------------
  function repOf(r, k) { return (r.d && r.d.reportFiles && r.d.reportFiles[k]) || null; }
  function repCell(r, k, canUp) {
    var f = repOf(r, k), id = stuKey(r) + ':' + k;
    var view = f ? '<a class="bt o" target="_blank" href="' + E(window.MK_REPORTS ? MK_REPORTS.publicUrl(r.prog, k, r.s.pin, f.ext || 'pdf') : '#') + '">👁️</a> ' : '';
    var up = canUp ? '<label class="bt' + (f ? ' o' : '') + '" style="cursor:pointer">📤 ' + (f ? 'استبدال' : 'رفع') + '<input type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" data-up="' + id + '" style="display:none"></label>' : '';
    return '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">' + (f ? chip('✅ ' + E(/^\d{4}-\d{2}-\d{2}/.test(f.date || '') ? new Date(f.date.slice(0, 10) + 'T12:00:00').toLocaleDateString('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }) : (f.date || 'مرفوع')), 'ok') : chip('— لم يُرفع', 'no')) + view + up + '</div>' + (f && f.by ? '<div style="font-size:11px;color:#7A6B93;margin-top:2px">' + E(f.by) + '</div>' : '');
  }
  function vReports(v, canUp) {
    var f = A.H.repF || 'all', L = rowsOf().filter(function (r) { return f === 'all' || (f === 'none' ? !repOf(r, 'psych') : r.prog === f); });
    var n = rowsOf().filter(function (r) { return repOf(r, 'psych'); }).length;
    v.innerHTML = '<div class="kp">' + kp('🎓', 'الطلاب', AR(rowsOf().length)) + kp('🧠', 'لديهم تقرير نفسي', AR(n), 'من ' + AR(rowsOf().length), '#15803D') + kp('⚠️', 'بدون تقرير نفسي', AR(rowsOf().length - n), 'يحتاج متابعة', '#B45309') + kp('🏥', 'تقارير طبية', AR(rowsOf().filter(function (r) { return repOf(r, 'medical'); }).length)) + '</div>' +
      '<div class="cd"><h3>🧠 التقارير النفسية والطبية' + (canUp ? '<small style="font-weight:600;color:#7A6B93;font-size:12px">ما ترفعه يظهر للمعلم والمشرفين وولي الأمر في ملف الطالب</small>' : '') + '</h3><div class="ch">' +
      [['all', 'الكل'], ['yaseer', '🎯 يسير'], ['dumaj', '🧩 الدمج'], ['none', '⚠️ بدون تقرير نفسي']].map(function (c) { return '<button class="' + (f === c[0] ? 'on' : '') + '" data-repf="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      '<div style="overflow-x:auto"><table class="tb"><tr><th>الطالب</th><th>البرنامج / الصف</th><th>🧠 التقرير النفسي</th><th>🏥 التقرير الطبي</th></tr>' +
      L.map(function (r) { return '<tr><td><button class="bt o" data-stu="' + stuKey(r) + '" style="font-size:13px">' + E(r.s.name) + '</button></td><td>' + A.PROG[r.prog].short + ' · ' + A.GR[r.g] + '</td><td>' + repCell(r, 'psych', canUp) + '</td><td>' + repCell(r, 'medical', canUp) + '</td></tr>'; }).join('') + '</table></div></div>';
  }
  async function upload(id, file) {
    var p = id.split(':'), r = byKey(p[0] + ':' + p[1]), k = p[2]; if (!r || !file) return;
    if (file.size > 10 * 1024 * 1024) return A.toast('⚠️ الملف أكبر من 10 ميجا — صغّره ثم أعد المحاولة');
    A.toast('⏳ جارٍ رفع ' + REP[k][1] + '...');
    var ext = await MK_REPORTS.upload(r.prog, k, r.s.pin, file);
    if (!ext) return A.toast('⚠️ تعذر رفع الملف');
    try { var x = await MAAK.json('cs_repidx', { prog: r.prog, pin: r.s.pin, key: k, val: { ext: ext, name: file.name, date: A.hijri() } }); r.d.reportFiles = x.reportFiles; } catch (e) { return A.toast('⚠️ ' + e.message); }
    A.toast('✅ تم رفع ' + REP[k][1] + ' — ' + r.s.name); A.go(A.H.view);
  }

  // ---------------- سجل الإرشاد ----------------
  async function loadIdx() { try { var r = await MAAK.json('cs_list'); CS.idx = r.items || {}; CS.can = !!(r.can && r.can.write); } catch (e) { CS.idx = {}; CS.can = false; } CS.loaded = true; }
  function vCases(v) {
    var q = (A.H.csq || '').trim(), L = rowsOf().filter(function (r) { return !q || String(r.s.name).indexOf(q) >= 0; });
    L.sort(function (a, b) { var x = CS.idx[stuKey(a)], y = CS.idx[stuKey(b)]; return (y ? 1 : 0) - (x ? 1 : 0) || String((y || {}).last || '').localeCompare(String((x || {}).last || '')); });
    var I = CS.idx, ks = Object.keys(I), ses = 0, due = 0; ks.forEach(function (k) { ses += I[k].s || 0; if (I[k].follow && I[k].follow <= addDays(7)) due++; });
    v.innerHTML = '<div class="kp">' + kp('📝', 'طلاب لهم سجل إرشاد', AR(ks.length)) + kp('🗣️', 'الجلسات والمتابعات', AR(ses)) + kp('⏰', 'متابعات خلال أسبوع', AR(due), '', '#B45309') + kp('🔁', 'إحالات مفتوحة', AR(ks.reduce(function (a, k) { return a + (I[k].open || 0); }, 0)), '', '#9D174D') + '</div>' +
      '<div class="cd"><h3><span>📝 سجل الإرشاد ودراسة الحالة</span><span class="sr">🔍<input id="cs-q" placeholder="ابحث باسم الطالب..." value="' + E(q) + '"></span></h3>' +
      '<div style="font-size:12.5px;color:#6E5F82;margin:-4px 0 10px">🔒 السجل سري: يطّلع عليه الموجه الطلابي ومدير المدرسة فقط.</div>' +
      '<div style="overflow-x:auto"><table class="tb"><tr><th>الطالب</th><th>البرنامج / الصف</th><th>الجلسات</th><th>آخر جلسة</th><th>المتابعة القادمة</th><th>الإحالات</th><th></th></tr>' +
      L.map(function (r) { var x = I[stuKey(r)] || {}; return '<tr><td><b>' + E(r.s.name) + '</b></td><td>' + A.PROG[r.prog].short + ' · ' + A.GR[r.g] + '</td><td>' + AR(x.s || 0) + '</td><td>' + (x.last ? E(dt(x.last)) : '—') + '</td><td>' + (x.follow ? chip('⏰ ' + E(dt(x.follow)), x.follow <= addDays(7) ? 'wt' : 'no') : '—') + '</td><td>' + (x.r ? AR(x.r) + (x.open ? ' ' + chip(AR(x.open) + ' مفتوحة', 'rv') : '') : '—') + '</td><td><button class="bt" data-cs="' + stuKey(r) + '">📂 فتح السجل</button></td></tr>'; }).join('') + '</table></div></div>';
  }
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  async function openCase(k, tab) {
    var r = byKey(k); if (!r) return; A.H.csCur = k; A.H.csTab = tab || A.H.csTab || 'sessions';
    var C; try { C = await MAAK.json('cs_get', { prog: r.prog, pin: r.s.pin }); } catch (e) { return A.toast('⚠️ ' + e.message); }
    CS.cur = C; CS.can = !!(C.can && C.can.write); drawCase(r, C);
  }
  function drawCase(r, C, edit) {
    var t = A.H.csTab, S = C.sessions || [], RF = C.refs || [], w = CS.can;
    var tabs = '<div class="ch" style="margin:0 0 10px">' + [['sessions', '🗣️ الجلسات والمتابعات (' + AR(S.length) + ')'], ['refs', '🔁 الإحالات (' + AR(RF.length) + ')']].map(function (c) { return '<button class="bt ' + (t === c[0] ? '' : 'o') + '" data-cst="' + c[0] + '">' + c[1] + '</button>'; }).join(' ') + '</div>';
    var e = edit || {}, form = '';
    if (w && t === 'sessions') form = '<div class="it" style="background:#F7F3FD"><b>' + (e.id ? '✏️ تعديل' : '➕ إضافة') + ' جلسة / متابعة</b><div class="fm" style="margin-top:8px" data-form="s" data-id="' + E(e.id || '') + '">' +
      '<label>التاريخ<input type="date" name="date" value="' + E(e.date || today()) + '"></label><label>النوع<select name="type">' + opt(S_TYPES, e.type || S_TYPES[0]) + '</select></label>' +
      '<label class="w">الموضوع / سبب الجلسة<input name="topic" value="' + E(e.topic || '') + '" placeholder="مثال: تشتت الانتباه داخل الفصل"></label>' +
      '<label class="w">الملاحظات وما تم<textarea name="notes">' + E(e.notes || '') + '</textarea></label>' +
      '<label class="w">التوصيات والإجراءات<textarea name="rec" style="min-height:50px">' + E(e.rec || '') + '</textarea></label>' +
      '<label>الحضور<input name="attend" value="' + E(e.attend || '') + '" placeholder="الطالب / ولي الأمر / المعلم"></label><label>موعد المتابعة القادمة<input type="date" name="follow" value="' + E(e.follow || '') + '"></label>' +
      '<div class="w ms"><button class="bt g" data-cssave="s">💾 حفظ</button>' + (e.id ? '<button class="bt o" data-csnew="1">إلغاء</button>' : '') + '</div></div></div>';
    if (w && t === 'refs') form = '<div class="it" style="background:#F7F3FD"><b>' + (e.id ? '✏️ تعديل' : '➕ إحالة جديدة') + '</b><div class="fm" style="margin-top:8px" data-form="r" data-id="' + E(e.id || '') + '">' +
      '<label>التاريخ<input type="date" name="date" value="' + E(e.date || today()) + '"></label><label>جهة الإحالة<select name="to">' + opt(R_TO, e.to || R_TO[0]) + '</select></label>' +
      '<label class="w">سبب الإحالة والمطلوب<textarea name="reason" placeholder="مثال: إعادة القياس النفسي وفحص النطق لتحديد المكان التربوي المناسب">' + E(e.reason || '') + '</textarea></label>' +
      '<label>الحالة<select name="status">' + Object.keys(R_ST).map(function (k) { return '<option value="' + k + '"' + ((e.status || 'sent') === k ? ' selected' : '') + '>' + R_ST[k][0] + ' ' + R_ST[k][1] + '</option>'; }).join('') + '</select></label><label>ملاحظة / رقم الخطاب<input name="note" value="' + E(e.note || '') + '"></label>' +
      '<div class="w ms"><button class="bt g" data-cssave="r">💾 حفظ</button>' + (e.id ? '<button class="bt o" data-csnew="1">إلغاء</button>' : '') + '</div></div></div>';
    var list = t === 'sessions' ? (S.length ? S.map(function (x) { return '<div class="it"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>' + E(x.type || '') + (x.topic ? ' — ' + E(x.topic) : '') + '</b><small>' + E(dt(x.date)) + (x.by ? ' · ' + E(x.by) : '') + '</small>' + (w ? '<span class="ms"><button class="bt o" data-csed="s:' + x.id + '">✏️</button><button class="bt w" data-csdel="s:' + x.id + '">🗑️</button></span>' : '') + '</div>' + (x.notes ? '<p>' + E(x.notes) + '</p>' : '') + (x.rec ? '<p><b style="font-size:12px">التوصيات:</b> ' + E(x.rec) + '</p>' : '') + ((x.attend || x.follow) ? '<small>' + (x.attend ? '👥 ' + E(x.attend) : '') + (x.follow ? ' · ⏰ المتابعة: ' + E(dt(x.follow)) : '') + '</small>' : '') + '</div>'; }).join('') : '<div class="em">لا توجد جلسات مسجلة بعد</div>')
      : (RF.length ? RF.map(function (x) { var st = R_ST[x.status] || R_ST.sent; return '<div class="it"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>🔁 ' + E(x.to || '') + '</b>' + chip(st[0] + ' ' + st[1], st[2]) + '<small>' + E(dt(x.date)) + (x.note ? ' · ' + E(x.note) : '') + '</small><span class="ms"><button class="bt o" data-csprint="' + x.id + '">🖨️ خطاب الإحالة</button>' + (w ? '<button class="bt o" data-csed="r:' + x.id + '">✏️</button><button class="bt w" data-csdel="r:' + x.id + '">🗑️</button>' : '') + '</span></div>' + (x.reason ? '<p>' + E(x.reason) + '</p>' : '') + '</div>'; }).join('') : '<div class="em">لا توجد إحالات</div>');
    A.md('<div class="hd"><div class="av">' + E(String(r.s.name || '؟').charAt(0)) + '</div><div><b>📝 سجل الإرشاد — ' + E(r.s.name) + '</b><small>' + A.PROG[r.prog].name + ' · ' + E(r.s.grade || A.GR[r.g]) + ' · 🔒 سري</small></div><button class="x" data-close="1">✕</button></div><div class="bd">' +
      '<div class="ms" style="margin-bottom:10px"><button class="bt o" data-stu="' + stuKey(r) + '">🎓 ملف الطالب</button><button class="bt o" data-csall="1">🖨️ طباعة السجل</button></div>' + tabs + form + list + '</div>');
  }
  async function saveCase(kind, box) {
    var r = byKey(A.H.csCur); if (!r) return; var it = { id: box.dataset.id || undefined };
    box.querySelectorAll('[name]').forEach(function (x) { it[x.name] = x.value.trim(); });
    if (kind === 's' && !it.topic && !it.notes) return A.toast('⚠️ اكتب الموضوع أو الملاحظات');
    if (kind === 'r' && !it.reason) return A.toast('⚠️ اكتب سبب الإحالة');
    try { var C = await MAAK.json('cs_save', { prog: r.prog, pin: r.s.pin, name: r.s.name, kind: kind === 'r' ? 'ref' : 'session', item: it }); CS.cur = C; await loadIdx(); drawCase(r, C); A.toast('✅ تم الحفظ'); } catch (e) { A.toast('⚠️ ' + e.message); }
  }
  async function delCase(spec) {
    var p = spec.split(':'), r = byKey(A.H.csCur); if (!r || !confirm('حذف هذا السجل؟')) return;
    try { var C = await MAAK.json('cs_del', { prog: r.prog, pin: r.s.pin, name: r.s.name, kind: p[0] === 'r' ? 'ref' : 'session', id: p[1] }); CS.cur = C; await loadIdx(); drawCase(r, C); A.toast('🗑️ تم الحذف'); } catch (e) { A.toast('⚠️ ' + e.message); }
  }
  function head(base, t) { return '<table class="hd"><tr><td style="text-align:right;width:36%">المملكة العربية السعودية<br>وزارة التعليم<br>الإدارة العامة للتعليم بمحافظة جدة<br>متوسطة مكة المكرمة — قسم ذوي الإعاقة</td><td style="text-align:center"><img src="' + base + 'assets/plans/img/moe.jpg" style="height:76px"></td><td style="text-align:left;width:36%">' + E(t) + '<br>' + E(A.hijri()) + '</td></tr></table>'; }
  function printWin(title, body) {
    var w = window.open('', '_blank'); if (!w) return; var base = location.href.replace(/[^/]*$/, '');
    w.document.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + E(title) + '</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;800&display=swap"><style>@page{size:A4;margin:12mm}body{font-family:Tajawal,Tahoma,sans-serif;direction:rtl;margin:0;padding:8px 12px;font-size:14px;color:#111}table{width:100%;border-collapse:collapse;margin:8px 0}td,th{border:1px solid #777;padding:6px 8px;font-size:13px}th{background:#EDE6F8}.hd td{border:0;font-weight:700;font-size:12.5px}h2{text-align:center;color:#3F2E63;margin:10px 0}.box{border:1px solid #999;border-radius:6px;padding:8px 10px;margin:8px 0;min-height:40px;white-space:pre-wrap}.sg{display:flex;gap:16px;margin-top:26px}.sg div{flex:1;border:1px solid #999;border-radius:8px;padding:10px;text-align:center;min-height:70px}.tools{background:#4C2F7A;color:#fff;padding:8px;display:flex;justify-content:space-between;margin:-8px -12px 8px}.tools button{font-family:inherit;border:0;border-radius:8px;padding:5px 12px;font-weight:800}@media print{.tools{display:none}}</style></head><body><div class="tools"><span>' + E(title) + '</span><button onclick="print()">🖨️ طباعة</button></div>' + head(base, title) + body + '</body></html>');
    w.document.close();
  }
  function printRef(id) {
    var r = byKey(A.H.csCur), C = CS.cur || {}, x = (C.refs || []).filter(function (y) { return y.id === id; })[0]; if (!r || !x) return; var d = r.d || {};
    printWin('خطاب إحالة', '<h2>إحالة طالب — ' + E(x.to) + '</h2><p>المكرم / مدير ' + E(x.to) + ' &nbsp;&nbsp; وفقه الله</p><p>السلام عليكم ورحمة الله وبركاته، وبعد:</p><p>نظراً لما لوحظ على الطالب الموضحة بياناته أدناه، نأمل منكم التكرم بإجراء اللازم وإفادتنا بالنتائج والتوصيات.</p>' +
      '<table><tr><th>اسم الطالب</th><th>السجل المدني / الإقامة</th><th>الجنسية</th><th>الصف</th><th>البرنامج</th></tr><tr><td>' + E(r.s.name) + '</td><td>' + E(d.id_full || r.s.id_full || '') + '</td><td>' + E(d.nationality || '') + '</td><td>' + E(r.s.grade || '') + '</td><td>' + E(PN[r.prog]) + '</td></tr><tr><th>العمر</th><th>تاريخ الميلاد</th><th>رقم التواصل</th><th colspan="2">التشخيص الحالي</th></tr><tr><td>' + E(d.age || '') + '</td><td>' + E(d.birthdate || '') + '</td><td>' + E(d.phone || r.s.phone || '') + '</td><td colspan="2">' + E(d.diagnosis || '') + '</td></tr></table>' +
      '<b>سبب الإحالة والمطلوب:</b><div class="box">' + E(x.reason || '') + '</div>' + (x.note ? '<b>ملاحظة:</b><div class="box" style="min-height:0">' + E(x.note) + '</div>' : '') + '<p>تاريخ الإحالة: ' + E(dt(x.date)) + '</p><p style="text-align:center">شاكرين تعاونكم،،،</p>' +
      '<div class="sg"><div><b>الموجه الطلابي</b><br><br>' + E(x.by || me()) + '<br>التوقيع: ............</div><div><b>مدير المدرسة</b><br><br>..........................<br>التوقيع: ............</div></div>');
  }
  function printCase() {
    var r = byKey(A.H.csCur), C = CS.cur || {}; if (!r) return;
    printWin('سجل الإرشاد — ' + r.s.name, '<h2>سجل الإرشاد ودراسة الحالة — سري</h2><table><tr><th>الطالب</th><td>' + E(r.s.name) + '</td><th>البرنامج / الصف</th><td>' + E(PN[r.prog]) + ' — ' + E(r.s.grade || '') + '</td></tr></table>' +
      '<table><tr><th>التاريخ</th><th>النوع</th><th>الموضوع</th><th>الملاحظات</th><th>التوصيات</th><th>المتابعة</th></tr>' + ((C.sessions || []).map(function (x) { return '<tr><td>' + E(dt(x.date)) + '</td><td>' + E(x.type) + '</td><td>' + E(x.topic) + '</td><td>' + E(x.notes) + '</td><td>' + E(x.rec) + '</td><td>' + E(dt(x.follow)) + '</td></tr>'; }).join('') || '<tr><td colspan="6">لا توجد جلسات</td></tr>') + '</table>' +
      '<table><tr><th>التاريخ</th><th>جهة الإحالة</th><th>السبب</th><th>الحالة</th></tr>' + ((C.refs || []).map(function (x) { return '<tr><td>' + E(dt(x.date)) + '</td><td>' + E(x.to) + '</td><td>' + E(x.reason) + '</td><td>' + E((R_ST[x.status] || R_ST.sent)[1]) + '</td></tr>'; }).join('') || '<tr><td colspan="4">لا توجد إحالات</td></tr>') + '</table>' +
      '<div class="sg"><div><b>الموجه الطلابي</b><br><br>' + E(me()) + '</div><div><b>مدير المدرسة</b><br><br>..........................</div></div>');
  }
  async function vRefs(v) {
    v.innerHTML = '<div class="cd em">⏳ جارٍ تجميع الإحالات...</div>';
    var ks = Object.keys(CS.idx).filter(function (k) { return CS.idx[k].r; }), all = [];
    await Promise.all(ks.map(async function (k) { var p = k.split(':'); try { var C = await MAAK.json('cs_get', { prog: p[0], pin: p[1] }); (C.refs || []).forEach(function (x) { all.push({ k: k, x: x, name: C.name || (byKey(k) || { s: {} }).s.name }); }); } catch (e) {} }));
    all.sort(function (a, b) { return String(b.x.date).localeCompare(String(a.x.date)); });
    var f = A.H.rff || 'open', L = all.filter(function (a) { return f === 'all' || (f === 'open' ? a.x.status !== 'report' : a.x.status === 'report'); });
    v.innerHTML = '<div class="cd"><h3>🔁 الإحالات</h3><div class="ch">' + [['open', '⏳ مفتوحة'], ['done', '✅ وصل التقرير'], ['all', '📋 الكل']].map(function (c) { return '<button class="' + (f === c[0] ? 'on' : '') + '" data-rff="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      (L.length ? '<div style="overflow-x:auto"><table class="tb"><tr><th>التاريخ</th><th>الطالب</th><th>جهة الإحالة</th><th>السبب</th><th>الحالة</th><th></th></tr>' + L.map(function (a) { var st = R_ST[a.x.status] || R_ST.sent; return '<tr><td>' + E(dt(a.x.date)) + '</td><td><b>' + E(a.name) + '</b></td><td>' + E(a.x.to) + '</td><td style="max-width:320px">' + E(String(a.x.reason || '').slice(0, 120)) + '</td><td>' + chip(st[0] + ' ' + st[1], st[2]) + '</td><td><button class="bt o" data-csref="' + a.k + '">فتح</button></td></tr>'; }).join('') + '</table></div>' : '<div class="em">لا توجد إحالات في هذا التصنيف — أضف الإحالة من «سجل الإرشاد» ← الطالب ← الإحالات</div>') + '</div>';
  }

  // ---------------- الحضور والغياب ----------------
  var ATT = { files: null };
  async function loadAtt() {
    if (ATT.files) return ATT.files; var out = [];
    for (var p of ['yaseer', 'dumaj']) {
      var L = []; try { L = await MAAK.json('list', { prefix: p + '/attendance/' }); } catch (e) { L = []; }
      var names = (Array.isArray(L) ? L : []).map(function (x) { return x.name; }).filter(function (n) { return /^attendance-\d{4}-\d{2}-\d{2}\.json$/.test(n); }).sort().slice(-40);
      var got = await Promise.all(names.map(function (n) { return MAAK.json('get', { path: p + '/attendance/' + n }).catch(function () { return null; }); }));
      got.forEach(function (g, i) { if (g && g.data) out.push({ prog: p, wk: names[i].slice(11, 21), data: g.data }); });
    }
    ATT.files = out; return out;
  }
  function absOf(files) {
    var M = {}; files.forEach(function (f) { Object.keys(f.data || {}).forEach(function (pin) { var rec = f.data[pin] || {}, k = f.prog + ':' + pin; M[k] = M[k] || { a: 0, l: 0, e: 0, p: 0, last: '' }; for (var i = 0; i < 5; i++) { var x = rec['d' + i]; if (x === 'a') { M[k].a++; if (f.wk > M[k].last) M[k].last = f.wk; } else if (x === 'l') M[k].l++; else if (x === 'e') M[k].e++; else if (x === 'p') M[k].p++; } }); });
    return M;
  }
  async function vAtt(v, opts) {
    v.innerHTML = '<div class="cd em">⏳ جارٍ تجميع سجلات الحضور...</div>';
    var files = await loadAtt(), wks = Array.from(new Set(files.map(function (f) { return f.wk; }))).sort().reverse();
    var wk = A.H.attWk || wks[0] || '', cur = files.filter(function (f) { return f.wk === wk; }), M = absOf(files), W = absOf(cur);
    var tot = { a: 0, l: 0, e: 0, p: 0 }; Object.keys(W).forEach(function (k) { ['a', 'l', 'e', 'p'].forEach(function (t) { tot[t] += W[k][t]; }); });
    var marked = tot.a + tot.l + tot.e + tot.p, rate = marked ? Math.round((tot.p + tot.l) * 100 / marked) : 0;
    var byProg = ['yaseer', 'dumaj'].map(function (p) { var s = { a: 0, n: 0 }; Object.keys(W).forEach(function (k) { if (k.indexOf(p + ':') === 0) { s.a += W[k].a; s.n += W[k].a + W[k].l + W[k].e + W[k].p; } }); var f = cur.filter(function (x) { return x.prog === p; }).length; return '<div class="td"><div class="ic" style="background:' + A.PROG[p].bg + '">' + A.PROG[p].icon + '</div><div><b>' + A.PROG[p].name + '</b><small>' + (f ? 'نسبة الحضور ' + AR(s.n ? Math.round((s.n - s.a) * 100 / s.n) : 0) + '٪ · ' + AR(s.a) + ' يوم غياب هذا الأسبوع' : '⚠️ لم يُرصد حضور هذا الأسبوع') + '</small></div></div>'; }).join('');
    var top = Object.keys(M).map(function (k) { return { k: k, r: byKey(k), m: M[k] }; }).filter(function (x) { return x.r && x.m.a > 0; }).sort(function (a, b) { return b.m.a - a.m.a; });
    v.innerHTML = '<div class="kp">' + kp('✅', 'نسبة الحضور (الأسبوع)', AR(rate) + '٪', wk ? 'أسبوع ' + E(dt(wk)) : 'لا توجد سجلات', '#15803D') + kp('❌', 'أيام الغياب (الأسبوع)', AR(tot.a), '', '#B91C1C') + kp('⏰', 'التأخر (الأسبوع)', AR(tot.l), '', '#B45309') + kp('⚠️', 'طلاب غيابهم ٣ أيام فأكثر', AR(top.filter(function (x) { return x.m.a >= 3; }).length), 'منذ بداية السجلات', '#9D174D') + '</div>' +
      '<div class="g2"><div class="cd"><h3><span>🚸 الطلاب الأكثر غياباً</span>' + (wks.length ? '<select class="sel" id="att-wk">' + wks.map(function (w) { return '<option value="' + w + '"' + (w === wk ? ' selected' : '') + '>أسبوع ' + E(dt(w)) + '</option>'; }).join('') + '</select>' : '') + '</h3>' +
      (top.length ? '<div style="overflow-x:auto"><table class="tb"><tr><th>الطالب</th><th>البرنامج / الصف</th><th>غياب</th><th>تأخر</th><th>بعذر</th><th>آخر غياب</th><th></th></tr>' + top.slice(0, 40).map(function (x) { return '<tr><td><b>' + E(x.r.s.name) + '</b></td><td>' + A.PROG[x.r.prog].short + ' · ' + A.GR[x.r.g] + '</td><td>' + chip(AR(x.m.a) + ' يوم', x.m.a >= 3 ? 'rv' : 'wt') + '</td><td>' + AR(x.m.l) + '</td><td>' + AR(x.m.e) + '</td><td>' + E(dt(x.m.last)) + '</td><td>' + (opts && opts.counsel ? '<button class="bt o" data-csabs="' + x.k + '">📝 متابعة</button>' : '<button class="bt o" data-stu="' + x.k + '">الملف</button>') + '</td></tr>'; }).join('') + '</table></div>' : '<div class="em">✅ لا يوجد غياب مسجّل</div>') + '</div>' +
      '<div class="cd"><h3>📊 الحضور حسب البرنامج</h3>' + byProg + '<div style="font-size:12px;color:#7A6B93;margin-top:8px">يرصد الحضور معلمو البرنامجين من صفحات الحضور. الأرقام من آخر ' + AR(wks.length) + ' أسبوع مسجّل.</div></div></div>';
  }

  // ---------------- الجداول الدراسية ----------------
  async function tt(key) { try { var r = await MAAK.json('db', { method: 'GET', table: 'teacher_portfolios', query: 'teacher_key=eq.' + encodeURIComponent(key) + '&select=data' }); return (Array.isArray(r) && r[0] && r[0].data) || null; } catch (e) { return null; } }
  var DJG = ['أول متوسط', 'ثاني متوسط', 'ثالث متوسط'], DJ_P = 7, Y_P = 6;
  // تصميم الجداول: خانة ملوّنة بلون المعلم + دائرة أول حرف + شرائح الأسماء
  var TTC = { saad: ['#5B3E96', '#F1EBFA'], husain: ['#0F766E', '#E3F5F1'], rami: ['#B45309', '#FDF1DC'] }, TTP = [['#1D4ED8', '#E5ECFD'], ['#3B5B92', '#E8EEF8'], ['#4D7C0F', '#EEF7DD'], ['#0E7490', '#E0F4F8'], ['#7C2D12', '#FBEDE5'], ['#6D28D9', '#F0EAFE']];
  function ttCol(k) { if (!k) return ['#6E5F82', '#F3F0F8']; if (!TTC[k]) TTC[k] = TTP[(Object.keys(TTC).length - 3) % TTP.length]; return TTC[k]; }
  var TT_CSS = '.ttb2{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;min-width:760px;background:#fff}.ttb2 th{background:linear-gradient(135deg,#2B1B4E,#5B3E96);color:#fff;padding:10px 4px;font-size:12.5px;font-weight:800;text-align:center}.ttb2 tr:first-child th:first-child{border-radius:0 16px 0 0;width:74px}.ttb2 tr:first-child th:last-child{border-radius:16px 0 0 0}.ttb2 td{padding:5px;vertical-align:top;border-bottom:1px solid #F1ECF8;border-inline-start:1px solid #F1ECF8;height:80px}.ttb2 td.dd{background:#3F2E63;color:#fff;font-weight:900;text-align:center;vertical-align:middle;font-size:13px}.ttc{border-radius:14px;padding:7px;display:flex;flex-direction:column;gap:4px;margin-bottom:4px}.ttc:last-child{margin-bottom:0}.tth{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800}.ttav{width:21px;height:21px;border-radius:50%;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:900;flex:none}.ttch{background:rgba(255,255,255,.88);border-radius:8px;padding:3px 7px;font-size:11.5px;font-weight:700;color:#2E2148}.tte{height:100%;min-height:68px;border-radius:14px;background:repeating-linear-gradient(135deg,#FAF8FD 0 8px,#F4F0FA 8px 16px)}';
  function cellHTML(c) {
    if (!c) return '<td><div class="tte"></div></td>';
    var L = Array.isArray(c.list) ? c.list : [c];
    var h = L.map(function (x) {
      if (!x) return ''; var t = TT_NAMES[x.teacher] || x.teacher || '', col = ttCol(x.teacher), av = '<span class="ttav" style="background:' + col[0] + '">' + E((t || '؟').replace(/^أ\.\s*/, '').trim()[0] || '؟') + '</span>';
      if (x.students && x.students.length) { var subs = []; x.students.forEach(function (s) { var k = s.subject === 'رياضيات' ? '🔢 رياضيات' : '📖 لغتي'; if (subs.indexOf(k) < 0) subs.push(k); }); return '<div class="ttc" style="background:' + col[1] + '"><div class="tth" style="color:' + col[0] + '">' + av + E(t.split(' ')[0]) + ' · ' + subs.join(' · ') + '</div>' + x.students.map(function (s) { var w = String(s.name || '').trim().split(' '); return '<div class="ttch">' + E(w.length > 1 ? w[0] + ' ' + w[w.length - 1] : s.name) + '</div>'; }).join('') + '</div>'; }
      if (!x.type || x.type === 'empty') return '';
      var lb = x.type === 'lesson' ? (x.subject || 'حصة') : x.type === 'break_sup' ? '☕ إشراف فسحة' : x.type === 'end_sup' ? '🏫 نهاية الدوام' : (x.subject || '');
      if (x.type !== 'lesson') return '<div class="ttc" style="background:' + (x.type === 'end_sup' ? '#E6F3FB' : '#FEF6DA') + '"><div class="ttch" style="text-align:center">' + E(lb) + '</div>' + (t ? '<div class="tth" style="justify-content:center;color:#6E5F82">' + E(t) + '</div>' : '') + '</div>';
      return '<div class="ttc" style="background:' + col[1] + '"><div class="tth" style="color:' + col[0] + '">' + av + E(t || '—') + '</div><div class="ttch">' + E(lb) + '</div></div>';
    }).join('');
    return '<td>' + (h || '<div class="tte"></div>') + '</td>';
  }
  function grid(g, n) { return '<style>' + TT_CSS + '</style><div style="overflow-x:auto"><table class="ttb2"><tr><th>اليوم</th>' + Array.from({ length: n }, function (_, i) { return '<th>الحصة ' + AR(i + 1) + '</th>'; }).join('') + '</tr>' + DAYS.map(function (d) { return '<tr><td class="dd">' + d + '</td>' + Array.from({ length: n }, function (_, i) { return cellHTML(g && g[d] && g[d][i + 1]); }).join('') + '</tr>'; }).join('') + '</table></div>'; }
  async function vTT(v) {
    var f = A.H.ttF || 'yaseer';
    v.innerHTML = '<div class="cd"><h3>📅 الجداول الدراسية <button class="bt" data-ttprint="1">🖨️ طباعة</button></h3><div class="ch">' + [['yaseer', '🎯 يسير التعليمي'], ['dumaj', '🧩 الدمج الفكري']].map(function (c) { return '<button class="' + (f === c[0] ? 'on' : '') + '" data-ttf="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div><div style="margin:-2px 0 10px"><a class="bt o" href="rr-schedule.html" style="text-decoration:none;display:inline-block">🗓️ مولّد جدول غرفة يسير التعليمي</a></div><div id="tt-b" class="em">⏳ جارٍ تحميل الجدول...</div><div style="font-size:12px;color:#7A6B93;margin-top:6px">يعتمد مشرف كل برنامج الجدول من لوحته، ويظهر هنا للاطلاع والطباعة.</div></div>';
    var b = document.getElementById('tt-b'), h = '';
    if (f === 'yaseer') { var g = await tt('yaseer_timetable_main'); h = g ? grid(g, Y_P) : '<div class="em">لم يُعتمد جدول يسير بعد</div>'; }
    else { var gs = await Promise.all(DJG.map(function (x) { return tt('dumaj_timetable_' + x); })); h = DJG.map(function (x, i) { return '<h4 style="margin:12px 0 6px">🏫 ' + x + '</h4>' + (gs[i] ? grid(gs[i], DJ_P) : '<div class="em">لم يُعتمد جدول هذا الصف بعد</div>'); }).join(''); }
    if (b) { b.className = ''; b.innerHTML = h; }
  }
  function printTT() { var b = document.getElementById('tt-b'); if (!b) return; printWin('الجدول الدراسي — ' + PN[A.H.ttF || 'yaseer'], '<style>@page{size:A4 landscape;margin:8mm}*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}.ttb2{min-width:0!important}.ttb2 td{height:auto}table.ttb2,.ttb2 td,.ttb2 th{border-collapse:separate}</style><h2>الجدول الدراسي — برنامج ' + E(PN[A.H.ttF || 'yaseer']) + '</h2>' + b.innerHTML); }

  // ---------------- المعلمون والإسناد ----------------
  async function vTeachers(v) {
    var names = {}; try { names = (await MAAK.json('staff_names')).names || {}; } catch (e) {}
    var asg = A.H.assign || {}, M = {};
    A.H.rows.forEach(function (r) {
      var u = (asg[r.prog] || {})[r.s.pin] || ''; var t = u ? (names[u] || u) : (r.teacher || 'غير مُسند');
      M[t] = M[t] || { n: 0, plans: 0, appr: 0, progs: {}, noPlan: 0 }; M[t].n++; M[t].progs[r.prog] = 1;
      var ks = A.plansOf(r); M[t].plans += ks.length; if (!ks.length) M[t].noPlan++; ks.forEach(function (k) { if (A.status(r, k).pri) M[t].appr++; });
    });
    var L = Object.keys(M).sort(function (a, b) { return M[b].n - M[a].n; });
    v.innerHTML = '<div class="cd"><h3>👨‍🏫 المعلمون والإسناد</h3><div style="overflow-x:auto"><table class="tb"><tr><th>المعلم</th><th>البرنامج</th><th>الطلاب المسندون</th><th>الخطط المبنية</th><th>المعتمدة نهائياً</th><th>طلاب بلا خطة</th></tr>' +
      L.map(function (t) { var x = M[t]; return '<tr><td><b>' + E(t) + '</b></td><td>' + Object.keys(x.progs).map(function (p) { return A.PROG[p].short; }).join(' و ') + '</td><td>' + AR(x.n) + '</td><td>' + AR(x.plans) + '</td><td>' + AR(x.appr) + '</td><td>' + (x.noPlan ? chip(AR(x.noPlan), 'wt') : chip('✓', 'ok')) + '</td></tr>'; }).join('') + '</table></div>' +
      '<div style="font-size:12px;color:#7A6B93;margin-top:6px">في الدمج الفكري يُحسب الطالب على معلم فصله. الإسناد يعدّله مشرف البرنامج.</div></div>';
  }

  // ---------------- النظرة العامة ----------------
  function vOverC(v) {
    var R = A.H.rows, I = CS.idx, ks = Object.keys(I), n = R.filter(function (r) { return repOf(r, 'psych'); }).length, due = ks.filter(function (k) { return I[k].follow && I[k].follow <= addDays(7); });
    var todo = due.slice(0, 6).map(function (k) { var r = byKey(k); return r ? '<div class="td"><div class="ic" style="background:#FEF3C7">⏰</div><div><b>متابعة — ' + E(r.s.name) + '</b><small>' + E(dt(I[k].follow)) + '</small></div><div class="ms"><button class="bt" data-cs="' + k + '">فتح السجل</button></div></div>' : ''; }).join('');
    var noRep = R.filter(function (r) { return !repOf(r, 'psych'); }).slice(0, 5).map(function (r) { return '<div class="td"><div class="ic" style="background:#FCE7F3">🧠</div><div><b>لا يوجد تقرير نفسي — ' + E(r.s.name) + '</b><small>' + A.PROG[r.prog].short + ' · ' + A.GR[r.g] + '</small></div><div class="ms"><button class="bt o" data-v2="rep">رفع</button></div></div>'; }).join('');
    v.innerHTML = '<div class="kp">' + kp('🎓', 'إجمالي الطلاب', AR(R.length), 'يسير ' + AR(rowsOf('yaseer').length) + ' · الدمج ' + AR(rowsOf('dumaj').length)) + kp('🧠', 'لديهم تقرير نفسي', AR(n) + ' / ' + AR(R.length), '', '#15803D') + kp('📝', 'طلاب لهم سجل إرشاد', AR(ks.length)) + kp('🔁', 'إحالات مفتوحة', AR(ks.reduce(function (a, k) { return a + (I[k].open || 0); }, 0)), '', '#9D174D') + '</div>' +
      '<div class="g2"><div class="cd"><h3>⚡ يحتاج متابعتك</h3>' + ((todo + noRep) || '<div class="em">✅ لا توجد متابعات مستحقة</div>') + '</div><div class="cd"><h3>🧭 مهامك في المنصة</h3>' +
      [['rep', '🧠', 'رفع التقارير النفسية والطبية', 'تظهر للمعلم والمشرفين وولي الأمر'], ['cases', '📝', 'سجل الإرشاد ودراسة الحالة', 'جلسات فردية وجماعية ولقاءات أولياء الأمور'], ['refs', '🔁', 'الإحالات', 'للقياس والتشخيص والنطق والصحة مع خطاب رسمي']].map(function (x) { return '<div class="td"><div class="ic" style="background:#EDE6F8">' + x[1] + '</div><div><b>' + x[2] + '</b><small>' + x[3] + '</small></div><div class="ms"><button class="bt o" data-v2="' + x[0] + '">فتح</button></div></div>'; }).join('') + '</div></div>' +
      '<div class="cd"><h3>🎓 الطلاب حسب البرنامج والفصل <button class="bt o" data-v2="students">فتح الطلاب ←</button></h3><div id="sh-fold"></div></div>';
    var fe = document.getElementById('sh-fold'); if (fe) fe.innerHTML = A.folders(true);
    if (A.capPanel) A.capPanel(v);
  }
  async function vOverD(v) {
    var R = A.H.rows, tot = 0, appr = 0, noPlan = 0, rev = 0;
    R.forEach(function (r) { var ks = A.plansOf(r); if (!ks.length) noPlan++; ks.forEach(function (k) { tot++; if (A.status(r, k).pri) appr++; }); if (r.rev && r.rev.status === 'pending') rev++; });
    v.innerHTML = '<div class="kp">' + kp('🎓', 'إجمالي الطلاب', AR(R.length), 'يسير ' + AR(rowsOf('yaseer').length) + ' · الدمج ' + AR(rowsOf('dumaj').length)) + kp('📘', 'الخطط المعتمدة نهائياً', AR(appr) + ' / ' + AR(tot), '', '#6B4C9A') + kp('⚠️', 'طلاب بلا خطة تربوية', AR(noPlan), '', '#B45309') + kp('🔁', 'طلبات تعديل مفتوحة', AR(rev), '', '#9D174D') + '</div>' +
      '<div class="g2"><div class="cd"><h3>🧭 مهامك في المنصة</h3>' + [['plans', '📘', 'الخطط التربوية والاعتماد', 'الاعتماد النهائي بتوقيعك وطلب التعديل'], ['reps', '📄', 'اعتماد التقارير الدورية', 'لا تظهر لولي الأمر قبل اعتمادك'], ['currx', '📅', 'متابعة تنفيذ توزيع المنهج', 'نسبة التنفيذ الأسبوعية لكل معلم'], ['tt', '🗓️', 'الجداول الدراسية', 'جدولا البرنامجين للاطلاع والطباعة']].map(function (x) { return '<div class="td"><div class="ic" style="background:#EDE6F8">' + x[1] + '</div><div><b>' + x[2] + '</b><small>' + x[3] + '</small></div><div class="ms"><button class="bt o" data-v2="' + x[0] + '">فتح</button></div></div>'; }).join('') + '</div>' +
      '</div>' +
      '<div class="cd"><h3>🎓 الطلاب حسب البرنامج والفصل <button class="bt o" data-v2="students">فتح الطلاب ←</button></h3><div id="sh-fold"></div></div>';
    var fe = document.getElementById('sh-fold'); if (fe) fe.innerHTML = A.folders(true);
    if (A.capPanel) A.capPanel(v); // نماذج موافقات أولياء الأمور بانتظار الاعتماد النهائي
  }

  // ---------------- تقرير أعمال الموجه ----------------
  async function vCReport(v) {
    var I = CS.idx, ks = Object.keys(I), types = {}, refs = { sent: 0, done: 0, report: 0 }, rows = [];
    v.innerHTML = '<div class="cd em">⏳ جارٍ إعداد التقرير...</div>';
    await Promise.all(ks.map(async function (k) { var p = k.split(':'); try { var C = await MAAK.json('cs_get', { prog: p[0], pin: p[1] }); (C.sessions || []).forEach(function (x) { types[x.type] = (types[x.type] || 0) + 1; }); (C.refs || []).forEach(function (x) { refs[x.status || 'sent']++; }); rows.push({ name: C.name, s: (C.sessions || []).length, r: (C.refs || []).length }); } catch (e) {} }));
    var R = A.H.rows, n = R.filter(function (r) { return repOf(r, 'psych'); }).length;
    var body = '<table class="tb"><tr><th>المؤشر</th><th>العدد</th></tr><tr><td>إجمالي الطلاب</td><td>' + AR(R.length) + '</td></tr><tr><td>طلاب لديهم تقرير نفسي</td><td>' + AR(n) + '</td></tr><tr><td>طلاب لهم سجل إرشاد</td><td>' + AR(ks.length) + '</td></tr>' + Object.keys(types).map(function (t) { return '<tr><td>' + E(t) + '</td><td>' + AR(types[t]) + '</td></tr>'; }).join('') + '<tr><td>إحالات أُرسلت</td><td>' + AR(refs.sent + refs.done + refs.report) + '</td></tr><tr><td>إحالات وصل تقريرها</td><td>' + AR(refs.report) + '</td></tr></table>';
    v.innerHTML = '<div class="cd"><h3>📊 تقرير أعمال التوجيه والإرشاد <button class="bt" data-crp="1">🖨️ طباعة</button></h3><div id="crp">' + body + '</div><div style="font-size:12px;color:#7A6B93">لا يتضمن التقرير أسماء الطلاب أو تفاصيل الجلسات حفاظاً على السرية.</div></div>';
  }

  // ---------------- اعتماد التقارير الدورية (الوكيل) ----------------
  var RPN = { report1: 'التقرير الدوري ١', report2: 'التقرير الدوري ٢', report3: 'التقرير الدوري ٣' };
  // «🖋️ الاعتمادات»: التقارير الدورية + سجل الاعتمادات في قسم واحد
  function vAppr(v) {
    A = A || (window.LeaderHub && LeaderHub.api);
    var t = A.H.apprT || 'reps';
    v.innerHTML = '<div class="ch" style="margin-bottom:12px">' + [['reps', '📄 اعتماد التقارير الدورية'], ['alog', '🗂️ سجل الاعتمادات']].map(function (c) { return '<button class="' + (t === c[0] ? 'on' : '') + '" data-apt="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div><div id="apr-b"></div>';
    return (t === 'alog' ? vALog : vReps)(document.getElementById('apr-b'));
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-apt]'); if (!b) return; A = A || (window.LeaderHub && LeaderHub.api); if (!A) return; A.H.apprT = b.dataset.apt; A.go('appr'); });
  async function vReps(v) {
    A = A || LeaderHub.api; css();
    v.innerHTML = '<div class="cd em">⏳ جارٍ تحميل التقارير الدورية...</div>';
    var I = {}; try { I = (await MAAK.json('rep_list')).items || {}; } catch (e) { v.innerHTML = '<div class="cd em">' + E(e.message) + '</div>'; return; }
    var f = A.H.rpf || 'pending', L = Object.keys(I).map(function (k) { var p = k.split(':'); return { k: k, prog: p[0], pin: p[1], key: p[2], v: I[k], r: byKey(p[0] + ':' + p[1]) }; }).filter(function (x) { return x.r && (f === 'all' || x.v.status === f); });
    L.sort(function (a, b) { return String(b.v.at).localeCompare(String(a.v.at)); });
    var cnt = function (st) { return Object.keys(I).filter(function (k) { return I[k].status === st; }).length; };
    v.innerHTML = '<div class="kp">' + kp('⏳', 'بانتظار اعتمادك', AR(cnt('pending')), 'لا تظهر لولي الأمر بعد', '#B45309') + kp('✅', 'معتمدة', AR(cnt('approved')), 'تظهر لولي الأمر', '#15803D') + kp('↩️', 'أُعيدت للمعلم', AR(cnt('returned')), '', '#9D174D') + kp('📄', 'الإجمالي', AR(Object.keys(I).length)) + '</div>' +
      '<div class="cd"><h3>📄 اعتماد التقارير الدورية قبل إرسالها لأولياء الأمور</h3><div style="font-size:12.5px;color:#6E5F82;margin:-4px 0 10px">حسب الدليل التنظيمي: يعتمد وكيل الشؤون التعليمية التقارير الدورية عن مستوى الطلاب ذوي الإعاقة قبل تزويد أولياء الأمور بها. اعتمادك يضيف توقيعك المحفوظ.</div><div class="ch">' +
      [['pending', '⏳ بانتظار الاعتماد'], ['returned', '↩️ أُعيدت'], ['approved', '✅ معتمدة'], ['all', '📋 الكل']].map(function (c) { return '<button class="' + (f === c[0] ? 'on' : '') + '" data-rpf="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      (L.length ? '<div style="overflow-x:auto"><table class="tb"><tr><th>الطالب</th><th>البرنامج / الصف</th><th>التقرير</th><th>رفعه</th><th>الحالة</th><th></th></tr>' + L.map(function (x) {
        var url = window.MK_REPORTS ? MK_REPORTS.publicUrl(x.prog, x.key, x.pin, ((x.r.d.reportFiles || {})[x.key] || {}).ext || 'pdf') : '#';
        var st = x.v.status === 'approved' ? chip('✅ معتمد — ' + E(x.v.decidedBy || ''), 'ok') : x.v.status === 'returned' ? chip('↩️ أُعيد', 'rv') + (x.v.note ? '<div style="font-size:11px;color:#9D174D">' + E(x.v.note) + '</div>' : '') : chip('⏳ بانتظار الاعتماد', 'wt');
        return '<tr><td><b>' + E(x.r.s.name) + '</b></td><td>' + A.PROG[x.prog].short + ' · ' + A.GR[x.r.g] + '</td><td>' + E(RPN[x.key]) + '</td><td>' + E(x.v.by || '') + '<div style="font-size:11px;color:#7A6B93">' + E(x.v.at && x.v.at.length > 12 ? dt(x.v.at.slice(0, 10)) : x.v.at || '') + '</div></td><td>' + st + '</td><td style="white-space:nowrap"><a class="bt o" target="_blank" href="' + E(url) + '">👁️ عرض</a> ' + (x.v.status !== 'approved' ? '<button class="bt g" data-rpok="' + x.k + '">✅ اعتماد وتوقيع</button> ' : '') + (x.v.status === 'pending' ? '<button class="bt w" data-rpno="' + x.k + '">↩️ إعادة</button>' : '') + '</td></tr>';
      }).join('') + '</table></div>' : '<div class="em">لا توجد تقارير في هذا التصنيف</div>') + '</div>';
  }
  async function repDecide(k, ok) {
    var p = k.split(':'), note = '';
    if (ok) { if (window.MKSign && !(await MKSign.ensure())) return; if (!confirm('اعتماد التقرير وإظهاره لولي الأمر مع توقيعك؟')) return; }
    else { note = prompt('سبب الإعادة / الملاحظات للمعلم:'); if (!note || !note.trim()) return; }
    try { await MAAK.json('rep_appr', { prog: p[0], pin: p[1], key: p[2], decision: ok ? 'approve' : 'return', note: note }); A.toast(ok ? '✅ اعتُمد التقرير وأصبح يظهر لولي الأمر' : '↩️ أُعيد التقرير للمعلم'); A.go(A.H.view); }
    catch (e) { if (/توقيعك/.test(e.message) && window.MKSign) MKSign.open(); else A.toast('⚠️ ' + e.message); }
  }

  // ---------------- متابعة تنفيذ توزيع المنهج (الوكيل) ----------------
  async function vCurrX(v) {
    A = A || LeaderHub.api; css();
    v.innerHTML = '<div class="cd em">⏳ جارٍ تجميع توزيعات المنهج...</div>';
    var dir = []; try { dir = ((await MAAK.json('staff_dir')).staff || []).filter(function (s) { return (s.roles || []).indexOf('teacher') >= 0 && (s.programs || []).some(function (p) { return p === 'dumaj' || p === 'yaseer'; }); }); } catch (e) {}
    var td = today(), rows = await Promise.all(dir.map(async function (s) {
      var pg = (s.programs || []).filter(function (p) { return p === 'dumaj' || p === 'yaseer'; })[0], c = null;
      try { c = await MAAK.json('get', { path: 'curriculum/' + pg + '/' + s.u + '.json' }); } catch (e) {}
      var due = 0, done = 0, subs = 0, late = [];
      (c && c.activeSubjects || []).forEach(function (k) { var sj = (c.subjects || {})[k]; if (!sj) return; subs++; [1, 2].forEach(function (t) { var W = SCHOOL_CAL.weeks(t).filter(function (w) { return w.n; }), arr = sj['weeks' + t] || []; W.forEach(function (w) { var x = arr[w.n - 1]; if (!x || !String(x.topic || '').trim() || w.to >= td) return; due++; if (x.done) done++; else if (late.length < 3) late.push(sj.name + ' — الأسبوع ' + w.n); }); }); });
      return { s: s, pg: pg, has: !!(c && c.activeSubjects && c.activeSubjects.length), subs: subs, due: due, done: done, late: late };
    }));
    rows.sort(function (a, b) { return (a.due ? a.done / a.due : 1) - (b.due ? b.done / b.due : 1); });
    var bar = function (p) { var c = p >= 80 ? '#16A34A' : p >= 50 ? '#D97706' : '#DC2626'; return '<div style="display:flex;align-items:center;gap:6px"><div style="flex:1;height:8px;background:#F1EBFA;border-radius:99px;overflow:hidden;min-width:80px"><span style="display:block;height:100%;width:' + p + '%;background:' + c + '"></span></div><b style="color:' + c + '">' + AR(p) + '٪</b></div>'; };
    v.innerHTML = '<div class="cd"><h3>📅 متابعة تنفيذ توزيع المنهج <a class="bt o" href="curriculum-viewer.html">📘 عرض التوزيعات</a></h3><div style="font-size:12.5px;color:#6E5F82;margin:-4px 0 10px">حسب الدليل التنظيمي يتابع وكيل الشؤون التعليمية إنجاز المعلمين لتدريس المواد وفق الخطط الأسبوعية. يعلّم المعلم «✓ نُفّذ» على كل أسبوع في «توزيع المنهج»، والنسبة هنا للأسابيع التي انتهت.</div>' +
      '<div style="overflow-x:auto"><table class="tb"><tr><th>المعلم</th><th>البرنامج</th><th>المواد</th><th>أسابيع انتهت</th><th>نُفّذ</th><th style="min-width:160px">نسبة التنفيذ</th><th>متأخر</th></tr>' + rows.map(function (x) {
        var p = x.due ? Math.round(x.done * 100 / x.due) : 0;
        return '<tr><td><b>' + E(x.s.name) + '</b></td><td>' + (A.PROG[x.pg] ? A.PROG[x.pg].short : '') + '</td><td>' + (x.has ? AR(x.subs) : chip('لا يوجد توزيع', 'wt')) + '</td><td>' + AR(x.due) + '</td><td>' + AR(x.done) + '</td><td>' + (x.due ? bar(p) : '—') + '</td><td style="font-size:11.5px;color:#9D174D">' + x.late.map(E).join('<br>') + '</td></tr>';
      }).join('') + '</table></div></div>';
  }

  // ---------------- سجل الاعتمادات (للزيارات الإشرافية) ----------------
  var KN = { plan: '📘 خطة تربوية', consent: '✍️ نماذج الموافقات', report: '📄 تقرير دوري' };
  async function vALog(v) {
    A = A || LeaderHub.api; css();
    v.innerHTML = '<div class="cd em">⏳ جارٍ تجميع سجل الاعتمادات...</div>';
    var L = []; try { L = (await MAAK.json('appr_log')).items || []; } catch (e) { v.innerHTML = '<div class="cd em">' + E(e.message) + '</div>'; return; }
    var f = A.H.alf || 'all', pf = A.H.alp || 'all';
    var X = L.filter(function (x) { return (f === 'all' || x.kind === f) && (pf === 'all' || x.prog === pf); });
    X.sort(function (a, b) { var la = (a.steps.ack || a.steps.final || a.steps.supervisor || a.steps.teacher || {}).at || '', lb = (b.steps.ack || b.steps.final || b.steps.supervisor || b.steps.teacher || {}).at || ''; return String(lb).localeCompare(String(la)); });
    var cell = function (x) { if (!x) return '<span style="color:#C9BDDD">—</span>'; if (x.skip) return '<small>لا يلزم</small>'; return (x.sig ? '<img src="' + E(x.sig) + '" alt="" style="max-height:24px;max-width:90px;display:block">' : '') + '<b style="font-size:12px">' + E(String(x.name || '').replace(/ \(الدعم الفني\)$/, '')) + '</b><div style="font-size:11px;color:#7A6B93">' + E(x.at ? dt(String(x.at).slice(0, 10)) : '') + '</div>'; };
    var subjL = function (x) { return x.kind === 'plan' ? E(A.subjName(x.prog, x.subj)[0]) : x.kind === 'report' ? E(RPN[x.subj] || x.subj) : '6 نماذج'; };
    A.H.alogRows = X;
    v.innerHTML = '<div class="cd"><h3>🗂️ سجل الاعتمادات <button class="bt" data-alprint="1">🖨️ طباعة السجل</button></h3><div style="font-size:12.5px;color:#6E5F82;margin:-4px 0 10px">كل اعتماد في المنصة بمن اعتمده ومتى وتوقيعه — جاهز للعرض في الزيارات الإشرافية.</div><div class="ch">' +
      [['all', '📋 الكل'], ['plan', KN.plan], ['consent', KN.consent], ['report', KN.report]].map(function (c) { return '<button class="' + (f === c[0] ? 'on' : '') + '" data-alf="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '<span style="width:12px"></span>' +
      [['all', 'البرنامجان'], ['yaseer', '🎯 يسير'], ['dumaj', '🧩 الدمج']].map(function (c) { return '<button class="' + (pf === c[0] ? 'on' : '') + '" data-alp="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      (X.length ? '<div style="overflow-x:auto"><table class="tb" id="alog-t"><tr><th>النوع</th><th>الطالب</th><th>المادة / البند</th><th>المعلم</th><th>الاعتماد النهائي</th><th>اطلاع المدير</th></tr>' + X.map(function (x) {
        return '<tr><td>' + KN[x.kind] + '</td><td><b>' + E(x.student) + '</b><div style="font-size:11px;color:#7A6B93">' + (A.PROG[x.prog] ? A.PROG[x.prog].short : '') + '</div></td><td>' + subjL(x) + '</td><td>' + cell(x.steps.teacher) + '</td><td>' + cell(x.steps.final) + (x.steps.final && x.kind !== 'report' ? '<div style="font-size:10.5px;color:#6B4C9A">' + ((x.steps.final.role || 'principal') === 'principal' ? 'مدير المدرسة' : 'وكيل الشؤون التعليمية') + '</div>' : '') + '</td><td>' + (x.kind === 'report' ? '<small>—</small>' : x.steps.ack ? cell(x.steps.ack) + '<div style="font-size:10.5px;color:#6B4C9A">اطلاع</div>' : x.steps.supervisor ? cell(x.steps.supervisor) : '<small>—</small>') + '</td></tr>';
      }).join('') + '</table></div>' : '<div class="em">لا توجد اعتمادات مسجلة بعد</div>') + '</div>';
  }

  // ---------------- ربط الأحداث ----------------
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !A) return;
    if (t.dataset && t.dataset.up && t.files && t.files[0]) { upload(t.dataset.up, t.files[0]); t.value = ''; }
    if (t.id === 'att-wk') { A.H.attWk = t.value; A.go('att'); }
  });
  document.addEventListener('input', function (e) { var t = e.target; if (t && t.id === 'cs-q') { A.H.csq = t.value; var pos = t.selectionStart; A.go('cases'); var i = document.getElementById('cs-q'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) {} } } });
  document.addEventListener('click', function (e) {
    A = A || (window.LeaderHub && LeaderHub.api); if (!A) return; var b = e.target.closest && e.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.repf) { A.H.repF = d.repf; return A.go('rep'); }
    if (d.rpf) { A.H.rpf = d.rpf; return A.go(A.H.view); }
    if (d.rpok) return repDecide(d.rpok, true);
    if (d.rpno) return repDecide(d.rpno, false);
    if (d.alf) { A.H.alf = d.alf; return A.go(A.H.view); }
    if (d.alp) { A.H.alp = d.alp; return A.go(A.H.view); }
    if (d.alprint) { var t = document.getElementById('alog-t'); if (t) printWin('سجل الاعتمادات', '<h2>سجل الاعتمادات — قسم ذوي الإعاقة</h2>' + t.outerHTML.replace(/class="tb"/, '')); return; }
    if (d.rff) { A.H.rff = d.rff; return A.go('refs'); }
    if (d.ttf) { A.H.ttF = d.ttf; return A.go('tt'); }
    if (d.ttprint) return printTT();
    if (d.cs) return openCase(d.cs, 'sessions');
    if (d.csref) return openCase(d.csref, 'refs');
    if (d.csabs) { A.H.csTab = 'sessions'; return openCase(d.csabs, 'sessions').then(function () { var s = document.querySelector('[data-form="s"] [name=type]'); if (s) s.value = 'متابعة غياب'; var tp = document.querySelector('[data-form="s"] [name=topic]'); if (tp) tp.value = 'متابعة الغياب المتكرر'; }); }
    if (d.cst) { A.H.csTab = d.cst; return drawCase(byKey(A.H.csCur), CS.cur); }
    if (d.cssave) return saveCase(d.cssave, b.closest('[data-form]'));
    if (d.csnew) return drawCase(byKey(A.H.csCur), CS.cur);
    if (d.csed) { var p = d.csed.split(':'), L = (CS.cur || {})[p[0] === 'r' ? 'refs' : 'sessions'] || []; return drawCase(byKey(A.H.csCur), CS.cur, L.filter(function (x) { return x.id === p[1]; })[0]); }
    if (d.csdel) return delCase(d.csdel);
    if (d.csprint) return printRef(d.csprint);
    if (d.csall) return printCase();
    if (d.crp) { var el = document.getElementById('crp'); if (el) printWin('تقرير أعمال التوجيه والإرشاد', '<h2>تقرير أعمال التوجيه والإرشاد — ذوو الإعاقة</h2>' + el.innerHTML.replace(/class="tb"/g, '') + '<div class="sg"><div><b>الموجه الطلابي</b><br><br>' + E(me()) + '</div><div><b>مدير المدرسة</b><br><br>..........................</div></div>'); }
  }, true);

  // ---------------- التركيب ----------------
  function start(role) {
    css();
    var s = sess(), name = (s.user && s.user.name) || '';
    var common = { role: role, after: '#sh-top', paneSel: '.sh-none', panePrefix: 'x-', openLegacy: function () {}, userName: function () { return name; }, logout: function () { AuthGate.logout(); } };
    if (role === 'counselor') {
      common.nav = [
        { group: 'الرئيسية', items: [{ id: 'overview', icon: '🏠', label: 'نظرة عامة' }, { id: 'students', icon: '🎓', label: 'الطلاب' }] },
        { group: 'التوجيه والإرشاد', items: [{ id: 'rep', icon: '🧠', label: 'التقارير النفسية والطبية' }, { id: 'cases', icon: '📝', label: 'سجل الإرشاد ودراسة الحالة' }, { id: 'refs', icon: '🔁', label: 'الإحالات' }] },
        { group: 'الاطلاع', items: [{ id: 'plans', icon: '📘', label: 'الخطط التربوية' }, { id: 'team', icon: '📝', label: 'محاضر فريق عمل ذوي الإعاقة', href: 'team.html' }, { id: 'speech', icon: '🗣️', label: 'اضطرابات النطق واللغة', href: 'speech.html' }] },
        { group: 'التقارير', items: [{ id: 'creport', icon: '📊', label: 'تقرير أعمال التوجيه' }, { id: 'evg', icon: '🖼️', label: 'مولّد الشواهد', href: 'evidence-gen.html' }, { id: 'cal', icon: '📆', label: 'التقويم الدراسي', href: 'calendar.html' }, { id: 'alog', icon: '🗂️', label: 'سجل الاعتمادات' }] }];
      common.views = { overview: vOverC, rep: function (v) { vReports(v, true); }, cases: vCases, refs: vRefs, att: function (v) { vAtt(v, { counsel: true }); }, creport: vCReport, alog: vALog };
      common.stuExtra = function (r, el) { el.innerHTML = '<h4>🧠 التوجيه والإرشاد</h4><div class="row"><b>التقرير النفسي:</b> ' + repCell(r, 'psych', true) + '<span style="margin-inline-start:auto"></span><b>الطبي:</b> ' + repCell(r, 'medical', true) + '</div><div class="ms"><button class="bt" data-cs="' + stuKey(r) + '">📝 سجل الإرشاد</button><button class="bt o" data-csref="' + stuKey(r) + '">🔁 إحالة</button></div>'; };
    } else {
      common.nav = [
        { group: 'الرئيسية', items: [{ id: 'overview', icon: '🏠', label: 'نظرة عامة' }, { id: 'students', icon: '🎓', label: 'الطلاب' }] },
        { group: 'الشؤون التعليمية', items: [{ id: 'plans', icon: '📘', label: 'الخطط التربوية والاعتماد', badge: 'mine' }, { id: 'appr', icon: '🖋️', label: 'الاعتمادات' }, { id: 'currx', icon: '📅', label: 'متابعة تنفيذ توزيع المنهج' }, { id: 'tt', icon: '🗓️', label: 'الجداول الدراسية' }, { id: 'tch', icon: '👨‍🏫', label: 'المعلمون والإسناد' }, { id: 'djdash', icon: '🧩', label: 'لوحة الدمج الفكري' }] },
        { group: 'فريق عمل ذوي الإعاقة', items: [{ id: 'team', icon: '📝', label: 'محاضر الاجتماعات', href: 'team.html' }] },
        { group: 'الاطلاع', items: [{ id: 'kpi', icon: '📈', label: 'المؤشرات وملف الزيارة', href: 'dashboard.html' }, { id: 'cur', icon: '📚', label: 'المناهج', href: 'curriculum-viewer.html' }, { id: 'speech', icon: '🗣️', label: 'اضطرابات النطق واللغة', href: 'speech.html' }] },
        { group: 'التقارير', items: [{ id: 'report', icon: '📊', label: 'تقرير البرنامجين' }, { id: 'evg', icon: '🖼️', label: 'مولّد الشواهد', href: 'evidence-gen.html' }, { id: 'cal', icon: '📆', label: 'التقويم الدراسي', href: 'calendar.html' }] }];
      common.views = { overview: vOverD, att: function (v) { vAtt(v, {}); }, tt: vTT, tch: vTeachers, reps: vReps, currx: vCurrX, alog: vALog, appr: vAppr };
      common.stuExtra = function (r, el) { el.innerHTML = '<h4>🧠 التقارير</h4><div class="row"><b>التقرير النفسي:</b> ' + repCell(r, 'psych', false) + '<span style="margin-inline-start:auto"></span><b>الطبي:</b> ' + repCell(r, 'medical', false) + '</div>'; };
    }
    A = LeaderHub.api;
    LeaderHub.mount(common);
    var hv = location.hash.slice(1); if (hv && common.views[hv]) { var iv = setInterval(function () { if (A.H.loaded) { clearInterval(iv); A.go(hv); } }, 300); }
    if (role === 'counselor') loadIdx().then(function () { if (A.H.loaded) A.go(A.H.view); });
  }
  window.StaffHub = { start: start, views: { alog: vALog, reps: vReps, currx: vCurrX, appr: vAppr } };
})();
