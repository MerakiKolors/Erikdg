// New Developments: pestañas por estado según assets/developments-config.js.
(() => {
  const config = window.EDG_DEVELOPMENTS || {};
  const cards = [...document.querySelectorAll('[data-development]')];
  const tabs = [...document.querySelectorAll('[data-dev-filter]')];
  if (!cards.length || !tabs.length) return;

  cards.forEach(card => {
    const item = config[card.dataset.development] || {};
    card.dataset.status = item.status || '';
    card.dataset.featured = item.featured ? 'true' : 'false';
    const badge = card.querySelector(`[data-status-badge="${item.status}"]`);
    if (badge) badge.hidden = false;
  });

  const matches = (card, filter) =>
    filter === 'all' || (filter === 'featured' ? card.dataset.featured === 'true' : card.dataset.status === filter);

  // Solo se muestran las pestañas que tienen proyectos
  tabs.forEach(tab => { tab.hidden = !cards.some(card => matches(card, tab.dataset.devFilter)); });

  function show(filter) {
    tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.devFilter === filter)));
    cards.forEach(card => { card.hidden = !matches(card, filter); });
  }
  tabs.forEach(tab => tab.addEventListener('click', () => show(tab.dataset.devFilter)));
  show('all');
})();
