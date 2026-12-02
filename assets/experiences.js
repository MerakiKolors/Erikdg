// Client Experiences: una reseña a la vez, a ritmo del visitante (sin avance automático).
(() => {
  document.querySelectorAll('.exp-carousel').forEach(root => {
    const slides = [...root.querySelectorAll('.exp-slide')];
    const controls = root.querySelector('.exp-controls');
    const count = root.querySelector('.exp-count b');
    if (slides.length < 2 || !controls) return;
    let index = 0;
    // Puntitos de posición: uno por reseña, clicables
    const dots = document.createElement('div');
    dots.className = 'exp-dots';
    dots.setAttribute('role', 'group');
    const label = () => document.documentElement.lang === 'es' ? 'Reseña' : 'Review';
    dots.setAttribute('aria-label', document.documentElement.lang === 'es' ? 'Elegir reseña' : 'Choose a review');
    const dotButtons = slides.map((_, k) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'exp-dot';
      dot.setAttribute('aria-label', `${label()} ${k + 1}`);
      dot.addEventListener('click', () => show(k));
      dots.append(dot);
      return dot;
    });
    root.querySelector('.exp-track').after(dots);
    let onShow = () => {};
    const show = n => {
      onShow();
      index = (n + slides.length) % slides.length;
      slides.forEach((slide, k) => { slide.hidden = k !== index; });
      dotButtons.forEach((dot, k) => {
        dot.setAttribute('aria-current', k === index ? 'true' : 'false');
        dot.setAttribute('aria-label', `${label()} ${k + 1}`);
      });
      if (count) count.textContent = index + 1;
      afterShow();
    };
    let afterShow = () => {};
    root.classList.add('is-ready');
    controls.hidden = false;
    show(0);
    // Alto fijo = reseña más larga, para que puntitos y flechas no salten al cambiar
    const track = root.querySelector('.exp-track');
    const fit = () => {
      track.style.minHeight = '';
      let tallest = 0;
      slides.forEach(slide => {
        const wasHidden = slide.hidden;
        slide.hidden = false;
        tallest = Math.max(tallest, slide.offsetHeight);
        slide.hidden = wasHidden;
      });
      track.style.minHeight = `${tallest}px`;
    };
    fit();
    addEventListener('resize', fit);
    if (document.fonts) document.fonts.ready.then(fit);

    // Avance automático: cada reseña dura según su largo (~3,3 palabras/s + 3 s), entre 7 y 14 s.
    // Se pausa con el mouse encima, con foco de teclado, fuera de pantalla o con la pestaña oculta;
    // con "reducir movimiento" no avanza solo. El puntito activo muestra el tiempo restante.
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches) return;
    root.classList.add('is-auto');
    const readTime = k => {
      const words = slides[k].querySelector('.exp-text').textContent.trim().split(/\s+/).length;
      return Math.round(Math.min(14000, Math.max(7000, 3000 + (words / 3.3) * 1000)));
    };
    let timer = null, remaining = 0, startedAt = 0, hovered = false, focused = false, inView = false;
    const isPaused = () => hovered || focused || !inView || document.hidden || reduce.matches;
    const play = () => {
      if (timer || isPaused()) return;
      root.classList.remove('is-paused');
      startedAt = Date.now();
      timer = setTimeout(() => { timer = null; show(index + 1); }, remaining);
    };
    const pause = () => {
      root.classList.add('is-paused');
      if (!timer) return;
      clearTimeout(timer);
      timer = null;
      remaining = Math.max(0, remaining - (Date.now() - startedAt));
    };
    const sync = () => (isPaused() ? pause() : play());
    onShow = () => { clearTimeout(timer); timer = null; };
    afterShow = () => {
      remaining = readTime(index);
      root.style.setProperty('--exp-dur', `${remaining}ms`);
      dotButtons.forEach(dot => dot.classList.remove('is-timing'));
      const active = dotButtons[index];
      void active.offsetWidth; // reinicia la animación de progreso
      active.classList.add('is-timing');
      sync();
    };
    afterShow();
    root.addEventListener('mouseenter', () => { hovered = true; sync(); });
    root.addEventListener('mouseleave', () => { hovered = false; sync(); });
    root.addEventListener('focusin', () => { focused = !!root.querySelector(':focus-visible'); sync(); });
    root.addEventListener('focusout', () => { focused = false; sync(); });
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }, { threshold: 0.35 }).observe(root);
    document.addEventListener('visibilitychange', sync);
    reduce.addEventListener('change', () => { if (reduce.matches) { pause(); root.classList.remove('is-auto'); } });
    root.querySelector('.exp-prev').addEventListener('click', () => show(index - 1));
    root.querySelector('.exp-next').addEventListener('click', () => show(index + 1));
    root.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') show(index - 1);
      if (event.key === 'ArrowRight') show(index + 1);
    });
    let startX = null;
    root.addEventListener('touchstart', event => { startX = event.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', event => {
      if (startX === null) return;
      const dx = event.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) show(dx < 0 ? index + 1 : index - 1);
      startX = null;
    });
  });
})();
