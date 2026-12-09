/** Accessible image slider. Markup: .slider > .slider__slide (+ optional .slider__dot buttons). */
export class Slider {
  constructor(root, { interval = 5000, autoplay = true } = {}) {
    this.root = root;
    this.slides = [...root.querySelectorAll('.slider__slide')];
    this.dots = [...root.querySelectorAll('.slider__dot')];
    this.interval = interval;
    this.autoplay = autoplay;
    this.index = 0;
    this.timer = null;
    this.bind();
    this.show(0);
    if (autoplay && !this.prefersReducedMotion()) this.start();
  }

  prefersReducedMotion() {
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  bind() {
    const prev = this.root.querySelector('.slider__control--prev');
    const next = this.root.querySelector('.slider__control--next');
    if (prev) prev.addEventListener('click', () => this.prev());
    if (next) next.addEventListener('click', () => this.next());
    this.dots.forEach((dot, i) => dot.addEventListener('click', () => this.show(i)));
    this.root.addEventListener('mouseenter', () => this.stop());
    this.root.addEventListener('mouseleave', () => this.autoplay && !this.prefersReducedMotion() && this.start());
    this.root.addEventListener('focusin', () => this.stop());
  }

  show(i) {
    const count = this.slides.length;
    if (!count) return;
    this.index = ((i % count) + count) % count;
    this.slides.forEach((slide, n) => {
      const active = n === this.index;
      slide.classList.toggle('slider__slide--active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    this.dots.forEach((dot, n) => {
      dot.classList.toggle('slider__dot--active', n === this.index);
      dot.setAttribute('aria-current', String(n === this.index));
    });
  }

  next() {
    this.show(this.index + 1);
  }

  prev() {
    this.show(this.index - 1);
  }

  start() {
    this.stop();
    this.timer = setInterval(() => this.next(), this.interval);
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
  }
}
