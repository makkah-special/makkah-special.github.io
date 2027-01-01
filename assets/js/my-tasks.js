/* ============================================================
   «📋 مهامي اليوم» — كل ما ينتظر المستخدم في قائمة واحدة، وكل مهمة بزرها
   - بانتظار توقيعك: خطط / تقارير دورية / نماذج موافقات ← تحديد ثم «اعتماد المحدد» بتوقيع واحد
   - مهام أخرى: التحضير، طلبات التعديل، توقيع ولي الأمر، المحاضر، المواعيد...
   - التقرير الدوري: الطلاب الذين لم يُرفع تقريرهم قبل نهاية الفصل
   يظهر أعلى صفحة المعلم، وفي «نظرة عامة» بلوحات القيادات.
   ============================================================ */
(function () {
  'use strict';
  var AR = function (v) { return String(v).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var Y_SUBJ = { arabic: 'لغتي', math: 'الرياضيات' };
  var REPN = { report1: 'التقرير الدوري ١', report2: 'التقرير الدوري ٢', report3: 'التقرير الدوري ٣' };
  var GRP = {
    plan: { ic: '📘', t: 'الخطط التربوية الفردية' },
    rep: { ic: '📄', t: 'التقارير الدورية' },
    capr: { ic: '🧾', t: 'نماذج موافقات أولياء الأمور' }
  };
  var S = { data: null, host: null, busy: false, open: null, msg: '' };

  var CSS = '' +
    '.mkt{background:#fff;border:1px solid #E6DDF3;border-radius:18px;margin:0 0 14px;font-family:Tajawal,Cairo,Tahoma,sans-serif;direction:rtl;color:#2E2148;overflow:hidden;box-shadow:0 6px 18px rgba(63,46,99,.06)}' +
    '.mkt-h{display:flex;align-items:center;gap:10px;padding:12px 16px;background:linear-gradient(135deg,#2B1B4E,#5B3E96);color:#fff;cursor:pointer;user-select:none}' +
    '.mkt-h b{font-size:16px}.mkt-h small{opacity:.8;font-size:12px}.mkt-n{background:#F4C95D;color:#2B1B4E;border-radius:99px;font-weight:900;font-size:12.5px;padding:1px 10px}.mkt-n.z{background:#BBF7D0;color:#14532D}' +
    '.mkt-h .tg{margin-inline-start:auto;font-size:18px;transition:.2s}.mkt.cl .mkt-h .tg{transform:rotate(90deg)}.mkt.cl .mkt-b{display:none}' +
    '.mkt-b{padding:12px 14px 14px}' +
    '.mkt-s{border:1px solid #EEE7F8;border-radius:14px;margin-bottom:12px;overflow:hidden}' +
    '.mkt-sh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;background:#FBF8FF;border-bottom:1px solid #EEE7F8;font-weight:800;font-size:14px}' +
    '.mkt-sh label{margin-inline-start:auto;font-size:12.5px;font-weight:700;color:#5B4A7A;display:flex;gap:6px;align-items:center;cursor:pointer}' +
    '.mkt-g{padding:8px 12px 2px;font-size:12.5px;font-weight:800;color:#6E5F82}' +
    '.mkt-r{display:flex;align-items:center;gap:10px;padding:8px 12px;border-top:1px dashed #F0EAF8}.mkt-r:first-child{border-top:0}' +
    '.mkt-r input{width:18px;height:18px;accent-color:#5B3E96;flex:none}.mkt-r .ic{width:34px;height:34px;border-radius:10px;background:#F3EEFB;display:flex;align-items:center;justify-content:center;font-size:17px;flex:none}' +
    '.mkt-r .tx{min-width:0;flex:1}.mkt-r .tx b{display:block;font-size:13.5px;line-height:1.45}.mkt-r .tx small{display:block;color:#7A6B93;font-size:12px;line-height:1.5}' +
    '.mkt-st{display:inline-block;font-size:10.5px;font-weight:800;border-radius:99px;padding:0 8px;margin-inline-start:4px;vertical-align:1px}.mkt-st.t{background:#E0F2FE;color:#075985}.mkt-st.f{background:#FEF3C7;color:#92400E}.mkt-st.a{background:#F1EBFA;color:#5B3E96}' +
    '.mkt-bt{border:0;border-radius:10px;padding:7px 12px;font:800 12.5px Tajawal,Cairo,sans-serif;cursor:pointer;background:#5B3E96;color:#fff;white-space:nowrap;flex:none}.mkt-bt.o{background:#fff;color:#5B3E96;border:1.5px solid #D9CCEE}' +
    '.mkt-go{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;background:#FBF8FF;border-top:1px solid #EEE7F8}' +
    '.mkt-go .mkt-bt{font-size:14px;padding:10px 18px;background:linear-gradient(135deg,#3F2E63,#8B6ABF)}.mkt-go .mkt-bt:disabled{opacity:.5;cursor:default}.mkt-go small{color:#6E5F82;font-size:12px}' +
    '.mkt-ch{display:flex;flex-wrap:wrap;gap:6px;padding:4px 12px 10px}.mkt-ch button{border:1px solid #E6DDF3;background:#fff;border-radius:99px;padding:4px 11px;font:700 12px Tajawal,Cairo,sans-serif;color:#4C2F7A;cursor:pointer}' +
    '.mkt-em{text-align:center;padding:16px;color:#14532D;font-weight:800;font-size:14px}.mkt-ld{text-align:center;padding:14px;color:#7A6B93;font-size:13px}' +
    '.mkt-ok{background:#ECFDF3;border:1px solid #BBF7D0;color:#14532D;border-radius:12px;padding:9px 12px;font-weight:800;font-size:13px;margin-bottom:10px}.mkt-er{background:#FEF2F2;border:1px solid #FECACA;color:#991B1B;border-radius:12px;padding:9px 12px;font-size:12.5px;margin-bottom:10px}' +
    '@media(max-width:600px){.mkt-h{padding:11px 12px}.mkt-b{padding:10px}.mkt-r{padding:8px 10px;gap:8px}.mkt-r .ic{display:none}.mkt-go .mkt-bt{width:100%}}' +
    '@media print{.mkt{display:none}}';

  function css() { if (document.getElementById('mkt-css')) return; var s = document.createElement('style'); s.id = 'mkt-css'; s.textContent = CSS; document.head.appendChild(s); }
  function sess() { return (window.MAAK && MAAK.session()) || null; }
  function subjName(prog, k) { if (prog === 'dumaj' && window.DUMAJ && DUMAJ.SUBJ && DUMAJ.SUBJ[k]) return DUMAJ.SUBJ[k].name; return Y_SUBJ[k] || k; }
  function hij(iso, long) { if (!iso) return ''; try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long' }).format(new Date(iso.length === 10 ? iso + 'T12:00:00' : iso)); } catch (e) { return ''; } }
  function hijDT(txt) {
    return AR(String(txt || '').replace(/(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})/g, function (m, d, hh, mm) {
      var h = +hh, ap = h < 12 ? 'ص' : 'م', h12 = h % 12 || 12; return hij(d, true) + ' — ' + AR(h12 + ':' + mm) + ' ' + ap;
    }).replace(/(\d{4}-\d{2}-\d{2})/g, function (m, d) { return hij(d, false) + ' هـ'; }));
  }
  function ago(iso) { var t = Date.parse(iso || ''); if (!t) return ''; var d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? 'اليوم' : d === 1 ? 'منذ أمس' : 'منذ ' + dn(d); }
  function dn(n) { return n === 1 ? 'يوم' : n === 2 ? 'يومين' : AR(n) + (n <= 10 ? ' أيام' : ' يوماً'); }
  function isoToday() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function daysTo(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  function inHub() { return !!document.getElementById('lh'); }
  function closedKey() { var s = sess() || {}; return 'mkt_cl_' + ((s.user && s.user.username) || s.u || ''); }

  // ---------- البيانات ----------
  function load() {
    var s = sess() || {}, body = {};
    if (s.support && s.kind !== 'student') body.as = { u: s.u || (s.user && s.user.username) };
    return MAAK.json('my_tasks', body).then(function (r) { S.data = r || { sign: [], todo: [], due: [] }; return S.data; });
  }
  function dueItems(D) {
    var C = window.SCHOOL_CAL, today = isoToday(); if (!C || !D.due || !D.due.length) return [];
    var t = C.termOf(today); if (!t) return [];
    var left = daysTo(today, t.end); if (left > 21 || left < 0) return [];
    var key = t.n === 1 ? 'report1' : 'report2';
    var miss = D.due.filter(function (x) { return (x.has || []).indexOf(key) < 0; });
    if (!miss.length) return [];
    var ex = daysTo(today, t.exams[0]);
    return [{ key: key, miss: miss, all: D.due.length, sub: ex > 0 ? 'الاختبارات بعد ' + dn(ex) : 'الفصل ينتهي بعد ' + dn(left) }];
  }
  function todoList(D) {
    var C = window.SCHOOL_CAL, today = isoToday();
    var seen = {};
    return (D.todo || []).filter(function (x) { var k = x.title + '|' + x.sub; if (seen[k]) return false; seen[k] = 1; return x.kind !== 'att'; });
  }

  // ---------- العرض ----------
  function stepTag(x) {
    if (x.t === 'plan' && x.step === 'teacher') return '<span class="mkt-st t">توقيعك كمعلم</span>';
    if (x.step === 'ack') return '<span class="mkt-st a">اطلاع</span>';
    return '<span class="mkt-st f">اعتماد نهائي</span>';
  }
  function signRow(x, i) {
    var title = x.name, sub = [];
    if (x.t === 'plan') { title += ' — خطة ' + subjName(x.prog, x.subj); sub.push(AR(x.goals || 0) + ' أهداف'); }
    if (x.t === 'rep') { title += ' — ' + (REPN[x.key] || 'تقرير دوري'); }
    if (x.t === 'capr') { sub.push(AR(x.n || 0) + ' نماذج'); }
    sub.unshift(x.progName || '');
    if (x.step === 'ack' && x.by) sub.push('اعتمده ' + x.by); else if (x.teacher && x.step !== 'teacher') sub.push(x.teacher);
    if (x.at) sub.push(ago(x.at));
    return '<label class="mkt-r"><input type="checkbox" data-si="' + i + '" checked><div class="ic">' + GRP[x.t].ic + '</div><div class="tx"><b>' + E(title) + stepTag(x) + '</b><small>' + E(sub.filter(Boolean).join(' · ')) + '</small></div><button type="button" class="mkt-bt o" data-view="' + i + '">👁️ عرض</button></label>';
  }
  function todoBtn(x) {
    if (x.kind === 'att') return 'تحضير';
    if (x.kind === 'capr_t') return 'مراجعة واعتماد';
    if (x.kind === 'rev') return 'تعديل الخطة';
    if (x.kind === 'edit') return 'مراجعة';
    if (x.kind === 'tm') return 'توقيع';
    if (x.kind === 'help') return 'فتح';
    if (x.kind === 'meet') return x.link ? 'انضمام' : '';
    if (x.kind === 'rep') return 'فتح الطالب';
    return (x.go || x.tab || x.pin) ? 'فتح' : '';
  }
  function render() {
    var h = S.host; if (!h) return;
    var D = S.data;
    if (!D) { h.innerHTML = head(null) + '<div class="mkt-b"><div class="mkt-ld">⏳ جارٍ تجهيز مهامك…</div></div>'; return; }
    var sign = D.sign || [], todo = todoList(D), due = dueItems(D);
    var n = sign.length + todo.length + due.length;
    var out = S.msg || '';
    var allAck = sign.length && sign.every(function (x) { return x.step === 'ack'; });
    if (sign.length) {
      var groups = ['plan', 'rep', 'capr'].map(function (t) { var L = []; sign.forEach(function (x, i) { if (x.t === t) L.push(signRow(x, i)); }); return L.length ? '<div class="mkt-g">' + GRP[t].ic + ' ' + GRP[t].t + ' (' + AR(L.length) + ')</div>' + L.join('') : ''; }).join('');
      out += '<div class="mkt-s"><div class="mkt-sh">🖋️ بانتظار توقيعك <span class="mkt-n">' + AR(sign.length) + '</span><label><input type="checkbox" data-all checked> تحديد الكل</label></div>' + groups +
        '<div class="mkt-go"><button type="button" class="mkt-bt" data-go>' + (allAck ? '👁️ اطلاع وتوقيع المحدد (' : '🖋️ اعتماد المحدد بتوقيعي (') + '<span data-cnt>' + AR(sign.length) + '</span>)</button><small>توقيعك المحفوظ يُضاف على كل عنصر محدد، وكل عنصر يمر بشروط الاعتماد نفسها.</small></div></div>';
    }
    if (todo.length || due.length) {
      out += '<div class="mkt-s"><div class="mkt-sh">📌 مهام أخرى <span class="mkt-n">' + AR(todo.length + due.length) + '</span></div>' +
        todo.map(function (x, i) { var bl = todoBtn(x); return '<div class="mkt-r"><div class="ic">' + E(x.icon || '📌') + '</div><div class="tx"><b>' + E(x.title) + '</b><small>' + E(hijDT(x.sub || '')) + (x.at && x.kind !== 'att' && x.kind !== 'meet' && x.kind !== 'bk' ? ' · ' + E(ago(x.at)) : '') + '</small></div>' + (bl ? '<button type="button" class="mkt-bt" data-todo="' + i + '">' + bl + '</button>' : '') + '</div>'; }).join('') +
        due.map(function (d) { return '<div class="mkt-r"><div class="ic">📄</div><div class="tx"><b>' + E(REPN[d.key]) + ' — باقي ' + AR(d.miss.length) + ' من ' + AR(d.all) + ' طلاب لم يُرفع تقريرهم</b><small>' + E(d.sub) + ' · اضغط على اسم الطالب لفتح ملفه</small></div></div><div class="mkt-ch">' + d.miss.map(function (s) { return '<button type="button" data-stu="' + E(s.prog) + ':' + E(s.pin) + '">' + E(s.name) + '</button>'; }).join('') + '</div>'; }).join('') + '</div>';
    }
    if (!n) out += '<div class="mkt-em">✅ ما عليك شي معلّق اليوم — الله يعطيك العافية</div>';
    h.innerHTML = head(n) + '<div class="mkt-b">' + out + '</div>';
  }
  function head(n) {
    return '<div class="mkt-h" data-tg><b>📋 مهامي اليوم</b>' + (n == null ? '' : '<span class="mkt-n' + (n ? '' : ' z') + '">' + (n ? AR(n) : '✓') + '</span>') + '<small>' + E(hij(isoToday(), true)) + '</small><span class="tg">▾</span></div>';
  }
  function counts() {
    var c = S.host.querySelectorAll('[data-si]:checked').length, el = S.host.querySelector('[data-cnt]'), go = S.host.querySelector('[data-go]');
    if (el) el.textContent = AR(c); if (go) go.disabled = !c || S.busy;
    var all = S.host.querySelector('[data-all]'); if (all) all.checked = c === S.host.querySelectorAll('[data-si]').length;
  }

  // ---------- الإجراءات ----------
  function openTab(tab) {
    var btn = Array.prototype.find.call(document.querySelectorAll('.tab-btn'), function (b) { return (b.getAttribute('onclick') || '').indexOf("'" + tab + "'") >= 0 && b.offsetParent; });
    if (btn) { btn.click(); btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return true; } return false;
  }
  function openStu(prog, pin, tab) {
    if (inHub() && window.LeaderHub) { try { LeaderHub.api.openStu(prog + ':' + pin); } catch (e) {} return; }
    if (typeof window.openStudentDetail === 'function') {
      Promise.resolve(window.openStudentDetail(prog, pin)).then(function () { if (tab) setTimeout(function () { openTab(tab); }, 350); });
    }
  }
  function viewSign(x) {
    if (x.t === 'rep') { if (window.MK_REPORTS) window.open(MK_REPORTS.publicUrl(x.prog, x.key, x.pin, x.ext || 'pdf'), '_blank'); return; }
    if (x.t === 'capr') return openStu(x.prog, x.pin, 'consents');
    if (window.EIEP) {
      MAAK.json('get', { path: x.prog + '/data/student-' + x.pin + '.json' }).then(function (d) {
        var P = d && d.iepPlan && d.iepPlan[x.subj]; if (!P) throw new Error('no');
        EIEP.setProgram(x.prog); EIEP.printPlan({ name: x.name, grade: d.grade || '', rows: [], pin: x.pin }, Object.assign({ prog: x.prog }, P), x.subj);
      }).catch(function () { openStu(x.prog, x.pin, 'plan'); });
    } else openStu(x.prog, x.pin, 'plan');
  }
  function doTodo(x) {
    if (x.kind === 'att') { var b = document.getElementById('att-tab-btn'); if (b && b.offsetParent) { b.click(); b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } else location.href = 'attendance_' + x.prog + '.html'; return; }
    if (x.kind === 'edit' && window.MKEdits) return MKEdits.openInbox();
    if (x.kind === 'meet' && x.link) return window.open(x.link, '_blank');
    if (x.go) { location.href = x.go; return; }
    if (x.pin) return openStu(x.prog, x.pin, x.kind === 'capr_t' ? 'consents' : x.kind === 'rev' ? 'plan' : x.tab);
    if (x.tab) { if (!openTab(x.tab) && typeof window.openMainTab === 'function') { var mb = Array.prototype.find.call(document.querySelectorAll('#main-tabs .tab-btn'), function (b) { return (b.getAttribute('onclick') || '').indexOf("'" + x.tab + "'") >= 0; }); if (mb) mb.click(); } }
  }
  async function bulk() {
    var sel = [].map.call(S.host.querySelectorAll('[data-si]:checked'), function (c) { return S.data.sign[+c.dataset.si]; });
    if (!sel.length || S.busy) return;
    var c = { plan: 0, rep: 0, capr: 0 }; sel.forEach(function (x) { c[x.t]++; });
    var lines = []; if (c.plan) lines.push('• ' + AR(c.plan) + ' خطة تربوية'); if (c.rep) lines.push('• ' + AR(c.rep) + ' تقرير دوري (يظهر لولي الأمر بعد الاعتماد)'); if (c.capr) lines.push('• نماذج موافقات ' + AR(c.capr) + ' طالب');
    if (window.MKSign && !(await MKSign.ensure())) return;
    var ackOnly = sel.every(function (x) { return x.step === 'ack'; });
    if (!confirm((ackOnly ? 'إضافة توقيعك «اطلاع» على ' : 'اعتماد ') + AR(sel.length) + ' عنصر بتوقيعك المحفوظ؟\n\n' + lines.join('\n'))) return;
    S.busy = true; var go = S.host.querySelector('[data-go]'); if (go) { go.disabled = true; go.textContent = '⏳ جارٍ الاعتماد…'; }
    try {
      var r = await MAAK.json('bulk_sign', { items: sel.map(function (x) { return { t: x.t, step: x.step, prog: x.prog, pin: x.pin, subj: x.subj, key: x.key }; }) });
      var F = r.failed || [];
      S.msg = (r.done ? '<div class="mkt-ok">✅ تم ' + (ackOnly ? 'الاطلاع على ' : 'اعتماد ') + AR(r.done) + ' عنصر بتوقيعك</div>' : '') + (F.length ? '<div class="mkt-er">⚠️ لم يُعتمد ' + AR(F.length) + ':<br>' + F.map(function (f) { var x = sel.filter(function (y) { return y.t === f.t && y.prog === f.prog && String(y.pin) === String(f.pin) && (y.subj || '') === (f.subj || '') && (y.key || '') === (f.key || ''); })[0]; return '• ' + E(x ? x.name : f.pin) + ' — ' + E(f.error || 'تعذّر'); }).join('<br>') + '</div>' : '');
      if (window.MKX && MKX.refreshNotifs) MKX.refreshNotifs();
      hubRefresh();
    } catch (e) {
      if (/توقيعك/.test(e.message) && window.MKSign) MKSign.open(); else S.msg = '<div class="mkt-er">⚠️ ' + E(e.message) + '</div>';
    }
    S.busy = false; await refresh();
    setTimeout(function () { S.msg = ''; }, 100);
  }
  function hubRefresh() {
    if (!inHub() || !window.LeaderHub) return;
    var A = LeaderHub.api; try { A.pub('reports/approvals.json').then(function (all) { if (all) A.H.approvals = all; }); } catch (e) {}
  }
  function onClick(e) {
    var t = e.target;
    if (t.closest('[data-tg]')) { var box = S.host; box.classList.toggle('cl'); try { localStorage.setItem(closedKey(), box.classList.contains('cl') ? '1' : ''); } catch (x) {} return; }
    var v = t.closest('[data-view]'); if (v) { e.preventDefault(); return viewSign(S.data.sign[+v.dataset.view]); }
    var d = t.closest('[data-todo]'); if (d) return doTodo(todoList(S.data)[+d.dataset.todo]);
    var st = t.closest('[data-stu]'); if (st) { var p = st.dataset.stu.split(':'); return openStu(p[0], p[1]); }
    if (t.closest('[data-go]')) return bulk();
  }
  function onChange(e) {
    if (e.target.matches('[data-all]')) { S.host.querySelectorAll('[data-si]').forEach(function (c) { c.checked = e.target.checked; }); }
    if (e.target.matches('[data-si],[data-all]')) counts();
  }

  // ---------- التركيب ----------
  function refresh() { return load().then(render).catch(function (e) { if (S.host) S.host.querySelector('.mkt-b') && (S.host.querySelector('.mkt-b').innerHTML = '<div class="mkt-ld">تعذّر تحميل المهام: ' + E(e.message) + '</div>'); }); }
  function mount(where, before) {
    css();
    var old = document.querySelector('.mkt'); if (old && old.parentNode) old.parentNode.removeChild(old);
    var box = document.createElement('div'); box.className = 'mkt'; S.host = box;
    try { if (localStorage.getItem(closedKey())) box.classList.add('cl'); } catch (e) {}
    box.addEventListener('click', onClick); box.addEventListener('change', onChange);
    if (before) before.parentNode.insertBefore(box, before); else where.insertBefore(box, where.firstChild);
    if (S.data) render(); else render();
    refresh();
    return box;
  }
  // صفحة المعلم: فوق التبويبات الرئيسية (بعد شريط «وين وصلنا»)
  function autoTeacher() {
    if (!/teachers-portal\.html/.test(location.pathname)) return;
    var n = 0, t = setInterval(function () {
      var tabs = document.getElementById('main-tabs'), s = sess();
      if (tabs && tabs.offsetParent && s && s.kind === 'teacher') { clearInterval(t); if (!document.querySelector('.mkt')) mount(null, tabs); }
      if (++n > 120) clearInterval(t);
    }, 500);
  }
  window.MKTasks = { mount: mount, refresh: refresh, state: S };
  autoTeacher();
})();
