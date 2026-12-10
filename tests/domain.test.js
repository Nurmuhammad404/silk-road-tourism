import * as auth from '../public/js/auth.js';
import * as bk from '../public/js/bookings.js';
import * as flt from '../public/js/filter.js';
import * as pg from '../public/js/pagination.js';
import { Slider } from '../public/js/slider.js';
import * as cal from '../public/js/calendar.js';
import * as cmp from '../public/js/components.js';
import { setDictionary } from '../public/js/i18n.js';
import { dictionary, resetEnv, tours, useLang } from './helpers';

beforeEach(() => { resetEnv(); useLang('en'); });

const good = { username: 'Ali_01', email: 'Ali@Mail.com', phone: '+998 90 123 45 67', password: 'secret1' };

describe('auth validation', () => {
  it('validates each field', () => {
    expect(auth.isValidUsername('ab')).toBe(false);
    expect(auth.isValidUsername('ali.v-1')).toBe(true);
    expect(auth.isValidUsername(undefined)).toBe(false);
    expect(auth.isValidEmail('a@b.co')).toBe(true);
    expect(auth.isValidEmail('a@b')).toBe(false);
    expect(auth.isValidPhone('+998901234567')).toBe(true);
    expect(auth.isValidPhone('12345')).toBe(false);
    expect(auth.isValidPassword('abc123')).toBe(true);
    expect(auth.isValidPassword('abcdef')).toBe(false);
    expect(auth.isValidPassword('12')).toBe(false);
  });
  it('collects registration and login errors', () => {
    expect(auth.validateRegistration(good)).toEqual({});
    expect(Object.keys(auth.validateRegistration({}))).toEqual(['username', 'email', 'phone', 'password']);
    expect(auth.validateLogin({ identifier: 'a', password: 'b' })).toEqual({});
    expect(auth.validateLogin({ identifier: ' ', password: '' })).toEqual({ identifier: 'v.required', password: 'v.required' });
  });
  it('hashes with salt deterministically', () => {
    expect(auth.hashPassword('a1b2c3', 's1')).toBe(auth.hashPassword('a1b2c3', 's1'));
    expect(auth.hashPassword('a1b2c3', 's1')).not.toBe(auth.hashPassword('a1b2c3', 's2'));
    expect(auth.createSalt()).toMatch(/^[a-z0-9]+$/);
  });
});

describe('auth accounts', () => {
  it('registers, logs in a session and hides secrets', () => {
    const user = auth.registerUser(good);
    expect(user).toEqual({ id: expect.any(String), username: 'Ali_01', email: 'ali@mail.com', phone: '+998 90 123 45 67' });
    expect(auth.getCurrentUser()).toEqual(user);
    expect(auth.getUsers()[0].hash).toBeDefined();
    expect(auth.toPublicUser(auth.getUsers()[0])).not.toHaveProperty('hash');
  });
  it('rejects invalid and duplicate registrations', () => {
    expect(() => auth.registerUser({})).toThrow(expect.objectContaining({ code: 'validation' }));
    auth.registerUser(good);
    expect(() => auth.registerUser({ ...good, username: 'other', email: 'ali@mail.com' })).toThrow(expect.objectContaining({ code: 'exists' }));
    expect(() => auth.registerUser({ ...good, username: 'ALI_01', email: 'x@y.com' })).toThrow(expect.objectContaining({ code: 'exists' }));
  });
  it('logs in by username or email and logs out', () => {
    auth.registerUser(good);
    auth.logout();
    expect(auth.getCurrentUser()).toBeNull();
    expect(auth.loginUser({ identifier: 'ali_01', password: 'secret1' }).username).toBe('Ali_01');
    auth.logout();
    expect(auth.loginUser({ identifier: 'ALI@mail.com', password: 'secret1' }).username).toBe('Ali_01');
    expect(() => auth.loginUser({ identifier: 'ali_01', password: 'wrong' })).toThrow(expect.objectContaining({ code: 'invalidLogin' }));
    expect(() => auth.loginUser({ identifier: 'nobody', password: 'x' })).toThrow(expect.objectContaining({ code: 'invalidLogin' }));
    expect(() => auth.loginUser({ identifier: '', password: '' })).toThrow(expect.objectContaining({ code: 'validation' }));
  });
});

