// Videos de módulos (p. ej. Aria en el inicio): se cargan y reproducen solo cuando están a la vista.
// Con "reducir movimiento" se queda la portada.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('video[data-feature-video]').forEach(video => {
    let visible = false;
    const sync = () => {
      if (visible && !document.hidden && !reduce.matches) {
        if (video.preload === 'none') { video.preload = 'auto'; video.load(); }
        video.muted = true;
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { rootMargin: '200px 0px' }).observe(video);
    document.addEventListener('visibilitychange', sync);
    reduce.addEventListener('change', sync);
  });
})();
