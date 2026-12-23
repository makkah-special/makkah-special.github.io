/* ============================================================
   منصة مَعَاك — أدوات المعلم الإضافية (teachers-portal.html)
   - تبويب «😊 يومي ولقاءات» داخل ملف الطالب:
     1) رموز «يومي في المدرسة»: المزاج، المشاركة، الأكل + ملاحظة قصيرة
     2) تحديد موعد لقاء مع ولي الأمر (يظهر عنده مع زر «أضف للتقويم»)
   يعتمد على دوال الصفحة: saveStudentData, showToast, escHtml, currentDetail, currentTeacher
   ============================================================ */
(function () {
  'use strict';
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var todayKey = function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var esc = function (s) { try { return escHtml(s); } catch (e) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); } };
  var toast = function (m) { try { showToast(m); } catch (e) { } };
  var det = function () { try { return currentDetail; } catch (e) { return null; } };
  var teacherName = function () { try { return (currentTeacher && currentTeacher.name) || ''; } catch (e) { return ''; } };
  var parseKey = function (k) { var p = String(k).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  var hijri = function (d) { try { return d.toLocaleDateString('ar-SA-u-ca-islamic-umalqura', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; } };

  var SYM = {
    mood: { label: '😊 المزاج', opts: [['happy', '😊', 'سعيد'], ['ok', '😐', 'عادي'], ['upset', '😟', 'متضايق']] },
    part: { label: '🙋 المشاركة', opts: [['great', '🙋', 'ممتازة'], ['good', '👍', 'جيدة'], ['low', '🤏', 'قليلة']] },
    food: { label: '🍎 الأكل', opts: [['full', '🍎', 'أكل وجبته'], ['some', '🥪', 'أكل شوي'], ['none', '🚫', 'ما أكل']] }
  };
  var draft = {};

  var css = document.createElement('style');
  css.textContent = [
    '.tt-row{margin-bottom:16px}',
    '.tt-row .lbl{font-weight:800;color:#2E2148;margin-bottom:8px}',
    '.tt-opts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
    '.tt-opt{border:1.5px solid #E4DAF3;background:#fff;border-radius:16px;padding:10px 4px;cursor:pointer;font-family:inherit;text-align:center;transition:.15s}',
    '.tt-opt .e{display:block;font-size:2rem;line-height:1.2}',
    '.tt-opt span{display:block;font-size:.82rem;font-weight:700;color:#3F2E63;margin-top:2px}',
    '.tt-opt.on{border-color:#6B4C9A;background:#F1ECFA;box-shadow:0 0 0 3px rgba(107,76,154,.18)}',
    '.tt-in{width:100%;padding:11px 14px;border-radius:12px;border:1.5px solid #DCD2EE;font-family:inherit;font-size:.95rem;background:#fff;color:#221335}',
    '.tt-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}',
    '.tt-grid label{display:block;font-size:.82rem;font-weight:800;color:#6E5F82;margin-bottom:5px}',
    '.tt-hist{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}',
    '.tt-hist span{background:#F7F3FD;border-radius:10px;padding:5px 10px;font-size:.8rem;color:#3F2E63}',
    '.tt-meet{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border:1px solid #ECE5F7;border-radius:12px;margin-top:8px;font-size:.88rem}',
    '.tt-meet button{border:0;background:#FEF2F2;color:#B42318;border-radius:10px;padding:6px 10px;font-weight:800;cursor:pointer;font-family:inherit}',
    '.tt-saved{font-size:.8rem;color:#0F7A62;font-weight:700;margin-top:8px}',
    '@media(max-width:520px){.tt-grid{grid-template-columns:minmax(0,1fr)}}'
  ].join('\n');
  document.head.appendChild(css);

  function injectTab() {
    var tabs = document.getElementById('detail-tabs');
    var detail = document.getElementById('student-detail');
    if (!tabs || !detail || document.getElementById('detail-tab-daily')) return;
    var btn = document.createElement('button');
    btn.className = 'tab-btn'; btn.type = 'button';
    btn.textContent = '😊 يومي في المدرسة';
    btn.setAttribute('onclick', "openDetailTab('daily',this)");
    // «يومي في المدرسة» أُلغي — لا يُضاف زره، ويبقى العنصر مخفياً فقط لعدم كسر بقية الأدوات
    btn = null;
    var pane = document.createElement('div');
    pane.className = 'tab-pane'; pane.id = 'detail-tab-daily'; pane.style.display = 'none';
    pane.innerHTML =
      '<div class="s-card"><div class="s-card-head"><span>😊 يومي في المدرسة</span>' +
      '<button class="btn-sm btn-sm-primary" type="button" id="tt-save-daily">💾 حفظ يوم الطالب</button></div>' +
      '<div class="s-card-body"><div id="tt-daily-date" style="color:#6E5F82;font-size:.88rem;margin-bottom:12px"></div><div id="tt-daily"></div>' +
      '<input class="tt-in" id="tt-note" maxlength="120" placeholder="ملاحظة قصيرة لولي الأمر (اختياري)">' +
      '<div id="tt-daily-hist" class="tt-hist"></div></div></div>';
    detail.appendChild(pane);
    // تبويب مستقل لمواعيد اللقاء مع ولي الأمر — بعد «لوحة التعزيز»
    var mbtn = document.createElement('button');
    mbtn.className = 'tab-btn'; mbtn.type = 'button'; mbtn.textContent = '📅 لقاء ولي الأمر';
    mbtn.setAttribute('onclick', "openDetailTab('meet',this)");
    tabs.appendChild(mbtn);
    var mpane = document.createElement('div');
    mpane.className = 'tab-pane'; mpane.id = 'detail-tab-meet';
    mpane.innerHTML =
      '<div class="s-card"><div class="s-card-head"><span>📅 موعد لقاء مع ولي الأمر</span>' +
      '<button class="btn-sm btn-sm-primary" type="button" id="tt-add-meet">➕ إضافة الموعد</button></div>' +
      '<div class="s-card-body"><div class="tt-grid">' +
      '<div><label>نوع اللقاء</label><select class="tt-in" id="tt-m-title"><option>لقاء مناقشة الخطة الفردية</option><option>لقاء متابعة تقدم الطالب</option><option>اجتماع فريق الخطة</option><option>تسليم التقرير الفصلي</option><option>لقاء آخر</option></select></div>' +
      '<div><label>المكان</label><input class="tt-in" id="tt-m-place" value="مدرسة مكة المكرمة المتوسطة"></div>' +
      '<div><label>التاريخ</label><input class="tt-in" type="date" id="tt-m-date"></div>' +
      '<div><label>الوقت</label><input class="tt-in" type="time" id="tt-m-time" value="09:00"></div>' +
      '<div><label>المدة</label><select class="tt-in" id="tt-m-dur"><option value="30">٣٠ دقيقة</option><option value="45" selected>٤٥ دقيقة</option><option value="60">ساعة</option></select></div>' +
      '<div><label>ملاحظة لولي الأمر</label><input class="tt-in" id="tt-m-desc" maxlength="160" placeholder="مثال: نرجو إحضار ملف الطالب"></div>' +
      '</div><div id="tt-meet-list" style="margin-top:12px"></div></div></div>';
    detail.appendChild(mpane);
    mpane.addEventListener('click', function (e) { var del = e.target.closest('[data-del-meet]'); if (del) removeMeeting(del.getAttribute('data-del-meet')); });
    document.getElementById('tt-save-daily').addEventListener('click', saveDaily);
    document.getElementById('tt-add-meet').addEventListener('click', addMeeting);
    pane.addEventListener('click', function (e) {
      var o = e.target.closest('.tt-opt');
      if (o) { draft[o.dataset.k] = o.dataset.v; renderDailyEditor(); }
      var del = e.target.closest('[data-del-meet]');
      if (del) removeMeeting(del.getAttribute('data-del-meet'));
    });
  }

  function renderDailyEditor() {
    var d = det(); var box = document.getElementById('tt-daily'); if (!d || !box) return;
    box.innerHTML = Object.keys(SYM).map(function (k) {
      return '<div class="tt-row"><div class="lbl">' + SYM[k].label + '</div><div class="tt-opts">' + SYM[k].opts.map(function (o) {
        return '<button type="button" class="tt-opt' + (draft[k] === o[0] ? ' on' : '') + '" data-k="' + k + '" data-v="' + o[0] + '"><span class="e">' + o[1] + '</span><span>' + o[2] + '</span></button>';
      }).join('') + '</div></div>';
    }).join('');
  }

  function renderAll() {
    var d = det(); if (!d) return;
    var daily = (d.data && d.data.daily) || {};
    var t = todayKey();
    draft = Object.assign({}, daily[t] || {});
    document.getElementById('tt-daily-date').textContent = '📆 ' + hijri(new Date()) + (daily[t] ? ' — تم التسجيل اليوم، تقدر تعدّل' : '');
    document.getElementById('tt-note').value = (daily[t] && daily[t].note) || '';
    renderDailyEditor();
    var keys = Object.keys(daily).sort().reverse().filter(function (k) { return k !== t; }).slice(0, 5);
    var flat = {}; Object.keys(SYM).forEach(function (k) { SYM[k].opts.forEach(function (o) { flat[k + o[0]] = o[1]; }); });
    document.getElementById('tt-daily-hist').innerHTML = keys.length ? keys.map(function (k) {
      var x = daily[k]; return '<span>' + esc(parseKey(k).toLocaleDateString('ar-SA', { weekday: 'short' })) + ' ' + (flat['mood' + x.mood] || '·') + (flat['part' + x.part] || '·') + (flat['food' + x.food] || '·') + '</span>';
    }).join('') : '';
    var md = document.getElementById('tt-m-date'); if (md && !md.value) md.value = t;
    renderMeetings();
  }

  async function saveDaily() {
    var d = det(); if (!d) return;
    if (!draft.mood && !draft.part && !draft.food) { toast('⚠️ اختر رمزاً واحداً على الأقل'); return; }
    var daily = Object.assign({}, (d.data && d.data.daily) || {});
    daily[todayKey()] = { mood: draft.mood || '', part: draft.part || '', food: draft.food || '', note: (document.getElementById('tt-note').value || '').trim().slice(0, 120), teacher: teacherName(), at: new Date().toISOString() };
    // نحتفظ بآخر ٤٥ يوم فقط
    var keys = Object.keys(daily).sort().reverse();
    keys.slice(45).forEach(function (k) { delete daily[k]; });
    var btn = document.getElementById('tt-save-daily'); btn.disabled = true;
    var saved = await saveStudentData(d.program, d.pin, { daily: daily });
    btn.disabled = false;
    if (saved) { d.data = saved; toast('✅ تم حفظ يوم الطالب — يظهر الآن لولي الأمر'); renderAll(); }
    else toast('⚠️ تعذر الحفظ، تحقق من الاتصال');
  }

  function renderMeetings() {
    var d = det(); var box = document.getElementById('tt-meet-list'); if (!d || !box) return;
    var list = Array.isArray(d.data && d.data.meetings) ? d.data.meetings : [];
    var t = todayKey();
    var iso = function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(x || ''); };
    var up = list.filter(function (m) { return !iso(m.date) || m.date >= t; });
    box.innerHTML = up.length ? '<div style="font-weight:800;color:#2E2148">المواعيد القادمة</div>' + up.map(function (m) {
      return '<div class="tt-meet"><div><b>' + esc(m.title || 'لقاء') + '</b><div style="color:#6E5F82">' + esc(iso(m.date) ? hijri(parseKey(m.date)) : (m.date || m.when || '')) + (m.time ? ' — ' + esc(m.time) : '') + '</div></div>' +
        (m.id ? '<button type="button" data-del-meet="' + esc(m.id) + '">حذف</button>' : '') + '</div>';
    }).join('') : '<div style="color:#6E5F82;font-size:.85rem">ما فيه مواعيد قادمة لهذا الطالب.</div>';
  }

  async function addMeeting() {
    var d = det(); if (!d) return;
    var date = document.getElementById('tt-m-date').value, time = document.getElementById('tt-m-time').value;
    if (!date) { toast('⚠️ حدد تاريخ اللقاء'); return; }
    if (date < todayKey()) { toast('⚠️ التاريخ المختار مضى'); return; }
    var m = {
      id: 'm' + Date.now().toString(36), title: document.getElementById('tt-m-title').value,
      date: date, time: time || '09:00', duration: Number(document.getElementById('tt-m-dur').value) || 45,
      place: (document.getElementById('tt-m-place').value || '').trim(), desc: (document.getElementById('tt-m-desc').value || '').trim(),
      by: teacherName(), createdAt: new Date().toISOString()
    };
    var list = (Array.isArray(d.data && d.data.meetings) ? d.data.meetings : []).concat([m]);
    var saved = await saveStudentData(d.program, d.pin, { meetings: list });
    if (saved) { d.data = saved; document.getElementById('tt-m-desc').value = ''; toast('✅ تمت إضافة الموعد — يظهر لولي الأمر مع زر «أضف للتقويم»'); renderMeetings(); }
    else toast('⚠️ تعذر الحفظ، تحقق من الاتصال');
  }

  async function removeMeeting(id) {
    var d = det(); if (!d) return;
    var list = (Array.isArray(d.data && d.data.meetings) ? d.data.meetings : []).filter(function (m) { return m.id !== id; });
    var saved = await saveStudentData(d.program, d.pin, { meetings: list });
    if (saved) { d.data = saved; toast('🗑️ تم حذف الموعد'); renderMeetings(); }
    else toast('⚠️ تعذر الحذف، تحقق من الاتصال');
  }

  function hook() {
    injectTab();
    var orig = window.openStudentDetail;
    if (typeof orig === 'function' && !orig.__mk) {
      window.openStudentDetail = async function () {
        var r = await orig.apply(this, arguments);
        try { renderAll(); } catch (e) { console.error(e); }
        return r;
      };
      window.openStudentDetail.__mk = true;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();