describe('bookings', () => {
  const tour = { id: 1, capacity: 3, booked: 1 };
  it('counts seats including local registrations', () => {
    expect(bk.seatsTaken(tour, [])).toBe(1);
    expect(bk.seatsLeft(tour, [{ tourId: 1 }, { tourId: 2 }])).toBe(1);
    expect(bk.seatsTaken(tour, [{ tourId: 1 }, { tourId: 1 }, { tourId: 1 }])).toBe(3);
    expect(bk.isSoldOut(tour, [{ tourId: 1 }, { tourId: 1 }])).toBe(true);
    expect(bk.seatPercent(tour, [])).toBe(33);
    expect(bk.seatsLeft({ ...tour, booked: 3 }, [])).toBe(0);
  });
  it('books, rejects duplicates and cancels (seat is released)', () => {
    expect(() => bk.bookTour(tour, null)).toThrow(expect.objectContaining({ code: 'auth' }));
    bk.bookTour(tour, 'u1');
    expect(bk.hasBooking('u1', 1)).toBe(true);
    expect(() => bk.bookTour(tour, 'u1')).toThrow(expect.objectContaining({ code: 'already' }));
    expect(bk.seatsLeft(tour)).toBe(1);
    bk.cancelBooking(1, 'u1');
    expect(bk.hasBooking('u1', 1)).toBe(false);
    expect(bk.getBookings()).toEqual([]);
    expect(bk.seatsLeft(tour)).toBe(2);
  });
  it('refuses to oversell a tour', () => {
    bk.bookTour(tour, 'u1');
    bk.bookTour(tour, 'u2');
    expect(() => bk.bookTour(tour, 'u3')).toThrow(expect.objectContaining({ code: 'full' }));
  });
  it('lists a users tours soonest first', () => {
    bk.bookTour(tours[3], 'u1');
    bk.bookTour(tours[0], 'u1');
    bk.bookTour(tours[1 + 4], 'u2');
    expect(bk.getUserTours('u1', tours).map((x) => x.id)).toEqual([1, 4]);
  });
});

describe('filter & sort', () => {
  it('searches titles, cities and categories in any language', () => {
    expect(flt.matchesQuery(tours[0], 'samarkand registan')).toBe(true);
    expect(flt.matchesQuery(tours[0], 'bukhara')).toBe(false);
    expect(flt.matchesQuery(tours[0], '')).toBe(true);
    expect(flt.searchText(tours[0])).toContain('culture');
    setDictionary('ru', dictionary('ru'));
    expect(flt.matchesQuery(tours[0], 'Самарканд')).toBe(true);
  });
  it('filters by every criterion', () => {
    expect(flt.filterTours(tours, { type: 'event' }).length).toBe(4);
    expect(flt.filterTours(tours, { category: 'food' }).every((x) => x.category === 'food')).toBe(true);
    expect(flt.filterTours(tours, { city: 'khiva' }).map((x) => x.id)).toEqual([3]);
    expect(flt.filterTours(tours, { maxPrice: '30' }).every((x) => x.price <= 30)).toBe(true);
    expect(flt.filterTours(tours, { maxPrice: 0 }).length).toBe(0);
    expect(flt.filterTours(tours, { onlyAvailable: true }).some((x) => x.id === 2)).toBe(false);
    expect(flt.filterTours(tours).length).toBe(tours.length);
  });
  it('sorts by every key without mutating', () => {
    const copy = [...tours];
    expect(flt.sortTours(tours, 'priceAsc')[0].price).toBe(15);
    expect(flt.sortTours(tours, 'priceDesc')[0].price).toBe(220);
    expect(flt.sortTours(tours, 'rating')[0].rating).toBe(4.9);
    expect(flt.sortTours(tours, 'seats', [])[0].id).toBe(12);
    expect(flt.sortTours(tours, 'title')[0].id).toBe(5);
    expect(flt.sortTours(tours, 'date')[0].id).toBe(1);
    expect(flt.sortTours(tours, 'bogus')[0].id).toBe(1);
    expect(flt.sortTours(tours)).toHaveLength(tours.length);
    expect(tours).toEqual(copy);
    const sameDay = [{ ...tours[0], id: 90, time: '12:00' }, { ...tours[0], id: 91, time: '08:00' }];
    expect(flt.sortTours(sameDay, 'date')[0].id).toBe(91);
  });
  it('includes the Islamic Civilization Center tour in Tashkent', () => {
    const tour = tours.find((x) => x.id === 13);
    expect(tour.title.en).toMatch(/Islamic Civilization/);
    expect([tour.city, tour.category, tour.type]).toEqual(['tashkent', 'culture', 'tour']);
    expect(flt.filterTours(tours, { query: 'islamic' }).map((x) => x.id)).toEqual([13]);
    expect(cmp.tourCardHtml({ ...tour, position: '50% 85%' }, { bookings: [], lang: 'en' })).toContain('object-position:50% 85%');
    expect(cmp.tourCardHtml(tour, { bookings: [], lang: 'en' })).not.toContain('object-position');
  });
  it('lists unique values', () => {
    expect(flt.uniqueValues(tours, 'city')).toContain('tashkent');
    expect(new Set(flt.uniqueValues(tours, 'city')).size).toBe(flt.uniqueValues(tours, 'city').length);
  });
});

