// Main Module Unit Tests
import {
  createClassCard,
  createInstructorCard,
  initMobileMenu,
  loadFeaturedClasses,
  loadInstructors,
  initGallery
} from '../main.js';
import { getEnrollments } from '../api.js';

// jsdom's window.location.reload is a real (non-configurable) implementation that
// simply logs a "not implemented" notice, so it's safe to leave unmocked here.
window.alert = jest.fn();
window.confirm = jest.fn();

const sampleClass = {
  id: '1',
  name: 'Ballet Fundamentals',
  instructor: 'Sarah Johnson',
  enrolledStudents: 12,
  totalSpots: 15,
  schedule: 'Monday & Wednesday, 6:00 PM - 7:30 PM',
  duration: '90 minutes',
  level: 'beginner',
  description: 'Learn the foundational techniques of classical ballet.',
  image: 'ballet.jpg'
};

describe('createClassCard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('renders the class name, instructor and available spots', () => {
    const html = createClassCard(sampleClass);
    expect(html).toContain('Ballet Fundamentals');
    expect(html).toContain('Sarah Johnson');
    expect(html).toContain('3 spots left');
  });

  test('shows "Enroll Now" when the user is not enrolled', () => {
    const html = createClassCard(sampleClass);
    expect(html).toContain('Enroll Now');
  });

  test('shows an "Enrolled" disabled state when the class id is in localStorage', () => {
    localStorage.setItem('enrollments', JSON.stringify([{ classId: '1' }]));
    const html = createClassCard(sampleClass);
    expect(html).toContain('Enrolled');
    expect(html).toContain('disabled');
  });

  test('flags low availability when few spots remain', () => {
    const almostFull = { ...sampleClass, totalSpots: 15, enrolledStudents: 14 };
    const html = createClassCard(almostFull);
    expect(html).toContain('class-card__spots-available--low');
  });
});

describe('createInstructorCard', () => {
  test('renders instructor name and specialty', () => {
    const html = createInstructorCard({
      name: 'Sarah Johnson',
      specialty: 'Ballet & Contemporary',
      bio: '15 years of professional dance experience',
      image: 'sarah.jpg'
    });

    expect(html).toContain('Sarah Johnson');
    expect(html).toContain('Ballet & Contemporary');
    expect(html).toContain('15 years of professional dance experience');
  });

  test('renders without a bio when none is provided', () => {
    expect(() => createInstructorCard({ name: 'No Bio', specialty: 'Jazz', image: 'x.jpg' })).not.toThrow();
  });
});

describe('initMobileMenu', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <button id="mobileToggle">☰</button>
      <div id="mobileMenu"></div>
    `;
  });

  test('toggles the mobile menu open and closed on toggle click', () => {
    initMobileMenu();
    const toggle = document.getElementById('mobileToggle');
    const menu = document.getElementById('mobileMenu');

    toggle.click();
    expect(menu.classList.contains('header__mobile-menu--active')).toBe(true);

    toggle.click();
    expect(menu.classList.contains('header__mobile-menu--active')).toBe(false);
  });

  test('closes the menu when clicking outside of it', () => {
    initMobileMenu();
    const toggle = document.getElementById('mobileToggle');
    const menu = document.getElementById('mobileMenu');

    toggle.click();
    expect(menu.classList.contains('header__mobile-menu--active')).toBe(true);

    document.body.click();
    expect(menu.classList.contains('header__mobile-menu--active')).toBe(false);
  });

  test('does nothing when the toggle/menu elements are missing', () => {
    document.body.innerHTML = '';
    expect(() => initMobileMenu()).not.toThrow();
  });
});

describe('loadFeaturedClasses', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="featuredClasses"></div>';
  });

  test('renders up to 3 featured classes', async () => {
    await loadFeaturedClasses();
    const cards = document.querySelectorAll('#featuredClasses .class-card');
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThanOrEqual(3);
  });

  test('does nothing when the container is missing', async () => {
    document.body.innerHTML = '';
    await expect(loadFeaturedClasses()).resolves.toBeUndefined();
  });
});

describe('loadInstructors', () => {
  test('renders up to 4 instructors', async () => {
    document.body.innerHTML = '<div id="instructorsList"></div>';
    await loadInstructors();
    const cards = document.querySelectorAll('#instructorsList .instructor-card');
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThanOrEqual(4);
  });
});

describe('window.viewClassDetails / closeClassModal', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="classModal"><div id="modalBody"></div></div>
    `;
  });

  test('renders class details and opens the modal for a valid id', async () => {
    await window.viewClassDetails('1');

    expect(document.getElementById('modalBody').textContent).toContain('Ballet Fundamentals');
    expect(document.getElementById('classModal').classList.contains('modal--active')).toBe(true);
  });

  test('alerts the user when the class cannot be found', async () => {
    await window.viewClassDetails('does-not-exist');
    expect(window.alert).toHaveBeenCalled();
  });

  test('closeClassModal removes the active state', async () => {
    await window.viewClassDetails('1');
    window.closeClassModal();
    expect(document.getElementById('classModal').classList.contains('modal--active')).toBe(false);
  });
});

