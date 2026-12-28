/* أنواع التقارير الموحّدة لكل الصفحات (المعلم، مشرف البرنامج، المشرف العام، ولي الأمر)
   المسار في التخزين: reports/{key}-{pin}.{ext} ليسير، و reports/dumaj/{key}-{pin}.{ext} للدمج الفكري
   ويُحفظ فهرس الملفات المرفوعة في ملف الطالب: reportFiles = { psych:{ext,name,date,by}, ... } */
(function () {
  var SB = 'https://pyrxwqgapwjwhiskowhk.supabase.co';
  var KEY = 'sb_publishable_bfe-B4f-Rag1SR0-PoIb9w_nMfA1Ere';
  var TYPES = [
    { key: 'psych',   label: 'التقرير النفسي الموحد', icon: '🧠', tag: 'نفسي', bg: '#EAE1F7' },
    { key: 'medical', label: 'التقرير الطبي',          icon: '🏥', tag: 'طبي',  bg: '#dbeafe' },
    { key: 'report1', label: 'التقرير الدوري ١',       icon: '📄', tag: 'دوري', bg: '#fef3c7' },
    { key: 'report2', label: 'التقرير الدوري ٢',       icon: '📊', tag: 'دوري', bg: '#d1fae5' },
    { key: 'report3', label: 'التقرير الدوري ٣',       icon: '📋', tag: 'دوري', bg: '#EAE1F7' }
  ];
  var EXTS = ['pdf', 'PDF', 'docx', 'doc', 'jpg', 'png'];
  function folder(prog) { return prog === 'dumaj' ? 'dumaj/' : ''; }
  function objPath(prog, key, pin, ext) { return folder(prog) + key + '-' + pin + '.' + ext; }
  function publicUrl(prog, key, pin, ext) { if (ext === 'gen') return 'periodic.html?p=' + encodeURIComponent(prog) + '&pin=' + encodeURIComponent(pin) + '&k=' + encodeURIComponent(key); return SB + '/storage/v1/object/public/reports/' + objPath(prog, key, pin, ext); }
  function teacherFileUrl(prog, r) { return r && r.fileKey && r.ext ? SB + '/storage/v1/object/public/reports/' + prog + '/' + r.fileKey + '.' + r.ext : ''; }
  async function headOk(url) { try { var r = await fetch(url + '?t=' + Date.now(), { method: 'HEAD' }); return r.ok; } catch (e) { return false; } }
  // يبحث عن ملف كل نوع: من الفهرس أولاً، ثم بفحص الامتدادات (للملفات القديمة المرفوعة قبل الفهرس)
  async function find(prog, pin, index, quick) {
    index = index || {};
    var out = {};
    await Promise.all(TYPES.map(async function (t) {
      var f = index[t.key];
      var isParent = false; try { isParent = window.MAAK && MAAK.session() && MAAK.session().kind === 'student'; } catch (e) {}
      if (f && f.ext && isParent && f.status && f.status !== 'approved') return; // التقرير الدوري لا يظهر لولي الأمر قبل اعتماده
      if (f && f.ext) { out[t.key] = { url: publicUrl(prog, t.key, pin, f.ext), ext: f.ext, name: f.name || '', date: f.date || '', by: f.by || '', status: f.status || '', note: f.note || '', appr: f.appr || null }; return; }
      if (isParent && /^report/.test(t.key)) return;
      var exts = quick ? ['pdf'] : EXTS;
      for (var i = 0; i < exts.length; i++) { var u = publicUrl(prog, t.key, pin, exts[i]); if (await headOk(u)) { out[t.key] = { url: u, ext: exts[i] }; return; } }
    }));
    return out;
  }
  async function upload(prog, key, pin, file) {
    var ext = String(file.name.split('.').pop() || 'pdf').toLowerCase();
    // حذف النسخ السابقة بامتدادات أخرى حتى لا يُعرض ملف قديم
    await Promise.all(EXTS.filter(function (e) { return e !== ext; }).map(function (e) { return fetch(SB + '/storage/v1/object/reports/' + objPath(prog, key, pin, e), { method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }).catch(function () {}); }));
    var r = await fetch(SB + '/storage/v1/object/reports/' + objPath(prog, key, pin, ext), { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'true' }, body: file });
    return r.ok ? ext : null;
  }
  async function remove(prog, key, pin) {
    await Promise.all(EXTS.map(function (e) { return fetch(SB + '/storage/v1/object/reports/' + objPath(prog, key, pin, e), { method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }).catch(function () {}); }));
  }
  // تحديث فهرس التقارير داخل ملف الطالب (قراءة ثم دمج ثم حفظ)
  async function setIndex(prog, pin, key, val) {
    try {
      var p = 'reports/' + prog + '/data/student-' + pin + '.json';
      var r = await fetch(SB + '/storage/v1/object/public/' + p + '?t=' + Date.now());
      var d = r.ok ? await r.json() : {}; d = d && typeof d === 'object' ? d : {};
      d.reportFiles = Object.assign({}, d.reportFiles || {});
      if (val) d.reportFiles[key] = val; else delete d.reportFiles[key];
      var w = await fetch(SB + '/storage/v1/object/' + p, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', 'x-upsert': 'true' }, body: JSON.stringify(d) });
      return w.ok ? d : null;
    } catch (e) { return null; }
  }
  window.MK_REPORTS = { TYPES: TYPES, publicUrl: publicUrl, teacherFileUrl: teacherFileUrl, find: find, upload: upload, remove: remove, setIndex: setIndex };
})();
