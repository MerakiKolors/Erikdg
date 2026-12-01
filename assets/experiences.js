// Client Experiences: una reseña a la vez, a ritmo del visitante (sin avance automático).
(() => {
  document.querySelectorAll('.exp-carousel').forEach(root => {
    const slides = [...root.querySelectorAll('.exp-slide')];
    const controls = root.querySelector('.exp-controls');
    const count = root.querySelector('.exp-count b');
    if (slides.length < 2 || !controls) return;
    let index = 0;
    const show = n => {
      index = (n + slides.length) % slides.length;
      slides.forEach((slide, k) => { slide.hidden = k !== index; });
      if (count) count.textContent = index + 1;
    };
    root.classList.add('is-ready');
    controls.hidden = false;
    show(0);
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
