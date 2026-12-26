/* قارئ عربي موحّد لأداة «استمع» وأسئلة أوراق العمل
   - يختار أفضل صوت عربي متوفر في الجهاز (ماجد على آيفون، صوت Google العربي على أندرويد، أصوات Microsoft العربية على ويندوز)
   - ينظّف النص من الرموز التي تُربك القراءة، ويقسمه جملاً قصيرة، ويقرأ بسرعة أبطأ قليلاً وبوضوح */
(function () {
  var synth = window.speechSynthesis, voices = [], warned = false;
  var PREF = [/maged|majed|ماجد/i, /google.*(arab|عرب)/i, /(hamed|naayf|zariyah|hoda|salma|shakir|fatima|amina|laila|tarik|mariam)/i, /(online|natural|neural|premium|enhanced)/i];
  function load() { try { voices = (synth && synth.getVoices()) || []; } catch (e) { voices = []; } }
  if (synth) { load(); try { synth.addEventListener ? synth.addEventListener('voiceschanged', load) : (synth.onvoiceschanged = load); } catch (e) {} }
  function score(v) {
    var s = 0, n = (v.name || '') + ' ' + (v.voiceURI || '');
    if (/^ar[-_]SA/i.test(v.lang)) s += 30; else if (/^ar/i.test(v.lang)) s += 20; else return -1;
    PREF.forEach(function (re, i) { if (re.test(n)) s += 20 - i * 3; });
    if (/compact|eloquence/i.test(n)) s -= 15; // الأصوات المضغوطة أضعف
    if (v.localService) s += 2;
    return s;
  }
  function voice() {
    if (!voices.length) load();
    var best = null, bs = -1;
    voices.forEach(function (v) { var s = score(v); if (s > bs) { bs = s; best = v; } });
    return bs >= 0 ? best : null;
  }
  var AD = '٠١٢٣٤٥٦٧٨٩', FD = '۰۱۲۳۴۵۶۷۸۹';
  function clean(t) {
    t = String(t == null ? '' : t);
    t = t.replace(/<br\s*\/?>/gi, '، ').replace(/<\/(div|p|li|h\d|tr)>/gi, '. ').replace(/<[^>]+>/g, ' ');
    t = t.replace(/&nbsp;/g, ' ').replace(/&amp;/g, ' و ').replace(/&[a-z]+;/g, ' ');
    try { t = t.replace(new RegExp('\\p{Extended_Pictographic}|\\uFE0F|\\u200D', 'gu'), ' '); } catch (e) { t = t.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF]|\uFE0F|\u200D/g, ' '); }
    t = t.replace(/[\u2066-\u2069\u200E\u200F\u202A-\u202E]/g, '');
    t = t.replace(/ـ{2,}|_{2,}|\.{3,}|…+|◯/g, ' فراغ ');       // خانة فارغة
    t = t.replace(/(\S)ـ+|ـ+(\S)/g, '$1$2').replace(/ـ/g, '');  // التطويل (هـ ، ـهـ)
    t = t.replace(/[٠-٩]/g, function (d) { return AD.indexOf(d); }).replace(/[۰-۹]/g, function (d) { return FD.indexOf(d); });
    t = t.replace(/(\d)\s*\/\s*(\d)/g, '$1 من $2').replace(/(\d)\s*[%٪]/g, '$1 بالمئة').replace(/(\d)\s*×\s*(\d)/g, '$1 في $2').replace(/(\d)\s*÷\s*(\d)/g, '$1 على $2')
      .replace(/(\d)\s*\+\s*(\d)/g, '$1 زائد $2').replace(/(\d)\s*-\s*(\d+)(?=\s*=)/g, '$1 ناقص $2').replace(/(\d)\s*[–-]\s*(\d)/g, '$1 إلى $2').replace(/=\s*؟?/g, ' يساوي ').replace(/(\d)\s*>\s*(\d)/g, '$1 أكبر من $2').replace(/(\d)\s*<\s*(\d)/g, '$1 أصغر من $2');
    // الحرف المفرد بلا حركة يُقرأ باسمه (ب ← باء)
    var LN = { 'ا': 'ألف', 'أ': 'ألف', 'إ': 'ألف', 'آ': 'ألف ممدودة', 'ب': 'باء', 'ت': 'تاء', 'ث': 'ثاء', 'ج': 'جيم', 'ح': 'حاء', 'خ': 'خاء', 'د': 'دال', 'ذ': 'ذال', 'ر': 'راء', 'ز': 'زاي', 'س': 'سين', 'ش': 'شين', 'ص': 'صاد', 'ض': 'ضاد', 'ط': 'طاء', 'ظ': 'ظاء', 'ع': 'عين', 'غ': 'غين', 'ف': 'فاء', 'ق': 'قاف', 'ك': 'كاف', 'ل': 'لام', 'م': 'ميم', 'ن': 'نون', 'ه': 'هاء', 'و': 'واو', 'ي': 'ياء', 'ء': 'همزة', 'ة': 'تاء مربوطة', 'ى': 'ألف مقصورة' };
    t = t.replace(/(^|[^\u0621-\u0652])([\u0621-\u064A])(?=$|[^\u0621-\u0652])/g, function (m, a, c) { return c === 'و' ? m : a + (LN[c] || c); });
    t = t.replace(/[()\[\]{}«»"“”*•·|\/\\#~^<>←→⬅➡✓✔✗✕☐☑]+/g, ' ').replace(/[—–]+/g, '، ');
    t = t.replace(/\s*([.،؛؟!:])\s*/g, '$1 ').replace(/([.،])(\s*[.،])+/g, '$1').replace(/\s+/g, ' ').trim();
    return t;
  }
  function chunks(text) {
    var parts = text.replace(/([.؟!؛:])\s+/g, '$1\u0001').split('\u0001'), out = [];
    parts.forEach(function (p) {
      p = p.trim(); if (!p) return;
      while (p.length > 160) { var cut = p.lastIndexOf('، ', 160); if (cut < 40) cut = p.lastIndexOf(' ', 160); if (cut < 20) cut = 160; out.push(p.slice(0, cut + 1).trim()); p = p.slice(cut + 1).trim(); }
      if (p) out.push(p);
    });
    return out;
  }
  var keep = null;
  function stop() { try { if (synth) synth.cancel(); } catch (e) {} if (keep) { clearInterval(keep); keep = null; } }
  function speak(text, o) {
    o = o || {};
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') { if (o.onUnsupported) o.onUnsupported(); return false; }
    var t = o.raw ? String(text) : clean(text); if (!t) return false;
    var v = voice();
    if (!v && !warned && o.onNoVoice) { warned = true; o.onNoVoice(); }
    stop();
    var list = chunks(t);
    list.forEach(function (c, i) {
      var u = new SpeechSynthesisUtterance(c);
      u.lang = (v && v.lang) || 'ar-SA'; if (v) u.voice = v;
      u.rate = o.rate || 0.85; u.pitch = 1; u.volume = 1;
      if (i === list.length - 1) { u.onend = function () { stop(); if (o.onEnd) o.onEnd(); }; u.onerror = u.onend; }
      synth.speak(u);
    });
    // كروم يتوقف أحياناً في القراءة الطويلة؛ هذا يبقيه مستمراً
    keep = setInterval(function () { try { if (!synth.speaking) { clearInterval(keep); keep = null; return; } synth.pause(); synth.resume(); } catch (e) {} }, 10000);
    return true;
  }
  function noVoiceHint() {
    var ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod|Macintosh/i.test(ua)) return 'لصوت عربي أوضح: الإعدادات ← تسهيلات الاستخدام ← المحتوى المنطوق ← الأصوات ← العربية، ثم نزّل صوت «ماجد».';
    if (/Android/i.test(ua)) return 'لصوت عربي أوضح: الإعدادات ← تحويل النص إلى كلام ← محرك Google ← تثبيت بيانات الصوت ← العربية.';
    return 'لصوت عربي أوضح: ثبّت اللغة العربية (مع الصوت) من إعدادات اللغة في جهازك.';
  }
  window.ArTTS = { speak: speak, stop: stop, clean: clean, voice: voice, hint: noVoiceHint };
})();
