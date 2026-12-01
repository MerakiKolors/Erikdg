/*
 * Estado de cada desarrollo en la página New Developments (Fase 5).
 * Valores posibles: 'ready' (listo para mudarse), 'construction' (en construcción),
 * 'preconstruction' (preconstrucción) o '' (sin confirmar: el proyecto se muestra
 * en "Todos" pero en ninguna pestaña de estado).
 * Solo se cargan estados verificados. Brickell Flatiron y One Thousand Museum
 * figuran en el sitio con finalización en 2019. Los demás esperan confirmación de Erik.
 * `featured: true` agrega el proyecto a "Destacados".
 */
window.EDG_DEVELOPMENTS = {
  aria:     { status: '',      featured: true },
  ora:      { status: '' },
  baccarat: { status: '' },
  okan:     { status: '' },
  flatiron: { status: 'ready' },
  museum:   { status: 'ready' }
};