describe('pagination', () => {
  it('never shows more than 10 per page', () => expect(pg.PAGE_SIZE).toBeLessThanOrEqual(10));
  it('computes pages and slices', () => {
    expect(pg.totalPages(0)).toBe(1);
    expect(pg.totalPages(12)).toBe(2);
    expect(pg.clampPage('9', 12)).toBe(2);
    expect(pg.clampPage('x', 12)).toBe(1);
    const p = pg.paginate(tours, 2);
    expect(p).toMatchObject({ page: 2, pages: Math.ceil(tours.length / pg.PAGE_SIZE) });
    expect(p.items.map((x) => x.id)).toEqual(tours.slice(6, 12).map((x) => x.id));
    expect(pg.paginate(tours).items).toHaveLength(6);
  });
  it('builds compact page lists', () => {
    expect(pg.pageNumbers(1, 3)).toEqual([1, 2, 3]);
    expect(pg.pageNumbers(5, 10)).toEqual([1, '…', 4, 5, 6, '…', 10]);
    expect(pg.pageNumbers(1, 10)).toEqual([1, 2, '…', 10]);
  });
  it('renders navigation and reports clicks', () => {
    const box = document.createElement('div');
    const onChange = jest.fn();
    pg.renderPagination(box, { page: 1, pages: 3, onChange });
    expect(box.querySelector('[data-page="0"]').disabled).toBe(true);
    expect(box.querySelector('[aria-current="page"]').textContent).toBe('1');
    box.querySelector('[data-page="2"]').click();
    expect(onChange).toHaveBeenCalledWith(2);
    pg.renderPagination(box, { page: 3, pages: 3, onChange });
    expect(box.querySelector('[data-page="4"]').disabled).toBe(true);
    pg.renderPagination(box, { page: 1, pages: 1, onChange });
    expect(box.innerHTML).toBe('');
    pg.renderPagination(box, { page: 5, pages: 10, onChange });
    expect(box.querySelector('.pagination__item--gap')).not.toBeNull();
  });
});

describe('slider', () => {
  const build = () => {
    document.body.innerHTML = `<section class="slider"><div class="slider__slide"></div><div class="slider__slide"></div><div class="slider__slide"></div>
      <button class="slider__control slider__control--prev"></button><button class="slider__control slider__control--next"></button>
      <button class="slider__dot"></button><button class="slider__dot"></button><button class="slider__dot"></button></section>`;
    return document.querySelector('.slider');
  };
  const active = (root) => [...root.querySelectorAll('.slider__slide')].findIndex((s) => s.classList.contains('slider__slide--active'));
  it('shows, wraps and navigates', () => {
    const root = build();
    const s = new Slider(root, { autoplay: false });
    expect(active(root)).toBe(0);
    s.next();
    expect(active(root)).toBe(1);
    s.prev();
    s.prev();
    expect(active(root)).toBe(2);
    root.querySelector('.slider__control--next').click();
    expect(active(root)).toBe(0);
    root.querySelector('.slider__control--prev').click();
    expect(active(root)).toBe(2);
    root.querySelectorAll('.slider__dot')[1].click();
    expect(active(root)).toBe(1);
    expect(root.querySelectorAll('.slider__dot')[1].getAttribute('aria-current')).toBe('true');
    expect(root.querySelectorAll('.slider__slide')[0].getAttribute('aria-hidden')).toBe('true');
  });
  it('autoplays and pauses on hover/focus', () => {
    jest.useFakeTimers();
    const root = build();
    const s = new Slider(root, { interval: 1000 });
    jest.advanceTimersByTime(1000);
    expect(s.index).toBe(1);
    root.dispatchEvent(new Event('mouseenter'));
    jest.advanceTimersByTime(3000);
    expect(s.index).toBe(1);
    root.dispatchEvent(new Event('mouseleave'));
    jest.advanceTimersByTime(1000);
    expect(s.index).toBe(2);
    root.dispatchEvent(new Event('focusin'));
    jest.advanceTimersByTime(3000);
    expect(s.index).toBe(2);
    jest.useRealTimers();
  });
  it('respects reduced motion and empty sliders', () => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: true });
    const s = new Slider(build(), { interval: 10 });
    expect(s.timer).toBeNull();
    document.body.innerHTML = '<section class="slider"></section>';
    const manual = new Slider(document.querySelector('.slider'), { autoplay: false });
    manual.show(2);
    expect(manual.index).toBe(0);
    document.querySelector('.slider').dispatchEvent(new Event('mouseleave'));
    delete window.matchMedia;
    expect(manual.prefersReducedMotion()).toBe(false);
  });
});

