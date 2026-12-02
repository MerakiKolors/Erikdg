// Aviso de cookies (ES/EN). Guarda la elección en el navegador y avisa a site-conversion.js:
// la medición y el Pixel de Meta solo arrancan con "Aceptar". Respeta Global Privacy Control.
(() => {
  const KEY = 'erik-cookie-consent';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const save = value => { try { localStorage.setItem(KEY, JSON.stringify({ value, date: new Date().toISOString() })); } catch {} };

  const gpc = !!navigator.globalPrivacyControl;
  const stored = read();
  window.siteConsent = gpc ? 'rejected' : (stored && stored.value) || 'pending';
  const announce = () => document.dispatchEvent(new CustomEvent('site-consent', { detail: window.siteConsent }));

  const TEXT = {
    es: {
      label: 'Aviso de cookies',
      body: 'Usamos cookies y tecnologías similares para medir las visitas y el rendimiento de nuestros anuncios. Los mapas, videos y recorridos de terceros pueden usar sus propias cookies.',
      privacy: 'Política de privacidad',
      accept: 'Aceptar',
      reject: 'Rechazar',
      prefs: 'Cookies'
    },
    en: {
      label: 'Cookie notice',
      body: 'We use cookies and similar technologies to measure visits and the performance of our ads. Third-party maps, videos and tours may use their own cookies.',
      privacy: 'Privacy Policy',
      accept: 'Accept',
      reject: 'Decline',
      prefs: 'Cookies'
    }
  };
  const lang = () => (document.documentElement.lang || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';

  const style = document.createElement('style');
  style.textContent = `
.cookie-box{position:fixed;left:24px;bottom:24px;z-index:60;width:min(440px,calc(100% - 48px));background:#111719;color:#fff;border:1px solid #ffffff26;box-shadow:0 18px 50px #0008;padding:22px 24px;font-size:14px;line-height:1.55}
.cookie-box[hidden]{display:none}
.cookie-box p{margin:0 0 16px;color:#d6d6d6}
.cookie-box a{color:#C89733;text-decoration:none;border-bottom:1px solid #C8973366}
.cookie-box a:hover{border-bottom-color:#C89733}
.cookie-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cookie-actions button{font:inherit;font-size:13px;letter-spacing:.12em;text-transform:uppercase;padding:12px 14px;cursor:pointer;border:1px solid #C89733;transition:background .2s,color .2s}
.cookie-accept{background:#C89733;color:#000}
.cookie-accept:hover{background:#d8a744}
.cookie-reject{background:transparent;color:#fff}
.cookie-reject:hover{background:#ffffff14}
.cookie-actions button:focus-visible{outline:2px solid #fff;outline-offset:2px}
@media(max-width:760px){
  .cookie-box{left:12px;right:12px;width:auto;bottom:calc(var(--cookie-offset,72px) + 10px);padding:18px}
  body.cookie-open .chat-launch{visibility:hidden}
}`;
  document.head.append(style);

  let box;
  let renderedLang = '';
  // Solo redibuja si el idioma cambió de verdad (evita un bucle con el traductor del home,
  // que también observa cambios en la página).
  const render = () => {
    if (!box) return;
    const current = lang();
    if (current === renderedLang) return;
    renderedLang = current;
    const t = TEXT[current];
    box.setAttribute('aria-label', t.label);
    box.querySelector('p').innerHTML = `${t.body} <a href="privacy-policy.html${current === 'es' ? '?lang=es' : ''}">${t.privacy}</a>.`;
    box.querySelector('.cookie-accept').textContent = t.accept;
    box.querySelector('.cookie-reject').textContent = t.reject;
  };
  const close = () => { box.hidden = true; document.body.classList.remove('cookie-open'); };
  const open = () => {
    if (!box) build();
    render();
    // En móvil, el aviso queda por encima de la barra fija "Llamar / Hablemos"
    const bar = document.querySelector('.mobile-contact');
    const h = bar && getComputedStyle(bar).display !== 'none' ? Math.max(0, innerHeight - bar.getBoundingClientRect().top) : 0;
    box.style.setProperty('--cookie-offset', `${Math.round(h)}px`);
    box.hidden = false;
    document.body.classList.add('cookie-open');
  };
  const choose = value => {
    save(value);
    window.siteConsent = value;
    close();
    announce();
  };
  function build() {
    box = document.createElement('div');
    box.className = 'cookie-box';
    box.setAttribute('role', 'region');
    box.setAttribute('data-no-translate', '');
    box.hidden = true;
    box.innerHTML = '<p></p><div class="cookie-actions"><button type="button" class="cookie-accept"></button><button type="button" class="cookie-reject"></button></div>';
    box.querySelector('.cookie-accept').addEventListener('click', () => choose('accepted'));
    box.querySelector('.cookie-reject').addEventListener('click', () => choose('rejected'));
    document.body.append(box);
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  // Enlace "Cookies" en el footer para cambiar la elección más tarde
  const addFooterLink = () => {
    const ref = document.querySelector('footer .footer-brand-guides') || document.querySelector('footer .footer-privacy');
    if (!ref || document.querySelector('.footer-cookies')) return;
    const link = document.createElement('a');
    link.href = '#';
    link.className = 'footer-privacy footer-cookies';
    link.setAttribute('data-no-translate', '');
    link.textContent = TEXT[lang()].prefs;
    link.addEventListener('click', event => { event.preventDefault(); open(); box.querySelector('.cookie-accept').focus(); });
    ref.after(link);
  };

  const start = () => {
    addFooterLink();
    if (window.siteConsent === 'pending') open();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
