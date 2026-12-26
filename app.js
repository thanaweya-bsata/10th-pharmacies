/* بحث وفلتر دليل صيدليات العاشر من رمضان */
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cards .card'));
  if (!cards.length) return;
  var q = document.getElementById('q');
  var f24 = document.getElementById('f24');
  var empty = document.getElementById('empty');
  var count = document.getElementById('count');
  var only24 = false;
  var AR = { '0': '٠', '1': '١', '2': '٢', '3': '٣', '4': '٤', '5': '٥', '6': '٦', '7': '٧', '8': '٨', '9': '٩' };

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[d]; }); }

  function norm(s) {
    return (s || '')
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  // نص كل كارت + رابط الصفحة للبحث
  cards.forEach(function (c) {
    c.dataset.hay = norm(c.textContent);
    c.dataset.is24 = /مفتوح ٢٤ ساعة|٢٤ ساعة/.test(c.textContent) ? '1' : '0';
  });

  function apply() {
    var term = norm(q && q.value);
    var shown = 0;
    cards.forEach(function (c) {
      var ok = (!term || c.dataset.hay.indexOf(term) !== -1) && (!only24 || c.dataset.is24 === '1');
      c.style.display = ok ? '' : 'none';
      if (ok) shown++;
    });
    if (count) count.textContent = '(' + ar(shown) + ')';
    if (empty) empty.hidden = shown !== 0;
  }

  if (q) q.addEventListener('input', apply);
  if (f24) f24.addEventListener('click', function () {
    only24 = !only24;
    f24.setAttribute('aria-pressed', only24 ? 'true' : 'false');
    apply();
  });

  // تمييز اليوم الحالي في جدول المواعيد
  var todayRow = document.querySelector('.hours tr.is-today');
  if (todayRow) todayRow.setAttribute('aria-current', 'date');
})();

/* ===== PWA: مانيفست + service worker + زرار تثبيت (مش بيغيّر تخطيط الصفحة) ===== */
(function () {
  var script = document.currentScript;
  var base = script && script.src ? new URL('.', script.src).href : new URL('./', location.href).href;
  var head = document.head;

  function meta(name, content) {
    var m = document.createElement('meta');
    m.name = name; m.content = content; head.appendChild(m);
  }
  if (!head.querySelector('link[rel="manifest"]')) {
    var link = document.createElement('link');
    link.rel = 'manifest'; link.href = base + 'manifest.json'; head.appendChild(link);
  }
  if (!head.querySelector('meta[name="theme-color"]')) meta('theme-color', '#0a0c10');
  if (!head.querySelector('meta[name="apple-mobile-web-app-capable"]')) {
    meta('apple-mobile-web-app-capable', 'yes');
    meta('apple-mobile-web-app-title', 'دليل العاشر');
    var ai = document.createElement('link');
    ai.rel = 'apple-touch-icon'; ai.href = base + 'icon-192.png'; head.appendChild(ai);
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(function () {});
    });
  }

  var standalone = window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  if (standalone) return;

  var ua = navigator.userAgent;
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var deferred = null;
  var btn = null;
  var KEY = 'pwa-install-hidden-until';
  try { if (Number(localStorage.getItem(KEY) || 0) > Date.now()) return; } catch (e) {}

  function build() {
    if (btn) return btn;
    btn = document.createElement('button');
    btn.className = 'pwa-install';
    btn.type = 'button';
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 4v10m0 0 4-4m-4 4-4-4M5 19h14" stroke-linecap="round" stroke-linejoin="round"/></svg><span>ثبّت التطبيق</span>';
    btn.addEventListener('click', onClick);
    document.body.appendChild(btn);
    return btn;
  }

  function show() { build().hidden = false; }

  function onClick() {
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; if (btn) btn.hidden = true; });
      return;
    }
    var sheet = document.createElement('div');
    sheet.className = 'pwa-sheet';
    sheet.innerHTML = '<div class="pwa-sheet-in"><h2>تثبيت التطبيق على الشاشة الرئيسية</h2>' +
      '<ol><li>اضغط زرار المشاركة (المربع اللي فيه سهم لفوق) في سفاري.</li>' +
      '<li>انزل واختار «إضافة إلى الشاشة الرئيسية».</li>' +
      '<li>اضغط «إضافة». هتلاقي أيقونة «دليل العاشر» على الشاشة.</li></ol>' +
      '<button type="button">تمام</button></div>';
    sheet.addEventListener('click', function (ev) {
      if (ev.target === sheet || ev.target.tagName === 'BUTTON') {
        try { localStorage.setItem(KEY, String(Date.now() + 14 * 864e5)); } catch (e) {}
        sheet.remove();
      }
    });
    document.body.appendChild(sheet);
  }

  window.addEventListener('beforeinstallprompt', function (ev) {
    ev.preventDefault();
    deferred = ev;
    show();
  });

  window.addEventListener('appinstalled', function () {
    if (btn) btn.hidden = true;
    try { localStorage.setItem(KEY, String(Date.now() + 365 * 864e5)); } catch (e) {}
  });

  if (isIOS) setTimeout(show, 2500);
})();


/* GoatCounter analytics - cookie-free, no personal data */
(function(){
  try{
    var g=document.createElement('script');
    g.async=true;
    g.setAttribute('data-goatcounter','https://thanaweyabsata.goatcounter.com/count');
    g.src='https://gc.zgo.at/count.js';
    document.head.appendChild(g);
  }catch(e){}
})();
