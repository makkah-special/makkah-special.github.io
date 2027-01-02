/* منصة مَعَاك — تحديث بيانات الطالب من ولي الأمر
   ولي الأمر يقترح التعديل ← يصل للمعلم أو مشرف البرنامج ← يعتمده أو يرفضه.
   الخادم يسجل كل تعديل: من عدّله، ومتى، والقيمة قبل وبعد. */
(function () {
  if (window.MKEdits) return;
  var FIELDS = [
    { k: 'phone', t: 'جوال ولي الأمر', type: 'tel', ph: '05xxxxxxxx' },
    { k: 'birthdate', t: 'تاريخ الميلاد', type: 'date' },
    { k: 'nationality', t: 'الجنسية', type: 'text', ph: 'سعودي' },
    { k: 'address', t: 'العنوان (الحي)', type: 'text', ph: 'مثال: حي الصفا — جدة' },
    { k: 'status_health', t: 'الحالة الصحية', type: 'area', ph: 'أمراض أو حساسية أو أدوية يحتاج المعلم يعرفها' },
    { k: 'sibling_order', t: 'ترتيب الطالب بين إخوته', type: 'sel', o: ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الوحيد'] },
    { k: 'economic_level', t: 'المستوى الاقتصادي للأسرة', type: 'sel', o: ['مرتفع', 'متوسط', 'منخفض'] },
    { k: 'father_edu', t: 'تعليم الأب', type: 'sel', o: ['لا يقرأ ولا يكتب', 'ابتدائي', 'متوسط', 'ثانوي', 'دبلوم', 'جامعي', 'دراسات عليا'] },
    { k: 'mother_edu', t: 'تعليم الأم', type: 'sel', o: ['لا تقرأ ولا تكتب', 'ابتدائي', 'متوسط', 'ثانوي', 'دبلوم', 'جامعي', 'دراسات عليا'] }
  ];
  var LABEL = { name: 'اسم الطالب', id_full: 'رقم السجل المدني', grade: 'الصف', age: 'العمر', iq: 'درجة الذكاء', diagnosis: 'التشخيص', program_place: 'المكان التربوي', status_psych: 'الحالة النفسية', status_social: 'الحالة الاجتماعية', level: 'المستوى' };
  FIELDS.forEach(function (f) { LABEL[f.k] = f.t; });
  var PROG = { yaseer: 'يسير التعليمي', dumaj: 'الدمج الفكري' };

  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function V(s) { s = String(s == null ? '' : s).trim(); return s ? E(s) : '<span class="mke-mu">—</span>'; }
  function D(iso) {
    var t = Date.parse(iso || ''); if (!t) return '';
    try { var d = new Date(t); return d.toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }) + ' — ' + d.toLocaleTimeString('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit' }); } catch (e) { return iso.slice(0, 10); }
  }
  function api(a, b) { return MAAK.json(a, b || {}); }
  function toast(m) { var t = document.createElement('div'); t.className = 'mke-toast'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3200); }

  var css = document.createElement('style');
  css.textContent =
    '.mke-ov{position:fixed;inset:0;background:rgba(30,18,52,.55);z-index:2147483000;display:flex;align-items:flex-start;justify-content:center;padding:4vh 12px;overflow:auto;font-family:Cairo,Tajawal,sans-serif;direction:rtl}' +
    '.mke-md{background:#fff;border-radius:18px;width:100%;max-width:640px;box-shadow:0 20px 60px rgba(0,0,0,.25);overflow:hidden}' +
    '.mke-hd{background:linear-gradient(135deg,#2E2148,#6B4C9A);color:#fff;padding:14px 18px;display:flex;align-items:center;justify-content:space-between;gap:10px}.mke-hd b{font-size:1.02rem}.mke-hd button{background:rgba(255,255,255,.15);border:0;color:#fff;border-radius:9px;width:34px;height:34px;font-size:1.1rem;cursor:pointer}' +
    '.mke-bd{padding:16px 18px;max-height:72vh;overflow:auto}.mke-ft{padding:12px 18px;border-top:1px solid #EEE8F7;display:flex;gap:8px;justify-content:flex-start;flex-wrap:wrap}' +
    '.mke-note{background:#F6F2FC;border:1px solid #E4DAF3;color:#4C2F7A;border-radius:12px;padding:10px 12px;font-size:.86rem;margin-bottom:12px;line-height:1.8}' +
    '.mke-f{margin-bottom:11px}.mke-f label{display:block;font-weight:800;font-size:.86rem;color:#2E2148;margin-bottom:4px}.mke-f input,.mke-f select,.mke-f textarea{width:100%;box-sizing:border-box;border:1.5px solid #DCD2EE;border-radius:10px;padding:9px 11px;font-family:inherit;font-size:.95rem;background:#fff}.mke-f textarea{min-height:64px;resize:vertical}' +
    '.mke-f.ch input,.mke-f.ch select,.mke-f.ch textarea{border-color:#D7A24A;background:#FFFBF2}.mke-f small{color:#B7791F;font-weight:700;font-size:.75rem}' +
    '.mke-b{border:0;border-radius:10px;padding:9px 16px;font-family:inherit;font-weight:800;font-size:.88rem;cursor:pointer}.mke-p{background:linear-gradient(135deg,#3F2E63,#8B6ABF);color:#fff}.mke-o{background:#F1ECF9;color:#4C2F7A}.mke-g{background:#E8F7EE;color:#11612F}.mke-r{background:#FDECEC;color:#B91C1C}.mke-b:disabled{opacity:.55;cursor:default}' +
    '.mke-mu{color:#9A90AD}.mke-toast{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);background:#2E2148;color:#fff;padding:10px 18px;border-radius:12px;font-family:Cairo,sans-serif;font-weight:700;z-index:2147483001}' +
    '.mke-box{margin:10px 14px;border-radius:12px;padding:10px 12px;font-size:.86rem;line-height:1.8;font-family:Cairo,Tajawal,sans-serif}.mke-pend{background:#FFF8E6;border:1px solid #F2D58C;color:#7A5410}.mke-ok{background:#EEF9F1;border:1px solid #BFE6CB;color:#11612F}' +
    '.mke-box ul{margin:4px 0 0;padding-right:18px}.mke-box .mke-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:6px}' +
    '.mke-card{border:1.5px solid #E7E0F3;border-radius:14px;margin-bottom:12px;overflow:hidden}.mke-ch{background:#F7F3FD;padding:9px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.mke-ch b{color:#2E2148}.mke-ch small{color:#6E5F82}' +
    '.mke-t{width:100%;border-collapse:collapse;font-size:.84rem}.mke-t th{background:#FBFAFD;color:#6E5F82;font-weight:800;padding:7px 8px;text-align:right;border-bottom:1px solid #EEE8F7}.mke-t td{padding:7px 8px;border-bottom:1px solid #F3EFF9;vertical-align:top}' +
    '.mke-old{color:#9A90AD;text-decoration:line-through}.mke-new{color:#11612F;font-weight:800}.mke-st{display:inline-block;border-radius:20px;padding:1px 9px;font-size:.74rem;font-weight:800;white-space:nowrap}.mke-st.a{background:#E8F7EE;color:#11612F}.mke-st.r{background:#FDECEC;color:#B91C1C}.mke-st.d{background:#EDE9FE;color:#5B21B6}' +
    '.mke-seg{display:inline-flex;gap:4px}.mke-seg button{border:1.5px solid #E4DAF3;background:#fff;border-radius:8px;padding:3px 9px;font-family:inherit;font-size:.78rem;font-weight:800;cursor:pointer;color:#6E5F82}.mke-seg button.on.a{background:#E8F7EE;border-color:#86D19E;color:#11612F}.mke-seg button.on.r{background:#FDECEC;border-color:#F3A5A5;color:#B91C1C}' +
    '.mke-empty{text-align:center;color:#6E5F82;padding:26px 10px}.mke-empty div{font-size:2rem}' +
    '@media print{.mke-ov,.mke-toast,.mke-box{display:none!important}}';
  document.head.appendChild(css);

  function modal(title, body, foot) {
    var ov = document.createElement('div'); ov.className = 'mke-ov';
    ov.innerHTML = '<div class="mke-md" role="dialog" aria-modal="true"><div class="mke-hd"><b>' + title + '</b><button type="button" aria-label="إغلاق" data-x>✕</button></div><div class="mke-bd">' + body + '</div>' + (foot ? '<div class="mke-ft">' + foot + '</div>' : '') + '</div>';
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('[data-x]')) ov.remove(); });
    document.body.appendChild(ov); return ov;
  }
  function stLabel(x) {
    if (x.status === 'approved') return '<span class="mke-st a">✅ اعتُمد</span>';
    if (x.status === 'rejected') return '<span class="mke-st r">❌ رُفض</span>';
    return '<span class="mke-st d">✏️ تعديل مباشر</span>';
  }
  function logTable(items) {
    if (!items || !items.length) return '<div class="mke-empty"><div>🗂️</div>لا توجد تعديلات مسجلة على بيانات هذا الطالب حتى الآن.</div>';
    return '<div style="overflow-x:auto"><table class="mke-t"><tr><th>الحقل</th><th>قبل</th><th>بعد</th><th>من عدّل</th><th>الحالة</th></tr>' + items.map(function (x) {
      var who = E(x.by || '') + '<br><small class="mke-mu">' + E(D(x.at)) + '</small>';
      var st = stLabel(x) + (x.decidedBy ? '<br><small class="mke-mu">' + (x.status === 'approved' ? 'اعتمده: ' : 'رفضه: ') + E(x.decidedBy) + '</small>' : '');
      return '<tr><td><b>' + E(LABEL[x.field] || x.field) + '</b></td><td class="mke-old">' + V(x.old) + '</td><td class="mke-new">' + V(x.new) + '</td><td>' + who + '</td><td>' + st + '</td></tr>';
    }).join('') + '</table></div>';
  }

  // ================================================================ ولي الأمر
  var PS = { host: null, data: null, pending: {}, history: [] };
  function parentSess() { try { var s = MAAK.session(); return s && s.kind === 'student' ? s : null; } catch (e) { return null; } }
  // وضع الدعم: مدير المنصة فاتح الصفحة نيابة عن ولي الأمر
  function asOf(s) { return s && s.support ? { as: { kind: 'student', prog: s.prog, pin: s.p } } : {}; }
  async function parentLoad() {
    var s = parentSess(); if (!s) return false;
    var r = await Promise.all([
      api('get', { path: s.prog + '/data/student-' + s.p + '.json' }).catch(function () { return {}; }),
      api('edit_mine', asOf(s)).catch(function () { return {}; })
    ]);
    PS.data = r[0] || {}; PS.pending = (r[1] && r[1].pending) || {}; PS.history = (r[1] && r[1].history) || [];
    return true;
  }
  function parentPaint() {
    var h = PS.host; if (!h) return;
    var pk = Object.keys(PS.pending || {});
    var recent = (PS.history || []).filter(function (x) { return x.src === 'parent' && Date.now() - Date.parse(x.decidedAt || x.at || '') < 21 * 86400e3; }).slice(0, 6);
    var html = '<div class="mke-row" style="margin:10px 14px 0;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="mke-b mke-p" data-mke="open">✏️ تحديث بيانات الطالب</button>' + (PS.history.length ? '<button type="button" class="mke-b mke-o" data-mke="log">🕘 سجل التعديلات</button>' : '') + '</div>';
    if (pk.length) html += '<div class="mke-box mke-pend">⏳ <b>بانتظار اعتماد المعلم:</b><ul>' + pk.map(function (k) { var x = PS.pending[k]; return '<li>' + E(LABEL[k] || k) + ': <span class="mke-old">' + V(x.old) + '</span> ← <b>' + V(x.new) + '</b></li>'; }).join('') + '</ul></div>';
    if (recent.length) html += '<div class="mke-box mke-ok"><b>آخر طلباتك:</b><ul>' + recent.map(function (x) { return '<li>' + E(LABEL[x.field] || x.field) + ' ← ' + V(x.new) + ' ' + stLabel(x) + '</li>'; }).join('') + '</ul></div>';
    h.innerHTML = html;
  }
  function parentForm() {
    var d = PS.data || {};
    var body = '<div class="mke-note">📝 عدّل البيانات اللي تحتاج تحديث فقط، ثم اضغط «إرسال للمعلم».<br>التعديل <b>لا يظهر في ملف الطالب إلا بعد اعتماد المعلم</b>، ويُحفظ باسمك مع التاريخ.<br><small>الاسم والسجل المدني والصف والتشخيص يعدّلها المعلم أو مشرف البرنامج فقط.</small></div>' +
      FIELDS.map(function (f) {
        var p = PS.pending[f.k], cur = p ? p.new : (d[f.k] == null ? '' : String(d[f.k]));
        var inp;
        if (f.type === 'sel') { var opts = f.o.slice(); if (cur && opts.indexOf(cur) < 0) opts.unshift(cur); inp = '<select data-k="' + f.k + '"><option value="">— اختر —</option>' + opts.map(function (o) { return '<option' + (o === cur ? ' selected' : '') + '>' + E(o) + '</option>'; }).join('') + '</select>'; }
        else if (f.type === 'area') inp = '<textarea data-k="' + f.k + '" maxlength="200" placeholder="' + E(f.ph || '') + '">' + E(cur) + '</textarea>';
        else inp = '<input data-k="' + f.k + '" type="' + (f.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(cur) && cur ? 'text' : f.type) + '" maxlength="200" value="' + E(cur) + '" placeholder="' + E(f.ph || '') + '"' + (f.type === 'tel' ? ' inputmode="numeric" dir="ltr" style="text-align:right"' : '') + '>';
        return '<div class="mke-f' + (p ? ' ch' : '') + '"><label>' + E(f.t) + '</label>' + inp + (p ? '<small>⏳ مرسَل وبانتظار الاعتماد</small>' : '') + '</div>';
      }).join('');
    var ov = modal('✏️ تحديث بيانات الطالب', body, '<button type="button" class="mke-b mke-p" data-send>📨 إرسال للمعلم</button><button type="button" class="mke-b mke-o" data-x>إلغاء</button>');
    ov.addEventListener('input', function (e) { var el = e.target.closest('[data-k]'); if (!el) return; var k = el.dataset.k, orig = d[k] == null ? '' : String(d[k]); el.closest('.mke-f').classList.toggle('ch', el.value.trim() !== orig.trim() || !!PS.pending[k]); });
    ov.querySelector('[data-send]').addEventListener('click', async function () {
      var btn = this, fields = {}, n = 0, bad = '';
      ov.querySelectorAll('[data-k]').forEach(function (el) {
        var k = el.dataset.k, v = el.value.trim(), orig = d[k] == null ? '' : String(d[k]).trim();
        if (k === 'phone' && v && !/^0?5\d{8}$/.test(v.replace(/[\s-]/g, ''))) bad = 'رقم الجوال غير صحيح، اكتبه بهذا الشكل: 05xxxxxxxx';
        if (v !== orig || PS.pending[k]) { fields[k] = k === 'phone' ? v.replace(/[\s-]/g, '') : v; n++; }
      });
      if (bad) { toast(bad); return; }
      if (!n) { toast('ما فيه أي تغيير على البيانات'); return; }
      btn.disabled = true; btn.textContent = '⏳ جارٍ الإرسال…';
      try { var r = await api('edit_request', Object.assign({ fields: fields }, asOf(parentSess()))); PS.pending = (r && r.pending) || {}; ov.remove(); parentPaint(); toast(Object.keys(PS.pending).length ? '✅ تم الإرسال، وبيوصل للمعلم للاعتماد' : 'ما فيه تغيير على البيانات الحالية'); }
      catch (e) { btn.disabled = false; btn.textContent = '📨 إرسال للمعلم'; toast('تعذر الإرسال: ' + (e && e.message || 'حاول مرة ثانية')); }
    });
  }
  async function parentMount(hostId) {
    var h = typeof hostId === 'string' ? document.getElementById(hostId) : hostId; if (!h || !window.MAAK || !parentSess()) return;
    PS.host = h;
    if (!h.dataset.mke) { h.dataset.mke = '1'; h.addEventListener('click', function (e) { var b = e.target.closest('[data-mke]'); if (!b) return; if (b.dataset.mke === 'open') parentForm(); else openLog(null, null, 'سجل تعديلات بيانات الطالب'); }); }
    await parentLoad(); parentPaint();
  }

  // ================================================================ المعلم والمشرف
  function reqCard(r, withName) {
    var rows = Object.keys(r.items || {}).map(function (k) {
      var x = r.items[k];
      return '<tr data-f="' + E(k) + '"><td><b>' + E(LABEL[k] || k) + '</b><br><small class="mke-mu">' + E(D(x.at)) + '</small></td><td class="mke-old">' + V(x.old) + '</td><td class="mke-new">' + V(x.new) + '</td>' +
        (r.canDecide ? '<td><span class="mke-seg"><button type="button" class="a" data-d="a">✅ اعتماد</button><button type="button" class="r" data-d="r">❌ رفض</button></span></td>' : '') + '</tr>';
    }).join('');
    return '<div class="mke-card" data-prog="' + E(r.prog) + '" data-pin="' + E(r.pin) + '">' +
      '<div class="mke-ch"><div>' + (withName ? '<b>👤 ' + E(r.name || '') + '</b> <small>— ' + E(PROG[r.prog] || r.prog) + '</small><br>' : '') + '<small>✏️ طلب من ولي الأمر · ' + E(D(r.at)) + '</small></div>' +
      '<button type="button" class="mke-b mke-o" data-log style="padding:5px 10px;font-size:.78rem">🕘 السجل</button></div>' +
      '<div style="overflow-x:auto"><table class="mke-t"><tr><th>الحقل</th><th>الحالي</th><th>المقترح</th>' + (r.canDecide ? '<th>القرار</th>' : '') + '</tr>' + rows + '</table></div>' +
      (r.canDecide ? '<div class="mke-ft" style="border-top:1px solid #F3EFF9"><button type="button" class="mke-b mke-g" data-all="a">✅ اعتماد الكل</button><button type="button" class="mke-b mke-r" data-all="r">❌ رفض الكل</button><button type="button" class="mke-b mke-p" data-save disabled>💾 حفظ القرار</button></div>' : '<div class="mke-ft"><small class="mke-mu">للاطلاع فقط — الاعتماد للمعلم أو مشرف البرنامج.</small></div>') +
      '</div>';
  }
  function bindCards(root, onApplied) {
    root.addEventListener('click', async function (e) {
      var card = e.target.closest('.mke-card'); if (!card) return;
      if (e.target.closest('[data-log]')) { openLog(card.dataset.prog, card.dataset.pin, 'سجل تعديلات بيانات الطالب'); return; }
      var d = e.target.closest('[data-d]'), all = e.target.closest('[data-all]'), sv = e.target.closest('[data-save]');
      function mark(tr, v) { tr.dataset.v = v; tr.querySelectorAll('[data-d]').forEach(function (b) { b.classList.toggle('on', b.dataset.d === v); }); }
      if (d) mark(d.closest('tr'), d.dataset.d);
      if (all) card.querySelectorAll('tr[data-f]').forEach(function (tr) { mark(tr, all.dataset.all); });
      if (d || all) { var s = card.querySelector('[data-save]'); if (s) s.disabled = !card.querySelector('tr[data-v]'); return; }
      if (sv) {
        var ap = [], rj = [];
        card.querySelectorAll('tr[data-v]').forEach(function (tr) { (tr.dataset.v === 'a' ? ap : rj).push(tr.dataset.f); });
        if (!ap.length && !rj.length) return;
        sv.disabled = true; sv.textContent = '⏳ جارٍ الحفظ…';
        try {
          var r = await api('edit_decide', { prog: card.dataset.prog, pin: card.dataset.pin, approve: ap, reject: rj });
          toast('تم: ' + (r.applied ? r.applied + ' اعتُمد' : '') + (r.applied && r.rejected ? ' و' : '') + (r.rejected ? r.rejected + ' رُفض' : ''));
          card.querySelectorAll('tr[data-v]').forEach(function (tr) { tr.remove(); });
          if (!card.querySelector('tr[data-f]')) card.remove(); else { sv.textContent = '💾 حفظ القرار'; }
          if (onApplied) try { onApplied(card.dataset.prog, card.dataset.pin, r.data); } catch (x) {}
          if (!root.querySelector('.mke-card') && root.dataset.emptyMsg) root.innerHTML = root.dataset.emptyMsg;
        } catch (x) { sv.disabled = false; sv.textContent = '💾 حفظ القرار'; toast('تعذر الحفظ: ' + (x && x.message || '')); }
      }
    });
  }
  async function openInbox() {
    var ov = modal('✏️ طلبات تحديث بيانات الطلاب', '<div class="mke-empty"><div>⏳</div>جارٍ التحميل…</div>');
    var bd = ov.querySelector('.mke-bd');
    bd.dataset.emptyMsg = '<div class="mke-empty"><div>✨</div>ما فيه طلبات تحديث بانتظارك.</div>';
    try {
      var r = await api('edit_list'); var it = (r && r.items) || [];
      bd.innerHTML = it.length ? '<div class="mke-note">هذي تعديلات اقترحها أولياء الأمور على بيانات أبنائهم. اختر «اعتماد» أو «رفض» لكل حقل ثم «حفظ القرار». المعتمد ينزل في ملف الطالب مباشرة ويُسجَّل باسم ولي الأمر واسمك.</div>' + it.map(function (x) { return reqCard(x, true); }).join('') : bd.dataset.emptyMsg;
      bindCards(bd, function () { try { if (window.MKX && MKX.refreshNotifs) MKX.refreshNotifs(); } catch (e) {} });
    } catch (e) { bd.innerHTML = '<div class="mke-empty"><div>⚠️</div>تعذر تحميل الطلبات.</div>'; }
  }
  async function staffBox(hostId, prog, pin, onApplied) {
    var h = typeof hostId === 'string' ? document.getElementById(hostId) : hostId; if (!h || !window.MAAK) return;
    h.innerHTML = '';
    try {
      var r = await api('edit_log', { prog: prog, pin: pin });
      var pend = r.pending || {}, n = Object.keys(pend).length, last = (r.history || [])[0];
      var html = '';
      if (n) html += reqCard({ prog: prog, pin: pin, items: pend, at: pend[Object.keys(pend)[0]].at, canDecide: r.canDecide }, false);
      html += '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0"><button type="button" class="mke-b mke-o" data-log2>🕘 سجل تعديلات البيانات' + (r.history && r.history.length ? ' (' + r.history.length + ')' : '') + '</button>' +
        (last ? '<small class="mke-mu">آخر تعديل: ' + E(LABEL[last.field] || last.field) + ' — ' + E(last.by || '') + ' — ' + E(D(last.decidedAt || last.at)) + '</small>' : '') + '</div>';
      h.innerHTML = '<div style="padding:10px 14px">' + html + '</div>';
      h.querySelector('[data-log2]').addEventListener('click', function () { openLog(prog, pin, 'سجل تعديلات بيانات الطالب'); });
      bindCards(h, function (p, k, data) { if (onApplied) onApplied(data); staffBox(h, prog, pin, onApplied); });
    } catch (e) { h.innerHTML = ''; }
  }
  async function openLog(prog, pin, title) {
    var ov = modal('🕘 ' + E(title || 'سجل التعديلات'), '<div class="mke-empty"><div>⏳</div>جارٍ التحميل…</div>');
    try { var r = await api('edit_log', prog ? { prog: prog, pin: pin } : {}); ov.querySelector('.mke-bd').innerHTML = '<div class="mke-note">كل تعديل على بيانات الطالب مسجّل هنا: من عدّله، ومتى، والقيمة قبل وبعد.</div>' + logTable(r.history || []); }
    catch (e) { ov.querySelector('.mke-bd').innerHTML = '<div class="mke-empty"><div>⚠️</div>تعذر تحميل السجل.</div>'; }
  }

  function autoMount() { var h = document.getElementById('mk-edits'); if (h && !h.dataset.mke && parentSess()) parentMount(h); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(autoMount, 1200); }); else setTimeout(autoMount, 1200);

  window.MKEdits = { parentMount: parentMount, openInbox: openInbox, staffBox: staffBox, openLog: openLog, FIELDS: FIELDS, LABEL: LABEL };
})();
