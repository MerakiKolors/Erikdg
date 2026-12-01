/*
 * Configuración de la búsqueda MLS (IDX Engage) — Fase 3 del brief de Erik.
 *
 * Es el ÚNICO archivo que hay que tocar para conectar IDX. Mientras `enabled`
 * sea false, la página "Buscar propiedades" funciona con el sitio actual:
 * los accesos rápidos llevan a las páginas de barrios, desarrollos y unidades
 * de Erik, y la búsqueda MLS se ofrece como búsqueda personalizada con Erik.
 *
 * Para activarlo, con los datos que entregue IDX Engage:
 *  1. searchUrl: dirección de la búsqueda (p. ej. https://search.erikdavidg.com/,
 *     una vez que el subdominio apunte al proveedor por DNS).
 *  2. categories: enlace de cada búsqueda predefinida creada en la cuenta.
 *     Las que queden vacías usan searchUrl.
 *  3. disclaimer: texto EXACTO de atribución que exija el MLS (no inventarlo).
 *  4. enabled: true.
 *
 * Reglas habituales del MLS: no mostrar la búsqueda dentro de un iframe;
 * enlazar al sitio IDX aprobado o usar los widgets oficiales del proveedor.
 */
window.EDG_IDX = {
  enabled: false,
  searchUrl: '',
  categories: {
    edgewater: '',
    brickell: '',
    waterfront: '',
    luxuryCondos: '',
    luxuryRentals: '',
    miamiBeach: '',
    newConstruction: '',
    ariaReserve: ''
  },
  disclaimer: { es: '', en: '' }
};