describe('window.handleEnrollment', () => {
  beforeEach(() => {
    localStorage.clear();
    window.alert.mockClear();
    window.confirm.mockReset();
  });

  test('enrolls the user', async () => {
    await window.handleEnrollment('2');

    expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('enrolled'));
    expect(getEnrollments()).toHaveLength(1);
  });

  test('asks for confirmation and unenrolls when already enrolled', async () => {
    localStorage.setItem('enrollments', JSON.stringify([{ classId: '2' }]));
    window.confirm.mockReturnValue(true);

    await window.handleEnrollment('2');

    expect(window.confirm).toHaveBeenCalled();
    expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('unenrolled'));
  });

  test('does not unenroll when the user cancels the confirmation', async () => {
    localStorage.setItem('enrollments', JSON.stringify([{ classId: '2' }]));
    window.confirm.mockReturnValue(false);

    await window.handleEnrollment('2');

    expect(getEnrollments()).toHaveLength(1);
    expect(window.alert).not.toHaveBeenCalled();
  });
});

describe('initGallery', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div class="gallery-filters">
        <button class="gallery-filters__button gallery-filters__button--active" data-filter="all">All</button>
        <button class="gallery-filters__button" data-filter="classes">Classes</button>
      </div>
      <div id="gallery"></div>
      <div id="lightbox">
        <button id="closeLightbox"></button>
        <button id="prevImage"></button>
        <button id="nextImage"></button>
        <img id="lightboxImage">
        <h3 id="lightboxTitle"></h3>
        <p id="lightboxCategory"></p>
        <div id="lightboxCounter"></div>
      </div>
    `;
  });

  test('renders gallery items', async () => {
    await initGallery();
    expect(document.querySelectorAll('#gallery .gallery__item').length).toBeGreaterThan(0);
  });

  test('filters gallery items when a filter button is clicked', async () => {
    await initGallery();
    const totalCount = document.querySelectorAll('#gallery .gallery__item').length;

    document.querySelector('[data-filter="classes"]').click();

    const filteredCount = document.querySelectorAll('#gallery .gallery__item').length;
    expect(filteredCount).toBeLessThanOrEqual(totalCount);
  });

  test('opens and navigates the lightbox', async () => {
    await initGallery();
    window.openLightbox(0);

    expect(document.getElementById('lightbox').classList.contains('lightbox--active')).toBe(true);

    document.getElementById('nextImage').click();
    document.getElementById('prevImage').click();
    document.getElementById('closeLightbox').click();

    expect(document.getElementById('lightbox').classList.contains('lightbox--active')).toBe(false);
  });

  test('does nothing when the gallery container is missing', async () => {
    document.body.innerHTML = '';
    await expect(initGallery()).resolves.toBeUndefined();
  });
});
