// The Private List: la foto se desplaza más despacio que la página al hacer scroll.
// Aquí solo se mide el avance (0 = la foto entra por abajo, 1 = sale por arriba); el movimiento está en private-list.css.
const section = document.getElementById('private-list');
const frame = section?.querySelector('[data-parallax]');
const still = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false;
let queued = false;

function move() {
  queued = false;
  if (still.matches) { frame.style.removeProperty('--pl-progress'); return; }
  // offsetTop no incluye el desplazamiento de la propia foto, así que la medida no se retroalimenta.
  const top = section.getBoundingClientRect().top + frame.offsetTop;
  const progress = (innerHeight - top) / (innerHeight + frame.offsetHeight);
  frame.style.setProperty('--pl-progress', Math.min(1, Math.max(0, progress)).toFixed(4));
}
function queue() {
  if (visible && !queued) { queued = true; requestAnimationFrame(move); }
}

if (frame) {
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; queue(); }, { rootMargin: '100px 0px' }).observe(section);
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  still.addEventListener('change', queue);
}
