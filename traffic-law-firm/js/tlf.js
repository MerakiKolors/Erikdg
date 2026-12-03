/* The Traffic Law Firm — shared header: logo, navigation, EN/ES switch. */
(function () {
  'use strict';

  var PHONE = '(305) 442-0243';
  var PHONE_HREF = 'tel:+13054420243';

  /* ---------- Logo (inline SVG so it uses the page fonts) ---------- */
  var uid = 0;
  function logo(opts) {
    opts = opts || {};
    var id = 'tlfg' + (++uid);
    var mono = opts.mono === true; // monogram only
    var vb = mono ? '90 0 340 185' : '0 0 520 300';
    var s = '' +
      '<svg class="tlf-logo' + (opts.cls ? ' ' + opts.cls : '') + '" viewBox="' + vb + '" role="img" aria-label="The Traffic Law Firm — Here to defend you">' +
      '<defs>' +
        '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#8a6420"/><stop offset=".45" stop-color="#e8cd83"/>' +
          '<stop offset=".7" stop-color="#c39a45"/><stop offset="1" stop-color="#7d5a1c"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<g class="tlf-mono">' +
        '<text x="168" y="160" class="tlf-ink" font-size="150" text-anchor="middle">T</text>' +
        '<text x="262" y="166" fill="url(#' + id + ')" font-size="178" font-weight="400" text-anchor="middle">L</text>' +
        '<text x="352" y="160" class="tlf-ink" font-size="150" text-anchor="middle">F</text>' +
        '<g class="tlf-swoosh">' +
          '<path class="tlf-ink" d="M150 176 C232 134 322 108 432 96 C334 116 248 144 168 180 Z"/>' +
          '<path fill="url(#' + id + ')" d="M118 172 C206 112 312 84 446 80 C322 94 218 124 140 176 Z"/>' +
        '</g>' +
      '</g>';
    if (!mono) {
      s += '<g class="tlf-word">' +
        '<line x1="40" y1="196" x2="210" y2="196" class="tlf-rule"/><line x1="310" y1="196" x2="480" y2="196" class="tlf-rule"/>' +
        '<text x="260" y="204" class="tlf-ink tlf-the" font-size="22" text-anchor="middle" letter-spacing="9">THE</text>' +
        '<text x="260" y="252" class="tlf-ink" font-size="50" text-anchor="middle" textLength="456" lengthAdjust="spacingAndGlyphs">Traffic Law Firm</text>' +
        '<line x1="40" y1="279" x2="100" y2="279" class="tlf-rule"/><line x1="420" y1="279" x2="480" y2="279" class="tlf-rule"/>' +
        '<text x="260" y="285" class="tlf-ink tlf-tag" font-size="15" text-anchor="middle" letter-spacing="5" textLength="296">HERE TO DEFEND YOU</text>' +
      '</g>';
    }
    return s + '</svg>';
  }
  window.TLF = { logo: logo };

  /* ---------- Navigation ---------- */
  var NAV = [
    { href: 'index.html', key: 'home', en: 'Home', es: 'Inicio' },
    { href: 'practice-areas.html', key: 'practice', en: 'Practice Areas', es: 'Áreas de Práctica', sub: [
      { href: 'civil-traffic-infractions.html', en: 'Civil Traffic Infractions', es: 'Infracciones de Tránsito Civiles' },
      { href: 'criminal-traffic.html', en: 'Criminal Traffic & Crime Cases', es: 'Tránsito Criminal y Casos Penales' },
      { href: 'civil-commercial-litigation.html', en: 'Civil & Commercial Litigation', es: 'Litigio Civil y Comercial' }
    ]},
    { href: 'about.html', key: 'about', en: 'About Us', es: 'Nosotros', sub: [
      { href: 'attorneys.html', en: 'Meet Our Attorneys', es: 'Nuestros Abogados' },
      { href: 'lizette-benitez.html', en: 'Lizette P. Benitez', es: 'Lizette P. Benitez' },
      { href: 'leo-benitez.html', en: 'Leo Benitez', es: 'Leo Benitez' }
    ]},
    { href: 'reviews.html', key: 'reviews', en: 'Reviews / Testimonials', es: 'Reseñas / Testimonios' },
    { href: 'contact.html', key: 'contact', en: 'Contact Details', es: 'Contacto' }
  ];

  function t(o) { return '<span data-es="' + o.es + '">' + o.en + '</span>'; }

  function buildNav() {
    var page = document.body.getAttribute('data-page');
    var showLogo = page !== 'home' && !document.body.hasAttribute('data-hide-nav-logo');
    var items = NAV.map(function (n) {
      var cur = n.key === page ? ' aria-current="page"' : '';
      if (!n.sub) return '<li><a href="' + n.href + '"' + cur + '>' + t(n) + '</a></li>';
      return '<li class="has-sub"><a href="' + n.href + '"' + cur + '>' + t(n) +
        '<svg class="chev" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></a>' +
        '<ul class="sub">' + n.sub.map(function (s) { return '<li><a href="' + s.href + '">' + t(s) + '</a></li>'; }).join('') + '</ul></li>';
    }).join('');

    var html =
      '<nav class="nav" aria-label="Main">' +
        (showLogo ? '<a class="nav-logo" href="index.html" aria-label="The Traffic Law Firm — Home">' + logo({ cls: 'tlf-logo--light' }) + '</a>' : '') +
        '<button class="nav-burger" aria-expanded="false" aria-controls="nav-menu" aria-label="Menu"><span></span><span></span><span></span></button>' +
        '<ul class="nav-menu" id="nav-menu">' + items + '</ul>' +
        '<div class="nav-right">' +
          '<button class="lang" type="button" aria-label="Español / English"><span class="lang-en">EN</span><span class="lang-sep">|</span><span class="lang-es">ES</span></button>' +
          '<a class="nav-cta" href="submit-ticket.html"><span data-es="Enviar Multa">Submit Ticket</span>' +
          '<svg viewBox="0 0 8 10" aria-hidden="true"><path d="M0 0l8 5-8 5z" fill="currentColor"/></svg></a>' +
        '</div>' +
      '</nav>';
    var mount = document.getElementById('site-nav');
    mount.innerHTML = html;

    var burger = mount.querySelector('.nav-burger');
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mount.querySelector('.lang').addEventListener('click', function () {
      setLang(document.documentElement.lang === 'es' ? 'en' : 'es');
    });
  }

  /* ---------- EN / ES ---------- */
  function setLang(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-es]').forEach(function (el) {
      if (!el.hasAttribute('data-en')) el.setAttribute('data-en', el.innerHTML);
      el.innerHTML = el.getAttribute(lang === 'es' ? 'data-es' : 'data-en');
    });
    try { localStorage.setItem('tlf-lang', lang); } catch (e) {}
  }

  /* ---------- Logos placed in the page ---------- */
  function mountLogos() {
    document.querySelectorAll('[data-logo]').forEach(function (el) {
      el.innerHTML = logo({ cls: el.getAttribute('data-logo'), mono: el.hasAttribute('data-mono') });
    });
    document.querySelectorAll('[data-phone]').forEach(function (el) {
      if (el.tagName === 'A') el.href = PHONE_HREF;
      if (!el.textContent.trim()) el.textContent = PHONE;
    });
  }

  function onScroll() {
    document.body.classList.toggle('scrolled', window.scrollY > 40);
  }

  document.addEventListener('DOMContentLoaded', function () {
    buildNav();
    mountLogos();
    var saved = null;
    try { saved = localStorage.getItem('tlf-lang'); } catch (e) {}
    if (saved === 'es') setLang('es');
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    requestAnimationFrame(function () { document.body.classList.add('ready'); });
  });
})();
