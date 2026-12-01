// Buscar propiedades: aplica assets/idx-config.js a la página.
// Los enlaces con data-idx-category / data-idx-search llevan en su href el destino de
// respaldo (páginas del sitio). Con IDX activo apuntan a la búsqueda MLS.
(() => {
  const idx = window.EDG_IDX || {};
  const live = Boolean(idx.enabled && idx.searchUrl);
  const root = document.documentElement;
  root.classList.toggle('idx-live', live);

  const links = [...document.querySelectorAll('[data-idx-category],[data-idx-search]')].map(link => ({
    link, fallback: link.getAttribute('href')
  }));

  const target = link => {
    if (!live) return null;
    if (link.hasAttribute('data-idx-search')) return idx.searchUrl;
    return (idx.categories || {})[link.dataset.idxCategory] || idx.searchUrl;
  };

  const box = document.querySelector('[data-idx-disclaimer]');
  const text = idx.disclaimer || {};

  function apply() {
    const spanish = root.lang === 'es';
    links.forEach(({ link, fallback }) => {
      const external = target(link);
      if (external) { link.href = external; return; }
      if (fallback.startsWith('#')) return;
      const url = new URL(fallback, location.href);
      if (spanish) url.searchParams.set('lang', 'es'); else url.searchParams.delete('lang');
      link.href = url.href;
    });
    if (box && live && (text.es || text.en)) {
      box.hidden = false;
      box.textContent = spanish ? (text.es || text.en) : (text.en || text.es);
    }
  }
  apply();
  new MutationObserver(apply).observe(root, { attributeFilter: ['lang'] });
})();
