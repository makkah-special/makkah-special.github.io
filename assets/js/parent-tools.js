/* ============================================================
   منصة مَعَاك — أدوات بوابة ولي الأمر
   1) «يومي في المدرسة»: رموز يومية يختارها المعلم
   2) «🔊 استمع»: قراءة القسم المفتوح بصوت عربي
   3) «أضف للتقويم»: مواعيد اللقاءات في تقويم الجوال أو Google
   يُحمَّل في students.html و dumaj-students.html
   ============================================================ */
(function () {
  'use strict';

  // ---------- أدوات عامة ----------
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var todayKey = function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var parseKey = function (k) { var p = String(k).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  var dayName = function (d) { return d.toLocaleDateString('ar-SA', { weekday: 'long' }); };
  var hijri = function (d) {
    try { return d.toLocaleDateString('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long' }); }
    catch (e) { return ''; }
  };
  var greg = function (d) { return d.toLocaleDateString('ar-SA-u-ca-gregory', { day: 'numeric', month: 'long', year: 'numeric' }); };
  var student = function () { try { return currentStudent; } catch (e) { return null; } };
  var toast = function (m) { try { showToast(m); } catch (e) { } };

  // ---------- تنسيق ----------
  var css = document.createElement('style');
  css.textContent = [
    '.pt-daily-today{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:14px}',
    '.pt-sym{background:#F7F3FD;border:1px solid #E4DAF3;border-radius:18px;padding:14px 8px;text-align:center}',
    '.pt-sym .e{font-size:2.6rem;line-height:1.1}',
    '.pt-sym b{display:block;font-size:.95rem;color:#2E2148;margin-top:6px}',
    '.pt-sym small{display:block;font-size:.75rem;color:#6E5F82}',
    '.pt-daily-date{font-weight:800;color:#3F2E63;margin-bottom:10px}',
    '.pt-daily-note{background:#FBF8EF;border-radius:14px;padding:10px 14px;color:#6b4e12;font-size:.9rem;margin-bottom:14px}',
    '.pt-hist{display:grid;gap:8px}',
    '.pt-hist-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border:1px solid #ECE5F7;border-radius:14px;background:#fff}',
    '.pt-hist-row span{color:#6E5F82;font-size:.85rem}',
    '.pt-hist-row .e{font-size:1.4rem;letter-spacing:4px}',
    '.pt-listen{display:inline-flex;align-items:center;gap:8px;margin:0 0 12px;padding:9px 16px;border-radius:999px;border:1.5px solid #CDBFE6;background:#fff;color:#3F2E63;font-weight:800;font-size:.9rem;cursor:pointer;font-family:inherit}',
    '.pt-listen.on{background:#3F2E63;color:#fff;border-color:#3F2E63}',
    '.pt-meet{border:1px solid #E4DAF3;border-radius:18px;padding:16px;background:#fff;margin-bottom:12px}',
    '.pt-meet h4{margin:0 0 6px;font-size:1.05rem;color:#2E2148}',
    '.pt-meet .when{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}',
    '.pt-meet .chip{background:#F1ECFA;color:#3F2E63;border-radius:999px;padding:5px 12px;font-size:.82rem;font-weight:700}',
    '.pt-meet p{margin:6px 0 0;color:#6E5F82;font-size:.9rem;line-height:1.7}',
    '.pt-cal{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}',
    '.pt-cal a,.pt-cal button{display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border-radius:12px;font-weight:800;font-size:.85rem;text-decoration:none;cursor:pointer;font-family:inherit}',
    '.pt-cal .p{background:linear-gradient(135deg,#6B4C9A,#8B6ABF);color:#fff;border:0}',
    '.pt-cal .s{background:#fff;color:#3F2E63;border:1.5px solid #CDBFE6}',
    '.pt-past{opacity:.6}'
  ].join('\n');
  document.head.appendChild(css);

  // ============================================================
  // 1) يومي في المدرسة
  // ============================================================
  var SYM = {
    mood: { label: 'المزاج', opts: { happy: ['😊', 'سعيد'], ok: ['😐', 'عادي'], upset: ['😟', 'متضايق'] } },
    part: { label: 'المشاركة', opts: { great: ['🙋', 'ممتازة'], good: ['👍', 'جيدة'], low: ['🤏', 'قليلة'] } },
    food: { label: 'الأكل', opts: { full: ['🍎', 'أكل وجبته'], some: ['🥪', 'أكل شوي'], none: ['🚫', 'ما أكل'] } }
  };
  window.MK_DAILY_SYMBOLS = SYM;

  function renderDailyTab() {
    var box = document.getElementById('daily-content');
    var s = student();
    if (!box || !s) return;
    var daily = (s.daily && typeof s.daily === 'object') ? s.daily : {};
    var keys = Object.keys(daily).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k); }).sort().reverse();
    if (!keys.length) {
      box.innerHTML = '<div class="empty-state"><div class="es-icon">😊</div><div class="es-title">ما فيه تسجيل يومي للحين</div>' +
        '<div class="es-sub">لما يسجّل المعلم يوم ابنك (المزاج، المشاركة، الأكل) يظهر هنا.</div></div>';
      return;
    }
    var latest = keys[0], e = daily[latest], d = parseKey(latest);
    var isToday = latest === todayKey();
    var cell = function (k) {
      var o = SYM[k].opts[e[k]];
      return '<div class="pt-sym"><div class="e">' + (o ? o[0] : '—') + '</div><b>' + (o ? esc(o[1]) : 'لم يُسجَّل') + '</b><small>' + SYM[k].label + '</small></div>';
    };
    var html = '<div class="pt-daily-date">' + (isToday ? 'اليوم — ' : 'آخر تسجيل — ') + esc(dayName(d)) + ' ' + esc(hijri(d)) + '</div>' +
      '<div class="pt-daily-today">' + cell('mood') + cell('part') + cell('food') + '</div>' +
      (e.note ? '<div class="pt-daily-note">💬 ملاحظة المعلم: ' + esc(e.note) + '</div>' : '');
    var hist = keys.slice(1, 8);
    if (hist.length) {
      html += '<div class="pt-daily-date" style="margin-top:6px">الأيام السابقة</div><div class="pt-hist">' + hist.map(function (k) {
        var x = daily[k], dd = parseKey(k);
        var em = ['mood', 'part', 'food'].map(function (f) { var o = SYM[f].opts[x[f]]; return o ? o[0] : '·'; }).join('');
        return '<div class="pt-hist-row"><span>' + esc(dayName(dd)) + ' ' + esc(hijri(dd)) + '</span><span class="e">' + em + '</span></div>';
      }).join('') + '</div>';
    }
    box.innerHTML = html;
  }
  window.renderDailyTab = renderDailyTab;

  // ============================================================
  // 3) المواعيد + أضف للتقويم
  // ============================================================
  var RIYADH_OFFSET = 3; // السعودية UTC+3 طوال السنة
  function meetingStart(m) {
    if (!m || !/^\d{4}-\d{2}-\d{2}$/.test(m.date || '')) return null;
    var t = /^\d{1,2}:\d{2}$/.test(m.time || '') ? m.time : '09:00';
    var p = m.date.split('-').map(Number), q = t.split(':').map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2], q[0] - RIYADH_OFFSET, q[1]));
  }
  var utcStamp = function (d) {
    return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + '00Z';
  };
  var icsEsc = function (s) { return String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1'); };
  function icsFor(m) {
    var st = meetingStart(m); if (!st) return null;
    var en = new Date(st.getTime() + (Number(m.duration) || 45) * 60000);
    var s = student() || {};
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Maak Platform//AR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + (m.id || ('mk-' + st.getTime())) + '@makkah-special',
      'DTSTAMP:' + utcStamp(new Date()),
      'DTSTART:' + utcStamp(st), 'DTEND:' + utcStamp(en),
      'SUMMARY:' + icsEsc((m.title || 'لقاء ولي الأمر') + (s.name ? ' — ' + s.name : '')),
      'LOCATION:' + icsEsc(m.place || 'مدرسة مكة المكرمة المتوسطة'),
      'DESCRIPTION:' + icsEsc((m.desc || '') + '\nمنصة مَعَاك — قسم ذوي الإعاقة'),
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(m.title || 'لقاء'), 'END:VALARM',
      'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(m.title || 'لقاء'), 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ];
    return lines.join('\r\n');
  }
  function googleUrl(m) {
    var st = meetingStart(m); if (!st) return '';
    var en = new Date(st.getTime() + (Number(m.duration) || 45) * 60000);
    var s = student() || {};
    var q = new URLSearchParams({
      action: 'TEMPLATE',
      text: (m.title || 'لقاء ولي الأمر') + (s.name ? ' — ' + s.name : ''),
      dates: utcStamp(st) + '/' + utcStamp(en),
      details: (m.desc || '') + '\nمنصة مَعَاك — قسم ذوي الإعاقة',
      location: m.place || 'مدرسة مكة المكرمة المتوسطة',
      ctz: 'Asia/Riyadh'
    });
    return 'https://calendar.google.com/calendar/render?' + q.toString();
  }
  window.mkDownloadIcs = function (i) {
    var s = student(); var list = (s && Array.isArray(s.meetings)) ? s.meetings : [];
    var m = window.__mkMeetings ? window.__mkMeetings[i] : list[i];
    var ics = icsFor(m); if (!ics) return;
    var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'maak-meeting.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    toast('📅 افتح الملف وأضفه لتقويم جوالك');
  };

  function renderMeetingsTab() {
    var box = document.getElementById('meetings-content');
    var s = student();
    if (!box || !s) return;
    var list = Array.isArray(s.meetings) ? s.meetings.slice() : [];
    if (!list.length) {
      box.innerHTML = '<div class="empty-state"><div class="es-icon">📅</div><div class="es-title">لا توجد مواعيد مجدولة حالياً</div>' +
        '<div class="es-sub">لما يحدد المعلم لقاءً معك يظهر هنا، وتقدر تضيفه لتقويم جوالك بضغطة.</div></div>';
      return;
    }
    var now = Date.now();
    list.sort(function (a, b) {
      var x = meetingStart(a), y = meetingStart(b);
      return (x ? x.getTime() : 0) - (y ? y.getTime() : 0);
    });
    // القادمة أولاً ثم الماضية
    var up = list.filter(function (m) { var st = meetingStart(m); return !st || st.getTime() >= now - 3600000; });
    var past = list.filter(function (m) { var st = meetingStart(m); return st && st.getTime() < now - 3600000; }).reverse();
    var ordered = up.concat(past);
    window.__mkMeetings = ordered;
    box.innerHTML = ordered.map(function (m, i) {
      var st = meetingStart(m);
      var isPast = st && st.getTime() < now - 3600000;
      var whenChips = '';
      if (st) {
        var d = parseKey(m.date);
        whenChips = '<span class="chip">🗓️ ' + esc(dayName(d)) + ' ' + esc(hijri(d)) + '</span>' +
          '<span class="chip" style="opacity:.65;font-size:.85em">' + esc(greg(d)) + 'م</span>' +
          (m.time ? '<span class="chip">🕘 ' + esc(new Date(2000, 0, 1, +m.time.split(':')[0], +m.time.split(':')[1]).toLocaleTimeString('ar-SA', { hour: 'numeric', minute: '2-digit' })) + '</span>' : '');
      } else if (m.date || m.when) {
        whenChips = '<span class="chip">📅 ' + esc(m.date || m.when) + '</span>';
      }
      var cal = (st && !isPast) ? '<div class="pt-cal"><button type="button" class="p" onclick="mkDownloadIcs(' + i + ')">📲 أضف لتقويم الجوال</button>' +
        '<a class="s" href="' + esc(googleUrl(m)) + '" target="_blank" rel="noopener">Google Calendar</a></div>' : '';
      return '<div class="pt-meet' + (isPast ? ' pt-past' : '') + '"><h4>' + esc(m.title || 'لقاء ولي الأمر') + (isPast ? ' <small style="color:#6E5F82">(انتهى)</small>' : '') + '</h4>' +
        '<div class="when">' + whenChips + (m.place ? '<span class="chip">📍 ' + esc(m.place) + '</span>' : '') + '</div>' +
        (m.desc ? '<p>' + esc(m.desc) + '</p>' : '') + cal + '</div>';
    }).join('');
  }
  window.renderMeetingsTab = renderMeetingsTab;

  // ============================================================
  // 2) 🔊 استمع
  // ============================================================
  var synth = window.speechSynthesis;
  var speaking = false;
  function arabicVoice() {
    if (!synth) return null;
    var v = synth.getVoices() || [];
    return v.find(function (x) { return /^ar[-_]SA/i.test(x.lang); }) || v.find(function (x) { return /^ar/i.test(x.lang); }) || null;
  }
  if (synth && synth.onvoiceschanged !== undefined) synth.onvoiceschanged = function () { };
  function cleanText(el) {
    var clone = el.cloneNode(true);
    clone.querySelectorAll('button, .pt-listen, script, style, input, select, textarea, canvas, .es-icon').forEach(function (n) { n.remove(); });
    clone.querySelectorAll('div, p, li, h1, h2, h3, h4, tr, .content-card, .pt-sym, .chip').forEach(function (n) { n.appendChild(document.createTextNode('. ')); });
    var t = clone.textContent || '';
    try { t = t.replace(new RegExp('\\p{Extended_Pictographic}|\\uFE0F|\\u200D', 'gu'), ' '); } catch (e) { t = t.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF]|\uFE0F|\u200D/g, ' '); }
    return t.replace(/[•·|—]+/g, '، ').replace(/(\s*\.\s*){2,}/g, '. ').replace(/\s+/g, ' ').trim();
  }
  function chunks(text) {
    var parts = text.replace(/([.،؟!:])\s+/g, '$1\u0001').split('\u0001'), out = [], cur = '';
    parts.forEach(function (p) {
      if ((cur + ' ' + p).length > 180) { if (cur) out.push(cur); cur = p; } else { cur = cur ? cur + ' ' + p : p; }
    });
    if (cur) out.push(cur);
    return out;
  }
  function stop() {
    if (window.ArTTS) ArTTS.stop(); else if (synth) synth.cancel();
    speaking = false;
    document.querySelectorAll('.pt-listen').forEach(function (b) { b.classList.remove('on'); b.textContent = '🔊 استمع لهذا القسم'; });
  }
  function speakPane(btn) {
    if (speaking) { stop(); return; }
    var pane = btn.closest('.tab-pane'); if (!pane) return;
    var text = cleanText(pane);
    if (!text || text.length < 3) { toast('ما فيه نص للقراءة في هذا القسم'); return; }
    var onEnd = function () { speaking = false; document.querySelectorAll('.pt-listen').forEach(function (b) { b.classList.remove('on'); b.textContent = '🔊 استمع لهذا القسم'; }); };
    if (window.ArTTS) {
      var ok = ArTTS.speak(text, { onEnd: onEnd, onUnsupported: function () { toast('⚠️ متصفحك لا يدعم القراءة الصوتية'); }, onNoVoice: function () { toast('ℹ️ ' + ArTTS.hint()); } });
      if (!ok) return;
    } else {
      if (!synth || typeof SpeechSynthesisUtterance === 'undefined') { toast('⚠️ متصفحك لا يدعم القراءة الصوتية'); return; }
      synth.cancel(); var voice = arabicVoice();
      chunks(text).forEach(function (c, i, list) { var u = new SpeechSynthesisUtterance(c); u.lang = 'ar-SA'; if (voice) u.voice = voice; u.rate = 0.9; if (i === list.length - 1) u.onend = onEnd; synth.speak(u); });
    }
    speaking = true; btn.classList.add('on'); btn.textContent = '⏹ إيقاف القراءة';
  }
  function addListenButtons() {
    document.querySelectorAll('#student-portal .tab-pane').forEach(function (pane) {
      if (pane.id === 'tab-iqrar' || pane.querySelector('.pt-listen')) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pt-listen'; b.textContent = '🔊 استمع لهذا القسم';
      b.setAttribute('aria-label', 'قراءة هذا القسم بصوت عالٍ');
      b.addEventListener('click', function () { speakPane(b); });
      pane.insertBefore(b, pane.firstChild);
    });
  }

  // ---------- ربط التبويب بالدالة الأصلية ----------
  function hook() {
    addListenButtons();
    var orig = window.openTab;
    if (typeof orig === 'function' && !orig.__mk) {
      window.openTab = function (id, btn) {
        stop();
        orig.apply(this, arguments);
        if (id === 'daily') renderDailyTab();
        if (id === 'meetings') renderMeetingsTab();
      };
      window.openTab.__mk = true;
    }
    window.addEventListener('pagehide', stop);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();
