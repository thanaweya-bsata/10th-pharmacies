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
