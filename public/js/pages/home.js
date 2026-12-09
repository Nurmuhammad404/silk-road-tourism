import { getBureau, getTours } from '../api.js';
import { getCurrentUser } from '../auth.js';
import { getBookings, isSoldOut } from '../bookings.js';
import { renderStats, renderTourCards } from '../components.js';
import { getLang, t } from '../i18n.js';
import { buildQuery } from '../utils.js';

export const getTrail = () => [];

export function featuredTours(tours, bookings, count = 3) {
  return [...tours]
    .filter((tour) => !isSoldOut(tour, bookings))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, count);
}

export function bindSearch(form, navigate = (url) => window.location.assign(url)) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    navigate(`tours.html${buildQuery({ q: form.elements.q.value.trim() })}`);
  });
}

export async function init() {
  bindSearch(document.getElementById('search-form'));
  const [tours, bureau] = await Promise.all([getTours(), getBureau()]);
  const user = getCurrentUser();
  const bookings = getBookings();
  renderTourCards(document.getElementById('featured'), featuredTours(tours, bookings), { bookings, userId: user && user.id, lang: getLang() });
  renderStats(document.getElementById('stats'), bureau.stats);
  document.title = t('site.name');
}
