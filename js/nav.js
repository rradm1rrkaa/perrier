/* Липкая навигация: фон при прокрутке, подсветка текущего раздела, мобильное меню */
(function () {
  'use strict';
  var nav = document.getElementById('pg-nav');
  if (!nav) return;
  var burger = document.getElementById('pg-burger');
  var links = Array.prototype.slice.call(nav.querySelectorAll('.links a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });

  function onScroll() {
    nav.classList.toggle('solid', window.scrollY > 40);
    var y = window.scrollY + window.innerHeight * 0.35, cur = -1;
    for (var i = 0; i < sections.length; i++) if (sections[i] && sections[i].offsetTop <= y) cur = i;
    links.forEach(function (a, i) { a.classList.toggle('cur', i === cur); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  function setOpen(v) {
    nav.classList.toggle('open', v);
    burger.setAttribute('aria-expanded', v ? 'true' : 'false');
    burger.setAttribute('aria-label', v ? 'Закрыть меню' : 'Открыть меню');
  }
  burger.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
  links.forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
})();