describe('calendar', () => {
  it('builds Monday-first month grids', () => {
    const weeks = cal.buildMonthGrid(2027, 0); // 1 Jan 2027 is a Friday
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks[0][4]).toMatchObject({ iso: '2027-01-01', day: 1, inMonth: true });
    expect(weeks[0][0].inMonth).toBe(false);
    expect(cal.buildMonthGrid(2027, 1)).toHaveLength(4); // Feb 2027 starts Monday, 28 days
  });
  it('shifts months across years and groups by date', () => {
    expect(cal.shiftMonth({ year: 2027, month: 0 }, -1)).toEqual({ year: 2026, month: 11 });
    expect(cal.shiftMonth({ year: 2027, month: 11 }, 1)).toEqual({ year: 2028, month: 0 });
    expect(Object.keys(cal.groupByDate([tours[0], tours[0], tours[1]]))).toEqual(['2027-01-16', '2027-01-23']);
  });
  it('labels weekdays and months', () => {
    expect(cal.weekdayLabels('en')[0]).toMatch(/Mon/);
    expect(cal.weekdayLabels('ru')).toHaveLength(7);
    expect(cal.monthLabel(2027, 0, 'en')).toMatch(/January 2027/);
  });
  it('picks the initial month', () => {
    expect(cal.initialMonth([tours[3], tours[8]], new Date(2027, 0, 1))).toEqual({ year: 2027, month: 1 });
    expect(cal.initialMonth([tours[0]], new Date(2030, 0, 1))).toEqual({ year: 2027, month: 0 });
    expect(cal.initialMonth([], new Date(2026, 4, 3))).toEqual({ year: 2026, month: 4 });
  });
  it('renders the booked tours into the grid', () => {
    const box = document.createElement('div');
    cal.renderCalendar(box, { year: 2027, month: 0, tours: [tours[0]], lang: 'en', today: new Date(2027, 0, 10) });
    expect(box.querySelectorAll('.calendar__weekday')).toHaveLength(7);
    expect(box.querySelector('.calendar__day--booked .calendar__event').getAttribute('href')).toBe('tour.html?id=1');
    expect(box.querySelector('.calendar__day--today')).not.toBeNull();
    expect(box.querySelector('.calendar__day--muted')).not.toBeNull();
  });
});

describe('components', () => {
  const ctx = (extra = {}) => ({ bookings: [], userId: null, lang: 'en', ...extra });
  it('renders the seat meter in each state', () => {
    expect(cmp.seatsMeterHtml(tours[0], [])).toContain('6 of 20 seats left');
    expect(cmp.seatsMeterHtml(tours[0], [])).toContain('seats--ok');
    expect(cmp.seatsMeterHtml(tours[6], [])).toContain('seats--low');
    expect(cmp.seatsMeterHtml(tours[1], [])).toContain('Sold out');
    expect(cmp.seatsMeterHtml(tours[1], [])).toContain('seats--full');
  });
  it('renders cards with a registered badge', () => {
    const html = cmp.tourCardHtml(tours[2], ctx());
    expect(html).toContain('tour.html?id=3');
    expect(html).toContain('Khiva');
    expect(html).not.toContain('You are registered');
    const mine = cmp.tourCardHtml(tours[2], ctx({ userId: 'u1', bookings: [{ userId: 'u1', tourId: 3 }] }));
    expect(mine).toContain('You are registered');
    const box = document.createElement('div');
    cmp.renderTourCards(box, tours.slice(0, 3), ctx());
    expect(box.querySelectorAll('.card')).toHaveLength(3);
  });
  it('shows a date badge and rating on the card image', () => {
    const html = cmp.tourCardHtml(tours[0], ctx());
    expect(html).toContain('class="card__date"');
    expect(html).toContain('<strong>16</strong>');
    expect(html).toContain('★ 4.8');
  });
  it('collects unique photo credits and renders attribution links', () => {
    const credits = cmp.collectCredits(tours, [tours[0]], [{ no: 'credit' }]);
    expect(credits).toHaveLength(tours.length);
    const box = document.createElement('ul');
    cmp.renderCredits(box, credits);
    expect(box.querySelectorAll('li')).toHaveLength(tours.length);
    expect(box.querySelector('a').href).toContain('commons.wikimedia.org');
    expect(box.textContent).toMatch(/CC BY/);
  });
  it('renders stats', () => {
    const box = document.createElement('ul');
    cmp.renderStats(box, [{ key: 'guests', value: 48000 }]);
    expect(box.textContent).toContain('48,000+');
  });
});
