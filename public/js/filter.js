import { localize, t } from './i18n.js';
import { seatsLeft } from './bookings.js';
import { normalize } from './utils.js';

export const SORT_OPTIONS = ['date', 'priceAsc', 'priceDesc', 'rating', 'seats', 'title'];

export function searchText(tour) {
  return normalize([localize(tour.title), localize(tour.summary), t(`city.${tour.city}`), t(`cat.${tour.category}`)].join(' '));
}

export function matchesQuery(tour, query) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const text = searchText(tour);
  return words.every((word) => text.includes(word));
}

export function filterTours(tours, criteria = {}, bookings = []) {
  const { query = '', category = '', type = '', city = '', maxPrice = '', onlyAvailable = false } = criteria;
  const limit = maxPrice === '' ? Infinity : Number(maxPrice);
  return tours.filter((tour) => (
    matchesQuery(tour, query)
    && (!category || tour.category === category)
    && (!type || tour.type === type)
    && (!city || tour.city === city)
    && tour.price <= limit
    && (!onlyAvailable || seatsLeft(tour, bookings) > 0)
  ));
}

export function sortTours(tours, key = 'date', bookings = []) {
  const comparators = {
    date: (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    seats: (a, b) => seatsLeft(b, bookings) - seatsLeft(a, bookings),
    title: (a, b) => localize(a.title).localeCompare(localize(b.title)),
  };
  return [...tours].sort(comparators[key] || comparators.date);
}

export function uniqueValues(tours, field) {
  return [...new Set(tours.map((tour) => tour[field]))];
}
