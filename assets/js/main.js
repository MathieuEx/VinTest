// La Cave de l'Œnologue — interactions
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('menu');

  // En-tête compact au défilement
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 40); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menu mobile
  function setMenu(open) {
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  }
  toggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('nav-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Apparition des éléments
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  // Lien actif dans la navigation
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]:not(.btn)'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  // Statut « ouvert / fermé » (heure de Paris)
  // jour (0 = dimanche) -> [ouverture, fermeture] en minutes
  var HOURS = { 0: [600, 780], 2: [630, 1170], 4: [630, 1170], 5: [630, 1170], 6: [630, 1170] };
  var DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function fmt(m) { var h = Math.floor(m / 60), mm = m % 60; return h + 'h' + (mm ? String(mm).padStart(2, '0') : ''); }

  function parisNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var map = {}; parts.forEach(function (p) { map[p.type] = p.value; });
      var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(map.weekday);
      return { day: day, min: (parseInt(map.hour, 10) % 24) * 60 + parseInt(map.minute, 10) };
    } catch (e) {
      var d = new Date(); return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
    }
  }

  function updateStatus() {
    var now = parisNow();
    var today = HOURS[now.day];
    var open = !!today && now.min >= today[0] && now.min < today[1];
    var text;
    if (open) {
      text = 'Ouvert maintenant · jusqu’à ' + fmt(today[1]);
    } else if (today && now.min < today[0]) {
      text = 'Fermé · ouvre aujourd’hui à ' + fmt(today[0]);
    } else {
      for (var i = 1; i <= 7; i++) {
        var d = (now.day + i) % 7;
        if (HOURS[d]) { text = 'Fermé · réouverture ' + (i === 1 ? 'demain' : DAYS[d]) + ' à ' + fmt(HOURS[d][0]); break; }
      }
    }
    document.querySelectorAll('[data-open-status]').forEach(function (el) {
      el.classList.toggle('is-open', open);
      el.querySelector('.status-text').textContent = text;
    });
    document.querySelectorAll('.hours tr[data-day]').forEach(function (tr) {
      tr.classList.toggle('today', Number(tr.dataset.day) === now.day);
    });
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  // Année du copyright
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
