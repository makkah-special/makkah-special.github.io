/* قائمة الطلاب الموحّدة: كل الصفحات تقرأ الطلاب من إعدادات البرنامج (لوحة المشرف)
   بدل القوائم المكتوبة داخل كل صفحة. إذا تعذّر الاتصال تبقى القائمة المكتوبة في الصفحة كما هي. */
(function () {
  var SB = 'https://pyrxwqgapwjwhiskowhk.supabase.co';
  var cache = {};
  // الطالب المتخرّج أو المنقول للأرشيف لا يظهر في أي قائمة تشغيلية
  function isArchived(s, cfg) {
    if (!s) return true;
    if (s.status === 'archived' || s.status === 'graduated' || s.graduated) return true;
    if (s.status === 'active') return false;
    if (s.archived_at) return true;
    var A = cfg && Array.isArray(cfg.archived) ? cfg.archived : [];
    return A.some(function (a) { return a && String(a.pin) === String(s.pin); });
  }
  function active(cfg) { return ((cfg && Array.isArray(cfg.students)) ? cfg.students : []).filter(function (s) { return s && s.pin && !isArchived(s, cfg); }); }
  function load(prog) {
    if (!cache[prog]) {
      cache[prog] = fetch(SB + '/storage/v1/object/public/reports/admin-' + prog + '-config.json?t=' + Date.now())
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (c) {
          var list = c && Array.isArray(c.students) ? c.students : null;
          if (!list || !list.length) return null;
          return list.filter(function (s) { return s && s.pin && !isArchived(s, c); })
            .map(function (s) { return { pin: String(s.pin), name: s.name || '', grade: s.grade || '', phone: s.phone || '' }; });
        })
        .catch(function () { return null; });
    }
    return cache[prog];
  }
  // يستبدل محتوى مصفوفة موجودة بالقائمة الحالية (map لتحويل شكل العنصر)
  function syncArray(prog, arr, map) {
    return load(prog).then(function (list) {
      if (!list) return false;
      arr.length = 0;
      list.forEach(function (s) { arr.push(map ? map(s) : s); });
      return true;
    });
  }
  // يستبدل طلاب برنامج معيّن داخل كائن مفاتيحه رموز الطلاب
  function syncObject(prog, obj, map) {
    return load(prog).then(function (list) {
      if (!list) return false;
      Object.keys(obj).forEach(function (k) { if (!obj[k] || obj[k].program === prog || obj[k].program == null) delete obj[k]; });
      list.forEach(function (s) { obj[s.pin] = map ? map(s) : s; });
      return true;
    });
  }
  // يعيد بناء قائمة اختيار طالب مجمّعة حسب الصف
  function fillSelect(prog, select, placeholder) {
    return load(prog).then(function (list) {
      if (!list || !select) return false;
      var cur = select.value, groups = {};
      list.forEach(function (s) { var g = String(s.grade || 'بدون صف').replace(/\s*\/\s*[\d٠-٩]+\s*$/, ''); (groups[g] = groups[g] || []).push(s); });
      var esc = function (v) { return String(v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
      select.innerHTML = '<option value="">' + esc(placeholder || '— اختر الطالب —') + '</option>' +
        Object.keys(groups).sort().map(function (g) {
          return '<optgroup label="' + esc(g) + '">' + groups[g].map(function (s) {
            return '<option value="' + esc(s.pin) + '">' + esc(s.name) + ' — ' + esc(s.pin) + '</option>';
          }).join('') + '</optgroup>';
        }).join('');
      if (cur) select.value = cur;
      return true;
    });
  }
  window.Roster = { isArchived: isArchived, active: active, load: load, syncArray: syncArray, syncObject: syncObject, fillSelect: fillSelect };
})();
