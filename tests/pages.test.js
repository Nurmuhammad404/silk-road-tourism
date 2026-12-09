import { bootstrap, PAGE_LOADERS } from '../public/js/main.js';
import * as layout from '../public/js/layout.js';
import * as home from '../public/js/pages/home.js';
import * as about from '../public/js/pages/about.js';
import * as toursPage from '../public/js/pages/tours.js';
import * as tourPage from '../public/js/pages/tour.js';
import * as galleryPage from '../public/js/pages/gallery.js';
import * as contacts from '../public/js/pages/contacts.js';
import * as calendarPage from '../public/js/pages/calendar.js';
import * as authPage from '../public/js/pages/auth.js';
import { clearCache } from '../public/js/api.js';
import { registerUser, getCurrentUser } from '../public/js/auth.js';
import { bookTour, getBookings } from '../public/js/bookings.js';
import { initI18n } from '../public/js/i18n.js';
import { bureau, gallery, loadPage, mockFetch, resetEnv, tours, useLang } from './helpers';

const user = { username: 'Ali_01', email: 'ali@mail.com', phone: '+998901234567', password: 'secret1' };
const setUrl = (search) => window.history.replaceState(null, '', `/${search}`);

beforeEach(() => {
  resetEnv();
  clearCache();
  mockFetch();
  setUrl('');
  useLang('en');
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

describe('layout', () => {
  it('builds menu with submenus and marks the current page', () => {
    document.body.innerHTML = `<ul>${layout.menuHtml('tours')}</ul>`;
    expect(document.querySelectorAll('.nav__submenu').length).toBe(2);
    expect(document.querySelector('.nav__link--active').getAttribute('aria-current')).toBe('page');
    expect(layout.MENU.filter((m) => m.children).length).toBeGreaterThanOrEqual(1);
  });
  it('renders account area for guests and users', () => {
    expect(layout.accountHtml(null)).toContain('auth.html');
    const html = layout.accountHtml({ username: '<b>' });
    expect(html).toContain('&lt;b&gt;');
    expect(html).toContain('data-action="logout"');
  });
  it('renders the language switch, slider and breadcrumbs', () => {
    expect(layout.languageSwitchHtml()).toContain('<option value="en" selected>');
    const slider = layout.sliderHtml(bureau.slides);
    expect((slider.match(/slider__slide"/g) || []).length).toBe(bureau.slides.length);
    expect((slider.match(/slider__dot"/g) || []).length).toBe(bureau.slides.length);
    expect(slider).toContain('style="object-position:50% 30%"');
    const crumbs = document.createElement('nav');
    layout.renderBreadcrumbs(crumbs, [{ label: 'Tours', href: 'tours.html' }, { label: 'Tour X' }]);
    expect(crumbs.querySelectorAll('.breadcrumbs__item')).toHaveLength(3);
    expect(crumbs.querySelector('[aria-current="page"]').textContent).toBe('Tour X');
    expect(crumbs.querySelectorAll('a')).toHaveLength(2);
    const footer = document.createElement('footer');
    layout.renderFooter(footer);
    expect(footer.textContent).toContain('2026');
  });
  it('initialises the full layout and binds header controls', async () => {
    loadPage('index');
    await layout.initLayout({ page: 'home', trail: [] });
    const header = document.getElementById('site-header');
    expect(header.querySelectorAll('.slider__slide')).toHaveLength(bureau.slides.length);
    expect(header.querySelectorAll('.slider__title')[1].textContent).toBe('Modern Tashkent');
    expect(header.querySelectorAll('.slider__title')[2].textContent).toBe('Mountains near Tashkent');
    const toggle = header.querySelector('.header__toggle');
    toggle.click();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    toggle.click();
    expect(header.querySelector('.nav').classList.contains('nav--open')).toBe(false);
    expect(document.getElementById('breadcrumbs').textContent).toContain('Home');
  });
  it('opens submenus on mobile first tap, follows link on second', async () => {
    loadPage('index');
    window.matchMedia = jest.fn().mockReturnValue({ matches: true });
    await layout.initLayout({ page: 'home', trail: [] });
    const link = document.querySelector('.nav__item--has-sub > .nav__link');
    const first = new MouseEvent('click', { cancelable: true, bubbles: true });
    link.dispatchEvent(first);
    expect(first.defaultPrevented).toBe(true);
    expect(link.parentElement.classList.contains('nav__item--open')).toBe(true);
    const second = new MouseEvent('click', { cancelable: true, bubbles: true });
    link.dispatchEvent(second);
    expect(second.defaultPrevented).toBe(false);
    window.matchMedia = jest.fn().mockReturnValue({ matches: false });
    const third = new MouseEvent('click', { cancelable: true, bubbles: true });
    document.querySelectorAll('.nav__item--has-sub > .nav__link')[1].dispatchEvent(third);
    expect(third.defaultPrevented).toBe(false);
    delete window.matchMedia;
  });
  it('logs out and survives a missing banner', async () => {
    registerUser(user);
    loadPage('index');
    global.fetch = jest.fn().mockRejectedValue(new Error('offline'));
    clearCache();
    await layout.initLayout({ page: 'home', trail: [] });
    expect(document.querySelector('.slider')).toBeNull();
    const onLogout = jest.fn();
    layout.bindHeader(document.getElementById('site-header'), { onLogout });
    document.querySelector('[data-action="logout"]').click();
    expect(getCurrentUser()).toBeNull();
    expect(onLogout).toHaveBeenCalled();
  });
  it('switches the language from the header', async () => {
    loadPage('index');
    await layout.initLayout({ page: 'home', trail: [] });
    const select = document.querySelector('[data-action="lang"]');
    select.value = 'xx';
    expect(() => select.dispatchEvent(new Event('change'))).not.toThrow();
  });
});

describe('main bootstrap', () => {
  it('has a loader for every page', () => {
    expect(Object.keys(PAGE_LOADERS).sort()).toEqual(['about', 'auth', 'calendar', 'contacts', 'gallery', 'home', 'tour', 'tours']);
  });
  it('wires i18n, layout and page init', async () => {
    loadPage('about');
    await bootstrap('about');
    expect(document.querySelector('.stats__item')).not.toBeNull();
    expect(document.querySelector('.nav__list')).not.toBeNull();
  });
  it('lazy-loads every page module', async () => {
    const mods = await Promise.all(Object.values(PAGE_LOADERS).map((load) => load()));
    mods.forEach((m) => { expect(typeof m.init).toBe('function'); expect(typeof m.getTrail).toBe('function'); });
  });
  it('shows an error box when data cannot be loaded', async () => {
    loadPage('about');
    const fail = { about: async () => ({ getTrail: () => [], init: async () => { throw new Error('boom'); } }) };
    await bootstrap('about', fail);
    expect(document.querySelector('#main .error-box')).not.toBeNull();
    document.querySelector('.error-box__retry').dispatchEvent(new Event('click'));
  });
});

describe('home & about pages', () => {
  it('lists upcoming tours with free seats and stats', async () => {
    loadPage('index');
    await initI18n();
    await home.init();
    const titles = [...document.querySelectorAll('.card')];
    expect(titles).toHaveLength(3);
    expect(document.querySelectorAll('.stats__item')).toHaveLength(4);
    expect(home.featuredTours(tours, [], 2)).toHaveLength(2);
    expect(home.featuredTours(tours, []).some((x) => x.id === 2)).toBe(false);
    expect(home.getTrail()).toEqual([]);
  });
  it('sends the hero search to the tours page', async () => {
    loadPage('index');
    const nav = jest.fn();
    const form = document.getElementById('search-form');
    home.bindSearch(form, nav);
    form.elements.q.value = '  plov ';
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(nav).toHaveBeenCalledWith('tours.html?q=plov');
  });
  it('about page shows stats', async () => {
    loadPage('about');
    await about.init();
    expect(document.querySelectorAll('.stats__item')).toHaveLength(4);
    expect(about.getTrail()[0].label).toBe('About us');
    expect(document.querySelectorAll('#credits li').length).toBeGreaterThan(20);
  });
});

describe('tours page', () => {
  it('maps url <-> state', () => {
    expect(toursPage.stateFromSearch('')).toEqual(toursPage.DEFAULT_STATE);
    const s = toursPage.stateFromSearch('?q=a&category=food&type=event&city=tashkent&max=50&avail=1&sort=rating&page=2');
    expect(s).toEqual({ query: 'a', category: 'food', type: 'event', city: 'tashkent', maxPrice: '50', onlyAvailable: true, sort: 'rating', page: 2 });
    expect(toursPage.searchFromState(s)).toBe('?q=a&category=food&type=event&city=tashkent&max=50&avail=1&sort=rating&page=2');
    expect(toursPage.searchFromState(toursPage.DEFAULT_STATE)).toBe('');
    expect(toursPage.stateFromSearch('?sort=zzz').sort).toBe('date');
    expect(toursPage.getTrail()).toHaveLength(1);
  });
  it('applies state to data', () => {
    const v = toursPage.applyState(tours, { ...toursPage.DEFAULT_STATE, type: 'event', page: 5 }, []);
    expect(v).toMatchObject({ total: 4, page: 1, pages: 1 });
  });
  it('treats the max price in the language currency', () => {
    const state = { ...toursPage.DEFAULT_STATE, maxPrice: '400000' }; // 400 000 UZS = 32 USD
    const uz = toursPage.applyState(tours, state, [], 'uz');
    expect(uz.items.every((x) => x.price <= 32)).toBe(true);
    expect(uz.total).toBeGreaterThan(0);
    expect(toursPage.applyState(tours, { ...state, maxPrice: '32' }, [], 'en').total).toBe(uz.total);
  });
  it('fills selects and syncs the form', () => {
    loadPage('tours');
    const form = document.getElementById('filters');
    toursPage.fillSelect(form.elements.city, ['a', 'b'], (v) => v.toUpperCase(), 'b');
    expect(form.elements.city.value).toBe('b');
    expect(form.elements.city.options).toHaveLength(3);
    form.elements.sort.innerHTML = '<option value="rating">r</option>';
    toursPage.writeForm(form, { ...toursPage.DEFAULT_STATE, query: 'x', sort: 'rating', onlyAvailable: true, maxPrice: '9' });
    expect(toursPage.readForm(form, 3)).toMatchObject({ query: 'x', sort: 'rating', onlyAvailable: true, maxPrice: '9', page: 3 });
  });
  it('filters, sorts, paginates and resets in the UI', async () => {
    loadPage('tours');
    await initI18n();
    await toursPage.init();
    expect(document.querySelectorAll('.card')).toHaveLength(6);
    expect(document.getElementById('count').textContent).toBe(`${tours.length} found`);
    document.querySelector('[data-page="2"]').click();
    expect(document.querySelectorAll('.card')).toHaveLength(6);
    expect(window.location.search).toContain('page=2');
    const form = document.getElementById('filters');
    form.elements.q.value = 'zzzz';
    form.dispatchEvent(new Event('change'));
    expect(document.querySelector('.empty')).not.toBeNull();
    form.elements.q.value = '';
    form.elements.type.value = 'event';
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(document.querySelectorAll('.card')).toHaveLength(4);
    document.getElementById('reset').click();
    expect(document.querySelectorAll('.card')).toHaveLength(6);
    expect(window.location.search).toBe('');
  });
  it('restores filters from the url and debounces typing', async () => {
    jest.useFakeTimers();
    setUrl('?category=food&sort=priceAsc');
    loadPage('tours');
    await initI18n();
    await toursPage.init();
    expect(document.getElementById('f-category').value).toBe('food');
    expect(document.querySelectorAll('.card')).toHaveLength(2);
    const form = document.getElementById('filters');
    form.elements.category.value = '';
    form.elements.q.value = 'khiva';
    form.dispatchEvent(new Event('input'));
    jest.advanceTimersByTime(250);
    expect(document.querySelectorAll('.card')).toHaveLength(1);
    jest.useRealTimers();
  });
  it('reports render errors inline', async () => {
    loadPage('tours');
    await initI18n();
    await toursPage.init();
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('x'); });
    jest.spyOn(JSON, 'parse').mockImplementationOnce(() => { throw new Error('bad'); });
    document.getElementById('filters').dispatchEvent(new Event('change'));
    expect(document.querySelector('.card, .error-box')).not.toBeNull();
  });
});

describe('tour page', () => {
  it('renders details and requires login to register', async () => {
    setUrl('?id=4');
    loadPage('tour');
    await initI18n();
    await tourPage.init();
    expect(document.querySelector('.tour__title').textContent).toContain('Chimgan');
    expect(document.querySelectorAll('.timeline__item')).toHaveLength(5);
    expect(document.querySelector('.tour__action a').getAttribute('href')).toContain('auth.html?next=');
    expect(document.title).toContain('Chimgan');
    expect(document.querySelector('.seat-facts').textContent).toContain('12');
  });
  it('registers and cancels with live seat counts', async () => {
    const u = registerUser(user);
    setUrl('?id=4');
    loadPage('tour');
    await initI18n();
    await tourPage.init();
    expect(document.querySelector('.seats__label').textContent).toBe('7 of 12 seats left');
    document.querySelector('[data-action="book"]').click();
    expect(getBookings()).toHaveLength(1);
    expect(document.querySelector('.seats__label').textContent).toBe('6 of 12 seats left');
    expect(document.querySelector('[data-action="cancel"]')).not.toBeNull();
    expect(document.querySelector('.toast--success')).not.toBeNull();
    document.querySelector('.tour__main').click();
    document.querySelector('[data-action="cancel"]').click();
    expect(getBookings()).toHaveLength(0);
    expect(document.querySelector('.seats__label').textContent).toBe('7 of 12 seats left');
    expect(u.id).toBeDefined();
  });
  it('blocks sold-out tours and handles booking errors', async () => {
    registerUser(user);
    setUrl('?id=2');
    loadPage('tour');
    await initI18n();
    await tourPage.init();
    expect(document.querySelector('.tour__action button').disabled).toBe(true);
    expect(document.querySelector('.seats--full')).not.toBeNull();
    expect(tourPage.actionHtml(tours[1], { id: 'x' }, [])).toContain('disabled');
    const { id } = getCurrentUser();
    expect(tourPage.actionHtml(tours[0], { id }, [{ userId: id, tourId: 1 }])).toContain('data-action="cancel"');
    // someone else grabs the last seat after the page rendered
    setUrl('?id=1');
    loadPage('tour');
    await tourPage.init();
    const book = document.querySelector('[data-action="book"]');
    bookTour({ ...tours[0], booked: 0 }, 'other');
    jest.spyOn(Storage.prototype, 'getItem');
    book.click();
    expect(document.querySelector('.tour__title')).not.toBeNull();
  });
  it('shows dollars by default and UZS for Uzbek', async () => {
    setUrl('?id=1');
    loadPage('tour');
    await initI18n();
    await tourPage.init();
    expect(document.querySelector('.facts').textContent).toContain('$45');
    expect(tourPage.tourDetailHtml(tours[0], null, [], 'uz')).toContain("563 000 so'm");
  });
  it('shows an error for unknown tours and failed loads', async () => {
    setUrl('?id=999');
    loadPage('tour');
    await initI18n();
    await tourPage.init();
    expect(document.querySelector('.error-box__text').textContent).toBe('This tour was not found.');
    expect(document.querySelector('.error-box__retry')).toBeNull();
    clearCache();
    global.fetch = jest.fn().mockRejectedValue(new Error('down'));
    setUrl('?id=1');
    loadPage('tour');
    await tourPage.init();
    expect(document.querySelector('.error-box__retry')).not.toBeNull();
    expect(tourPage.getTrail()).toHaveLength(2);
  });
});

describe('gallery page', () => {
  it('renders 300x300 thumbnails for images of any size', async () => {
    loadPage('gallery');
    await initI18n();
    await galleryPage.init();
    const imgs = [...document.querySelectorAll('.gallery__image')];
    expect(imgs).toHaveLength(gallery.length);
    expect(imgs.every((i) => i.getAttribute('width') === '300' && i.getAttribute('height') === '300')).toBe(true);
    expect(new Set(gallery.map((g) => `${g.width}x${g.height}`)).size).toBeGreaterThan(3);
    expect(galleryPage.getTrail()).toHaveLength(1);
  });
  it('opens and closes the lightbox', async () => {
    loadPage('gallery');
    await initI18n();
    await galleryPage.init();
    const dialog = document.getElementById('lightbox');
    document.querySelector('.gallery__item').click();
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(dialog.querySelector('.lightbox__caption').textContent).toContain('1280 × 734');
    expect(dialog.querySelector('.lightbox__credit a').href).toContain('commons.wikimedia.org');
    expect(dialog.querySelector('.lightbox__credit').textContent).toContain('CC BY-SA 2.0');
    document.querySelector('.lightbox__close').click();
    expect(dialog.hasAttribute('open')).toBe(false);
    document.getElementById('gallery').click();
    dialog.showModal = jest.fn();
    dialog.close = jest.fn();
    galleryPage.openLightbox(dialog, gallery[1]);
    galleryPage.openLightbox(dialog, { ...gallery[1], credit: undefined });
    expect(dialog.querySelector('.lightbox__credit').textContent).toBe('');
    expect(dialog.showModal).toHaveBeenCalled();
    dialog.click();
    expect(dialog.close).toHaveBeenCalled();
    document.querySelector('.lightbox__close').click();
    expect(dialog.close).toHaveBeenCalledTimes(2);
  });
});

describe('contacts page', () => {
  it('builds the map url around the bureau', () => {
    const url = contacts.buildMapUrl(bureau.coordinates);
    expect(url).toContain('openstreetmap.org/export/embed.html');
    expect(url).toContain('marker=41.3111%2C69.2797');
    expect(contacts.getTrail()).toHaveLength(2);
    expect(contacts.contactsHtml(bureau)).toContain('tel:+998934447464');
  });
  it('shows details, a map iframe and validates the form', async () => {
    loadPage('contacts');
    await initI18n();
    await contacts.init();
    const map = document.getElementById('map');
    expect(map.getAttribute('src')).toContain('openstreetmap');
    expect(map.title).toBe('Map with the bureau location');
    expect(document.getElementById('contact-details').textContent).toContain('No office yet');
    const form = document.getElementById('contact-form');
    form.reportValidity = jest.fn();
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(form.reportValidity).toHaveBeenCalled();
    form.elements.name.value = 'Ali';
    form.elements.email.value = 'a@b.co';
    form.elements.message.value = 'Hello there';
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(document.querySelector('.toast--success')).not.toBeNull();
    expect(form.elements.name.value).toBe('');
  });
});

describe('calendar page', () => {
  it('asks guests to log in', async () => {
    loadPage('calendar');
    await initI18n();
    await calendarPage.init();
    expect(document.getElementById('calendar').textContent).toContain('log in');
    expect(calendarPage.getTrail()).toHaveLength(1);
  });
  it('shows registered tours, navigates months and cancels', async () => {
    const u = registerUser(user);
    bookTour(tours[0], u.id);
    bookTour(tours[3], u.id);
    loadPage('calendar');
    await initI18n();
    await calendarPage.init();
    expect(document.getElementById('month-label').textContent).toMatch(/January 2027/);
    expect(document.querySelectorAll('.calendar__event')).toHaveLength(1);
    expect(document.querySelectorAll('.agenda__item')).toHaveLength(2);
    document.getElementById('next-month').click();
    expect(document.getElementById('month-label').textContent).toMatch(/February 2027/);
    expect(document.querySelectorAll('.calendar__event')).toHaveLength(1);
    document.getElementById('prev-month').click();
    document.getElementById('agenda').click();
    document.querySelector('[data-cancel="1"]').click();
    expect(document.querySelectorAll('.agenda__item')).toHaveLength(1);
    expect(getBookings()).toHaveLength(1);
    document.querySelector('[data-cancel="4"]').click();
    expect(document.querySelector('#agenda .empty')).not.toBeNull();
    expect(calendarPage.upcomingListHtml([], 'en')).toContain('tours.html');
  });
});

describe('auth page', () => {
  const fill = (form, values) => Object.entries(values).forEach(([k, v]) => { form.elements[k].value = v; });
  it('only allows safe redirect targets', () => {
    expect(authPage.safeNext('tour.html?id=3')).toBe('tour.html?id=3');
    expect(authPage.safeNext('calendar.html')).toBe('calendar.html');
    expect(authPage.safeNext('https://evil.com')).toBe('index.html');
    expect(authPage.safeNext('//evil.com')).toBe('index.html');
    expect(authPage.safeNext(undefined)).toBe('index.html');
    expect(authPage.getTrail()).toHaveLength(1);
  });
  it('toggles between login and register', () => {
    loadPage('auth');
    authPage.setMode('register');
    expect(document.getElementById('login-panel').hidden).toBe(true);
    authPage.setMode();
    expect(document.getElementById('register-panel').hidden).toBe(true);
  });
  it('shows field errors, registers and redirects', async () => {
    loadPage('auth');
    await initI18n();
    authPage.init();
    document.querySelector('[data-mode="register"]').click();
    expect(document.getElementById('register-panel').hidden).toBe(false);
    document.querySelector('[data-mode="login"]').click();
    expect(document.getElementById('login-panel').hidden).toBe(false);
    const form = document.getElementById('register-form');
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(form.querySelector('[data-error-for="email"]').textContent).toBe('Enter a valid email address.');
    expect(form.elements.email.getAttribute('aria-invalid')).toBe('true');
    fill(form, { username: 'Ali_01', email: 'ali@mail.com', phone: '+998901234567', password: 'secret1' });
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(getCurrentUser().username).toBe('Ali_01');
    expect(form.querySelector('[data-error-for="email"]').textContent).toBe('');
    expect(document.querySelector('.toast--success').textContent).toContain('Account created');
  });
  it('logs in, and reports wrong passwords and unexpected errors', async () => {
    registerUser(user);
    authPage.readValues(document.createElement('form'));
    document.body.innerHTML = '';
    loadPage('auth');
    await initI18n();
    const { logout } = await import('../public/js/auth.js');
    logout();
    authPage.init();
    const form = document.getElementById('login-form');
    fill(form, { identifier: 'ali_01', password: 'nope' });
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(form.querySelector('[data-error-for="password"]').textContent).toBe('Wrong username or password.');
    const failing = document.createElement('form');
    authPage.submitForm(failing, () => { throw new Error('unexpected'); }, jest.fn(), 'auth.welcome');
    document.body.insertAdjacentHTML('beforeend', '<div id="toasts"></div>');
    failing.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(document.querySelector('.toast--error')).not.toBeNull();
    fill(form, { identifier: 'ali_01', password: 'secret1' });
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(getCurrentUser().username).toBe('Ali_01');
  });
});
