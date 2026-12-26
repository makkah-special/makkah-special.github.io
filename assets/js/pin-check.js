/* التحقق من رموز الدخول بدون كتابتها داخل الكود.
   - رمز البرنامج: نفس رمز لوحة المشرف (يسير أو الدمج) المحفوظ في إعدادات البرنامج.
   - رموز المدير ورئيس القسم: محفوظة كبصمة مشفّرة (SHA-256) في ملف إعدادات على السحابة، فتعمل من أي جهاز. */
(function () {
  var SB = 'https://pyrxwqgapwjwhiskowhk.supabase.co';
  var KEY = 'sb_publishable_bfe-B4f-Rag1SR0-PoIb9w_nMfA1Ere';
  function getJSON(path) {
    return fetch(SB + '/storage/v1/object/public/' + path + '?t=' + Date.now())
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  // بعد تفعيل الحماية: الخادم تحقق من كلمة المرور عند الدخول، والصفحة تقبل الجلسة الموقّعة حسب صلاحيتها
if (window.MAAK && MAAK.secure) {
  window.__MK_PIN_ROLE = { 'principal-account.json': ['principal'], 'section-head-account.json': ['section_head'] };
}
function putJSON(path, obj) {
    return fetch(SB + '/storage/v1/object/' + path, { method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', 'x-upsert': 'true' },
      body: JSON.stringify(obj) }).then(function (r) { return r.ok; }).catch(function () { return false; });
  }
  function sha(text) {
    var data = new TextEncoder().encode(text);
    return crypto.subtle.digest('SHA-256', data).then(function (b) {
      return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
    });
  }
  // رمز البرنامج = رمز لوحة المشرف
  function programPin(prog, value) {
    return getJSON('reports/admin-' + prog + '-config.json').then(function (c) {
      return !!(c && c.pin && String(value).trim() === String(c.pin));
    });
  }
  // حساب محفوظ ببصمة: { salt, hash, user? }
  function checkAccount(file, user, pass) {
    if (window.__MK_PIN_ROLE && window.__MK_PIN_ROLE[file]) {
      var ses = MAAK.session(), ok = !!(ses && ses.kind === 'lead' && MAAK.can.apply(MAAK, window.__MK_PIN_ROLE[file]));
      return Promise.resolve({ ok: ok, missing: false });
    }
    return getJSON('reports/' + file).then(function (c) {
      if (!c || !c.hash) return { ok: false, missing: true };
      if (c.user && String(user || '').trim() !== c.user) return { ok: false };
      return sha(c.salt + '|' + String(pass)).then(function (h) { return { ok: h === c.hash }; });
    });
  }
  function setAccount(file, user, pass) {
    if (window.__MK_PIN_ROLE) return Promise.resolve(false); // كلمات المرور تُغيَّر من صفحة الدخول بعد تفعيل الحماية
    var salt = Array.from(crypto.getRandomValues(new Uint8Array(12))).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
    return sha(salt + '|' + String(pass)).then(function (h) {
      var o = { salt: salt, hash: h, updatedAt: new Date().toISOString() };
      if (user) o.user = String(user).trim();
      return putJSON('reports/' + file, o);
    });
  }
  window.PinCheck = { programPin: programPin, checkAccount: checkAccount, setAccount: setAccount };
})();
