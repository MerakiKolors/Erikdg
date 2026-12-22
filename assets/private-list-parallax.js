// The Private List: la foto se desplaza más despacio que la página al hacer scroll.
// La foto mide un 24 % más que su marco (private-list.css), así que nunca deja huecos.
const EXTRA = 0.24;
const frame = document.querySelector('#private-list [data-parallax]');
const layer = frame?.querySelector('picture');
const still = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false;
let queued = false;

function move() {
  queued = false;
  if (still.matches) { layer.style.transform = ''; return; }
  const box = frame.getBoundingClientRect();
  const progress = Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight + box.height)));
  layer.style.transform = `translate3d(0,${((progress - 1) * EXTRA * box.height).toFixed(1)}px,0)`;
}
function queue() {
  if (visible && !queued) { queued = true; requestAnimationFrame(move); }
}

if (layer) {
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; queue(); }, { rootMargin: '100px 0px' }).observe(frame);
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  still.addEventListener('change', queue);
}
