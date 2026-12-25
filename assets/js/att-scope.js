/* صلاحيات كشف الحضور
   - يسير: كل معلم يحضّر طلابه المسندين له فقط.
   - الدمج الفكري: معلم الفصل يحضّر طلاب صفّه فقط.
   - الكشف يُفتح من بوابة المعلمين (تبويب التحضير). العرض الكامل للقراءة فقط من لوحة مشرف البرنامج.
   - الحفظ يدمج بيانات المعلم مع بيانات زملائه في نفس الأسبوع بدل الكتابة فوقها. */
(function () {
  var M = null, VIEW = false;
  try { if (window.parent && window.parent !== window && window.parent.__MK_ATT) M = window.parent.__MK_ATT; } catch (e) {}
  if (!M) {
    try { var t = +localStorage.getItem('mk_att_view') || 0; VIEW = /[?&]view=1/.test(location.search) && Date.now() - t < 30 * 60 * 1000; } catch (e) {}
    if (!VIEW) { location.replace('login.html?tab=teacher&to=teachers-portal.html'); return; }
  }
  window.__ATT_SCOPE = { teacher: M, view: VIEW };
  var allow = M ? (M.students || []).map(function (s) { return String(s.pin); }) : null;

  function scopeArr(arr) {
    if (!allow) return;
    var have = {};
    for (var i = arr.length - 1; i >= 0; i--) { if (allow.indexOf(String(arr[i].pin)) < 0) arr.splice(i, 1); else have[arr[i].pin] = 1; }
    (M.students || []).forEach(function (s) { if (!have[s.pin]) arr.push({ pin: String(s.pin), name: s.name || '' }); });
  }
  // قائمة الطلاب الموحّدة تمر عبر صلاحيات المعلم
  if (window.Roster && Roster.syncArray) {
    var orig = Roster.syncArray;
    Roster.syncArray = function (prog, arr, map) { return orig(prog, arr, map).then(function (ok) { scopeArr(arr); return true; }); };
  }

  var css = document.createElement('style');
  css.textContent = '.att-scope{margin:0 auto 14px;max-width:1200px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#fff;border:1.5px solid #E4DAF3;border-radius:16px;padding:12px 16px;font-family:Tajawal,Cairo,sans-serif;direction:rtl}' +
    '.att-scope b{color:#2E2148;font-size:1rem}.att-scope small{color:#6E5F82}.att-scope .ch{margin-right:auto;background:#EDE6F8;color:#4C2F7A;border-radius:999px;padding:5px 12px;font-weight:800;font-size:.85rem}' +
    'body.att-embed .page-header,body.att-embed .mk-topbar,body.att-embed .mk-backtop{display:none!important}body.att-embed{padding-top:10px!important}body.att-view [onclick*="saveAttendance"],body.att-view [onclick*="markAllPresent"],body.att-view [onclick*="markDay"],body.att-view .pdf-btn-row .btn-success,body.att-view .sign-section,body.att-view #bulk-row,body.att-view .bulk-row{display:none!important}';
  document.head.appendChild(css);

  function SB() { return { url: window.SB_URL || 'https://pyrxwqgapwjwhiskowhk.supabase.co', key: window.SB_KEY || 'sb_publishable_bfe-B4f-Rag1SR0-PoIb9w_nMfA1Ere' }; }

  window.addEventListener('load', function () {
    var prog = (typeof PROGRAM !== 'undefined') ? PROGRAM : '';
    try { scopeArr(STUDENTS); } catch (e) {}
    if (M) document.body.classList.add('att-embed');
    if (VIEW) document.body.classList.add('att-view');
    var bar = document.createElement('div'); bar.className = 'att-scope';
    bar.innerHTML = M
      ? '<span style="font-size:1.6rem">📋</span><span><b>تحضير طلابي</b><br><small>' + (prog === 'dumaj' ? 'طلاب فصلك في برنامج الدمج الفكري' : 'طلابك المسندون إليك في برنامج يسير') + ' — يُحفظ تحضيرك مع تحضير زملائك دون أن يُمسح.</small></span><span class="ch">👨‍🏫 ' + (M.name || '') + ' · ' + (allow.length) + ' طالب</span>'
      : '<span style="font-size:1.6rem">👁️</span><span><b>عرض كشف الحضور</b><br><small>للاطلاع فقط — التحضير يتم من بوابة المعلمين لكل معلم على طلابه.</small></span>';
    var tb = document.querySelector('.toolbar'); if (tb && tb.parentNode) tb.parentNode.insertBefore(bar, tb);
    var tn = document.getElementById('teacherName');
    if (M && tn) { tn.value = M.name || ''; tn.readOnly = true; }
    if (VIEW) { var rt = window.renderTable; window.renderTable = function () { rt.apply(this, arguments); document.querySelectorAll('#tableBody select,#tableBody input').forEach(function (el) { el.disabled = true; }); }; }

    // الحفظ: نقرأ آخر نسخة من السحابة وندمج طلاب هذا المعلم فقط
    window.saveAttendance = async function () {
      if (!M) return;
      showToast('⏳ جاري الحفظ...');
      var s = SB(), wk = weekKey(currentWeekStart), H = { apikey: s.key, Authorization: 'Bearer ' + s.key };
      var path = s.url + '/storage/v1/object/reports/' + prog + '/attendance/attendance-' + wk + '.json';
      var cur = null;
      try { var r0 = await fetch(path + '?t=' + Date.now(), { headers: H, cache: 'no-store' }); if (r0.ok) cur = await r0.json(); } catch (e) {}
      cur = cur || {};
      var data = Object.assign({}, cur.data || {}), mine = attendanceData[wk] || {};
      allow.forEach(function (p) { if (mine[p]) data[p] = mine[p]; });
      var cv = document.getElementById('teacherCanvas'), sign = (typeof canvases !== 'undefined' && canvases.teacherCanvas && canvases.teacherCanvas.hasContent && cv) ? cv.toDataURL() : null;
      var signs = Object.assign({}, cur.signs || {}); signs[M.user] = { name: M.name, sign: sign || (signs[M.user] && signs[M.user].sign) || null, pins: allow, savedAt: new Date().toISOString() };
      var payload = Object.assign({}, cur, { week: wk, semester: (document.getElementById('semesterSelect') || {}).value || cur.semester || '', program: prog, data: data, signs: signs, teacher: M.name, teacherSign: sign || cur.teacherSign || null, savedAt: new Date().toISOString() });
      var body = JSON.stringify(payload), hj = Object.assign({ 'Content-Type': 'application/json' }, H);
      try {
        var res = await fetch(path, { method: 'PUT', headers: hj, body: body });
        if (!res.ok) res = await fetch(path, { method: 'POST', headers: Object.assign({ 'x-upsert': 'true' }, hj), body: body });
        if (res.ok) { attendanceData[wk] = data; showToast('✅ تم حفظ تحضير طلابك'); } else showToast('❌ فشل الحفظ، حاول مرة أخرى');
      } catch (e) { showToast('❌ تعذّر الاتصال بالخادم'); }
    };

    // التحميل: نعرض توقيع هذا المعلم واسمه فقط، ونقرأ الملفات القديمة المحفوظة بتاريخ اليوم السابق
    window.loadAttendance = async function (wk) {
      var s = SB(), H = { apikey: s.key, Authorization: 'Bearer ' + s.key };
      var get = function (k) { return fetch(s.url + '/storage/v1/object/reports/' + prog + '/attendance/attendance-' + k + '.json?t=' + Date.now(), { headers: H, cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
      var p = await get(wk);
      if (!p) { var d = new Date(wk + 'T12:00:00'); d.setDate(d.getDate() - 1); var old = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); p = await get(old); }
      if (p && p.data) attendanceData[wk] = p.data;
      if (tn) tn.value = M ? (M.name || '') : ((p && p.teacher) || '');
      renderTable(); updateStats();
    };
  });
})();
