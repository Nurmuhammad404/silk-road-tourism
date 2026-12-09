import { AppError } from './app-error.js';
import { readJson, writeJson } from './storage.js';

const BOOKINGS_KEY = 'tb.bookings';

export const getBookings = () => readJson(BOOKINGS_KEY, []);

/** Seats already taken = seats sold before + registrations made in this browser. */
export function seatsTaken(tour, bookings = getBookings()) {
  return Math.min(tour.capacity, tour.booked + bookings.filter((b) => b.tourId === tour.id).length);
}

export function seatsLeft(tour, bookings = getBookings()) {
  return Math.max(0, tour.capacity - seatsTaken(tour, bookings));
}

export const isSoldOut = (tour, bookings = getBookings()) => seatsLeft(tour, bookings) === 0;

export function seatPercent(tour, bookings = getBookings()) {
  return Math.round((seatsTaken(tour, bookings) / tour.capacity) * 100);
}

export function hasBooking(userId, tourId, bookings = getBookings()) {
  return bookings.some((b) => b.userId === userId && b.tourId === tourId);
}

export function bookTour(tour, userId) {
  if (!userId) throw new AppError('Login required', { code: 'auth' });
  const bookings = getBookings();
  if (hasBooking(userId, tour.id, bookings)) throw new AppError('Already booked', { code: 'already' });
  if (isSoldOut(tour, bookings)) throw new AppError('Sold out', { code: 'full' });
  const next = [...bookings, { userId, tourId: tour.id, createdAt: new Date().toISOString() }];
  writeJson(BOOKINGS_KEY, next);
  return next;
}

export function cancelBooking(tourId, userId) {
  const next = getBookings().filter((b) => !(b.userId === userId && b.tourId === tourId));
  writeJson(BOOKINGS_KEY, next);
  return next;
}

/** Tours the given user registered for, soonest first. */
export function getUserTours(userId, tours, bookings = getBookings()) {
  const ids = new Set(bookings.filter((b) => b.userId === userId).map((b) => b.tourId));
  return tours.filter((tour) => ids.has(tour.id)).sort((a, b) => a.date.localeCompare(b.date));
}
