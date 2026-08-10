// Hero Slider Module

class Slider {
  constructor(sliderId) {
    this.slider = document.getElementById(sliderId);
    if (!this.slider) return;

    this.slides = this.slider.querySelectorAll('.slider__slide');
    this.dots = this.slider.querySelectorAll('.slider__dot');
    this.prevBtn = this.slider.querySelector('.slider__arrow--prev');
    this.nextBtn = this.slider.querySelector('.slider__arrow--next');
    
    this.currentSlide = 0;
    this.autoPlayInterval = null;
    this.autoPlayDelay = 5000; // 5 seconds

    this.init();
  }

  init() {
    if (this.slides.length === 0) return;

    // Set up event listeners
    this.setupEventListeners();
    
    // Start autoplay
    this.startAutoPlay();

    // Pause autoplay on hover
    this.slider.addEventListener('mouseenter', () => this.stopAutoPlay());
    this.slider.addEventListener('mouseleave', () => this.startAutoPlay());
  }

  setupEventListeners() {
    // Previous button
    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => {
        this.goToSlide(this.currentSlide - 1);
        this.stopAutoPlay();
        this.startAutoPlay();
      });
    }

    // Next button
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        this.goToSlide(this.currentSlide + 1);
        this.stopAutoPlay();
        this.startAutoPlay();
      });
    }

    // Dots
    this.dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        this.goToSlide(index);
        this.stopAutoPlay();
        this.startAutoPlay();
      });
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!this.isSliderInView()) return;

      if (e.key === 'ArrowLeft') {
        this.goToSlide(this.currentSlide - 1);
        this.stopAutoPlay();
        this.startAutoPlay();
      } else if (e.key === 'ArrowRight') {
        this.goToSlide(this.currentSlide + 1);
        this.stopAutoPlay();
        this.startAutoPlay();
      }
    });

    // Touch/Swipe support
    this.setupTouchEvents();
  }

  setupTouchEvents() {
    let touchStartX = 0;
    let touchEndX = 0;

    this.slider.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    });

    this.slider.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      this.handleSwipe(touchStartX, touchEndX);
    });
  }

  handleSwipe(startX, endX) {
    const swipeThreshold = 50;
    const diff = startX - endX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        // Swiped left - go to next
        this.goToSlide(this.currentSlide + 1);
      } else {
        // Swiped right - go to previous
        this.goToSlide(this.currentSlide - 1);
      }
      this.stopAutoPlay();
      this.startAutoPlay();
    }
  }

  goToSlide(index) {
    // Handle wrap-around
    if (index < 0) {
      index = this.slides.length - 1;
    } else if (index >= this.slides.length) {
      index = 0;
    }

    // Remove active class from current slide
    this.slides[this.currentSlide].classList.remove('slider__slide--active');
    this.dots[this.currentSlide].classList.remove('slider__dot--active');

    // Add active class to new slide
    this.currentSlide = index;
    this.slides[this.currentSlide].classList.add('slider__slide--active');
    this.dots[this.currentSlide].classList.add('slider__dot--active');
  }

  startAutoPlay() {
    this.stopAutoPlay(); // Clear any existing interval
    this.autoPlayInterval = setInterval(() => {
      this.goToSlide(this.currentSlide + 1);
    }, this.autoPlayDelay);
  }

  stopAutoPlay() {
    if (this.autoPlayInterval) {
      clearInterval(this.autoPlayInterval);
      this.autoPlayInterval = null;
    }
  }

  isSliderInView() {
    const rect = this.slider.getBoundingClientRect();
    return rect.top >= 0 && rect.bottom <= window.innerHeight;
  }

  destroy() {
    this.stopAutoPlay();
    // Remove event listeners if needed
  }
}

// Initialize slider when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.heroSliderInstance = new Slider('heroSlider');
});

export default Slider;
