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
    const show = n => {
      index = (n + slides.length) % slides.length;
      slides.forEach((slide, k) => { slide.hidden = k !== index; });
      dotButtons.forEach((dot, k) => {
        dot.setAttribute('aria-current', k === index ? 'true' : 'false');
        dot.setAttribute('aria-label', `${label()} ${k + 1}`);
      });
      if (count) count.textContent = index + 1;
    };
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
