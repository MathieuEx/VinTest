// La Cave de l'Œnologue — interactions
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  var panel = document.getElementById('mobile-menu');
  var label = toggle.querySelector('.menu-toggle-label');

  // ---------- En-tête compact au défilement ----------
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 40); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ---------- Menu mobile ----------
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    panel.setAttribute('aria-hidden', String(!open));
    label.textContent = open ? 'Fermer' : 'Menu';
    if ('inert' in panel) panel.inert = !open;
    if (open) { var first = panel.querySelector('a'); if (first) first.focus({ preventScroll: true }); }
  }
  setMenu(false);
  toggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });

  // ---------- Navigation entre rubriques : fondu, sans défilement ----------
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var veil = document.createElement('div');
  veil.className = 'page-veil';
  veil.setAttribute('aria-hidden', 'true');
  document.body.appendChild(veil);
  var navigating = false;

  function closeMenuInstantly() {
    if (!document.body.classList.contains('menu-open')) return;
    panel.classList.add('instant');
    setMenu(false);
    panel.offsetHeight; // applique la fermeture sans animation
    panel.classList.remove('instant');
  }

  function jumpTo(target, hash) {
    closeMenuInstantly();
    target.scrollIntoView({ behavior: 'instant', block: 'start' });
    if (history.replaceState) history.replaceState(null, '', hash);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var hash = a.getAttribute('href');
    var target = hash.length > 1 && document.getElementById(hash.slice(1));
    if (!target) return;
    e.preventDefault();
    if (navigating) return;

    if (reduceMotion.matches) { jumpTo(target, hash); return; }

    navigating = true;
    veil.classList.remove('out');
    veil.classList.add('on');
    setTimeout(function () {
      jumpTo(target, hash);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          veil.classList.add('out');
          veil.classList.remove('on');
          setTimeout(function () { navigating = false; }, 450);
        });
      });
    }, 300);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); toggle.focus(); }
  });
  window.matchMedia('(min-width: 1081px)').addEventListener('change', function (mq) { if (mq.matches) setMenu(false); });

  // ---------- Apparition des éléments ----------
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  function observeReveal(root) {
    (root || document).querySelectorAll('.reveal:not(.visible)').forEach(function (el) {
      if (io) io.observe(el); else el.classList.add('visible');
    });
  }

  // ---------- Lien actif dans la navigation ----------
  var links = Array.prototype.slice.call(document.querySelectorAll('.main-nav a[href^="#"]:not(.btn), .mobile-menu-nav a'));
  var ids = links.map(function (a) { return a.getAttribute('href'); })
    .filter(function (v, i, arr) { return arr.indexOf(v) === i; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach(function (id) { var s = document.querySelector(id); if (s) spy.observe(s); });
  }

  // ---------- Statut « ouvert / fermé » (heure de Paris) ----------
  // jour (0 = dimanche) -> [ouverture, fermeture] en minutes
  var HOURS = { 0: [600, 780], 2: [630, 1170], 4: [630, 1170], 5: [630, 1170], 6: [630, 1170] };
  var DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function fmt(m) { var h = Math.floor(m / 60), mm = m % 60; return h + 'h' + (mm ? String(mm).padStart(2, '0') : ''); }

  function parisNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
      var map = {}; parts.forEach(function (p) { map[p.type] = p.value; });
      var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(map.weekday);
      return { day: day, min: (parseInt(map.hour, 10) % 24) * 60 + parseInt(map.minute, 10), iso: map.year + '-' + map.month + '-' + map.day };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes(), iso: d.toISOString().slice(0, 10) };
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

  // ---------- Agenda ----------
  var MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var WEEKDAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function renderAgenda() {
    var box = document.querySelector('[data-agenda]');
    if (!box) return;
    var todayIso = parisNow().iso;
    var items = (window.CAVE_AGENDA || [])
      .filter(function (e) { return e && e.titre && /^\d{4}-\d{2}-\d{2}$/.test(e.date || '') && e.date >= todayIso; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });

    box.textContent = '';
    if (!items.length) {
      var empty = el('div', 'agenda-empty');
      empty.appendChild(el('span', 'agenda-empty-icon', '✦'));
      empty.appendChild(el('h3', null, 'Prochaines dates très bientôt'));
      empty.appendChild(el('p', null, 'Soirées thématiques, dégustations et concours à l’aveugle : le programme est en préparation. Inscrivez-vous à la newsletter pour être prévenu·e en premier et réserver votre place avant tout le monde.'));
      box.appendChild(empty);
      return;
    }

    var list = el('ul', 'agenda-items');
    items.forEach(function (e) {
      var p = e.date.split('-').map(Number);
      var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
      var li = el('li', 'agenda-item');

      var date = el('div', 'agenda-date');
      date.setAttribute('aria-hidden', 'true');
      date.appendChild(el('span', 'ad-day', String(p[2])));
      date.appendChild(el('span', 'ad-month', MONTHS[p[1] - 1]));
      li.appendChild(date);

      var body = el('div', 'agenda-body');
      var meta = el('p', 'agenda-meta');
      var when = WEEKDAYS[d.getUTCDay()] + ' ' + p[2] + ' ' + MONTHS[p[1] - 1].replace('.', '') + ' ' + p[0] + (e.heure ? ' · ' + e.heure : '');
      if (e.type) meta.appendChild(el('span', 'agenda-type', e.type));
      meta.appendChild(el('time', null, when)).setAttribute('datetime', e.date);
      body.appendChild(meta);
      body.appendChild(el('h3', null, e.titre));
      if (e.texte) body.appendChild(el('p', 'agenda-text', e.texte));

      var foot = el('p', 'agenda-foot');
      if (e.prix) foot.appendChild(el('span', null, e.prix));
      if (e.places) foot.appendChild(el('span', /complet/i.test(e.places) ? 'is-full' : null, e.places));
      var a;
      if (e.lien) {
        a = el('a', 'agenda-link', 'En savoir plus →');
        a.href = e.lien; a.target = '_blank'; a.rel = 'noopener';
      } else if (!/complet/i.test(e.places || '')) {
        a = el('a', 'agenda-link', 'Réserver →');
        a.href = 'mailto:contact@lacavedeloenologue.fr?subject=' + encodeURIComponent('Réservation : ' + e.titre + ' (' + when + ')');
      }
      if (a) foot.appendChild(a);
      if (foot.childNodes.length) body.appendChild(foot);

      li.appendChild(body);
      list.appendChild(li);
    });
    box.appendChild(list);
  }
  renderAgenda();

  // ---------- Newsletter ----------
  var form = document.querySelector('[data-newsletter]');
  if (form) {
    var msg = form.querySelector('.nl-message');
    var btn = form.querySelector('button[type="submit"]');
    var cfg = (window.CAVE_CONFIG && window.CAVE_CONFIG.newsletter) || {};

    function say(text, kind) { msg.textContent = text; msg.className = 'nl-message' + (kind ? ' is-' + kind : ''); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.elements.EMAIL;
      var consent = form.elements.OPT_IN;
      form.querySelectorAll('.invalid').forEach(function (n) { n.classList.remove('invalid'); });

      if (form.elements.email_address_check.value) return; // robot
      if (!email.value.trim() || !email.checkValidity()) {
        email.closest('.field').classList.add('invalid');
        say('Merci d’indiquer une adresse e-mail valide.', 'error'); email.focus(); return;
      }
      if (!consent.checked) {
        consent.closest('.consent').classList.add('invalid');
        say('Merci de cocher la case de consentement pour vous inscrire.', 'error'); return;
      }

      var interests = Array.prototype.slice.call(form.querySelectorAll('input[name="INTERETS"]:checked')).map(function (i) { return i.value; });
      var prenom = form.elements.PRENOM.value.trim();

      if (!cfg.endpoint) {
        var body = 'Bonjour,\n\nJe souhaite m’inscrire à la newsletter de La Cave de l’Œnologue.\n\n' +
          (prenom ? 'Prénom : ' + prenom + '\n' : '') +
          'E-mail : ' + email.value.trim() + '\n' +
          (interests.length ? 'Centres d’intérêt : ' + interests.join(', ') + '\n' : '') +
          '\nJe certifie avoir 18 ans ou plus et accepte de recevoir la newsletter.\n';
        window.location.href = 'mailto:' + (cfg.fallbackEmail || 'contact@lacavedeloenologue.fr') +
          '?subject=' + encodeURIComponent('Inscription à la newsletter') + '&body=' + encodeURIComponent(body);
        say('Votre messagerie va s’ouvrir : il ne reste plus qu’à envoyer l’e-mail pour confirmer votre inscription.', 'success');
        return;
      }

      var data = new FormData();
      data.append('EMAIL', email.value.trim());
      if (prenom) data.append('PRENOM', prenom);
      if (interests.length) data.append('INTERETS', interests.join(', '));
      data.append('OPT_IN', '1');
      data.append('email_address_check', '');
      data.append('locale', 'fr');

      btn.disabled = true; say('Inscription en cours…');
      fetch(cfg.endpoint, { method: 'POST', body: data, mode: 'no-cors' })
        .then(function () {
          form.reset();
          say('Merci' + (prenom ? ' ' + prenom : '') + ' ! Votre inscription est enregistrée. Pensez à la confirmer via l’e-mail que vous allez recevoir.', 'success');
        })
        .catch(function () {
          say('L’inscription n’a pas pu aboutir. Réessayez dans un instant ou écrivez-nous à contact@lacavedeloenologue.fr.', 'error');
        })
        .then(function () { btn.disabled = false; });
    });
  }

  observeReveal();

  // ---------- Année du copyright ----------
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
