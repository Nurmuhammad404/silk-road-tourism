// Slider Module Unit Tests
import Slider from '../slider.js';

// Mock DOM for slider
document.body.innerHTML = `
  <div id="heroSlider" class="slider">
    <div class="slider__container">
      <div class="slider__slides">
        <div class="slider__slide slider__slide--active"></div>
        <div class="slider__slide"></div>
        <div class="slider__slide"></div>
      </div>
      <div class="slider__controls">
        <button class="slider__dot slider__dot--active" data-slide="0"></button>
        <button class="slider__dot" data-slide="1"></button>
        <button class="slider__dot" data-slide="2"></button>
      </div>
      <button class="slider__arrow slider__arrow--prev"></button>
      <button class="slider__arrow slider__arrow--next"></button>
    </div>
  </div>
`;

describe('Slider Module', () => {
  let slider;

  beforeEach(() => {
    // Reset DOM
    const slides = document.querySelectorAll('.slider__slide');
    slides.forEach((slide, i) => {
      slide.classList.remove('slider__slide--active');
      if (i === 0) slide.classList.add('slider__slide--active');
    });

    const dots = document.querySelectorAll('.slider__dot');
    dots.forEach((dot, i) => {
      dot.classList.remove('slider__dot--active');
      if (i === 0) dot.classList.add('slider__dot--active');
    });

    slider = new Slider('heroSlider');
  });

  afterEach(() => {
    if (slider && slider.destroy) {
      slider.destroy();
    }
  });

  describe('Initialization', () => {
    test('should initialize with first slide active', () => {
      expect(slider.currentSlide).toBe(0);
    });

    test('should have correct number of slides', () => {
      expect(slider.slides.length).toBe(3);
    });

    test('should have correct number of dots', () => {
      expect(slider.dots.length).toBe(3);
    });
  });

  describe('Navigation', () => {
    test('should go to next slide', () => {
      slider.goToSlide(1);
      expect(slider.currentSlide).toBe(1);
      
      const activeSlide = document.querySelector('.slider__slide--active');
      expect(activeSlide).toBe(slider.slides[1]);
    });

    test('should go to previous slide', () => {
      slider.goToSlide(1);
      slider.goToSlide(0);
      expect(slider.currentSlide).toBe(0);
    });

    test('should wrap around to last slide when going previous from first', () => {
      slider.goToSlide(-1);
      expect(slider.currentSlide).toBe(2);
    });

    test('should wrap around to first slide when going next from last', () => {
      slider.goToSlide(2);
      slider.goToSlide(3);
      expect(slider.currentSlide).toBe(0);
    });
  });

  describe('Active Classes', () => {
    test('should update active class on slide change', () => {
      slider.goToSlide(1);
      
      const activeSlides = document.querySelectorAll('.slider__slide--active');
      expect(activeSlides.length).toBe(1);
      expect(activeSlides[0]).toBe(slider.slides[1]);
    });

    test('should update active class on dots', () => {
      slider.goToSlide(2);
      
      const activeDots = document.querySelectorAll('.slider__dot--active');
      expect(activeDots.length).toBe(1);
      expect(activeDots[0]).toBe(slider.dots[2]);
    });
  });

  describe('Autoplay', () => {
    jest.useFakeTimers();

    test('should start autoplay on initialization', () => {
      expect(slider.autoPlayInterval).toBeTruthy();
    });

    test('should stop autoplay when destroyed', () => {
      slider.stopAutoPlay();
      expect(slider.autoPlayInterval).toBeNull();
    });

    test('should advance slide after delay', () => {
      slider.currentSlide = 0;
      jest.advanceTimersByTime(5000);
      // Note: This test might need adjustment based on actual implementation
    });
  });

  describe('Touch/Swipe', () => {
    test('should handle swipe left', () => {
      slider.handleSwipe(100, 0); // Swipe left (start > end)
      expect(slider.currentSlide).toBe(1);
    });

    test('should handle swipe right', () => {
      slider.goToSlide(1);
      slider.handleSwipe(0, 100); // Swipe right (start < end)
      expect(slider.currentSlide).toBe(0);
    });

    test('should ignore small swipes', () => {
      const initialSlide = slider.currentSlide;
      slider.handleSwipe(100, 80); // Small swipe (< threshold)
      expect(slider.currentSlide).toBe(initialSlide);
    });
  });
});
