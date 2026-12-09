import { getTours } from '../api.js';
import { getCurrentUser } from '../auth.js';
import { cancelBooking, getBookings, getUserTours } from '../bookings.js';
import { initialMonth, renderCalendar, shiftMonth, monthLabel } from '../calendar.js';
import { showToast } from '../errors.js';
import { getLang, localize, t } from '../i18n.js';
import { escapeHtml, formatDate } from '../utils.js';

export const getTrail = () => [{ label: t('nav.calendar') }];

export function upcomingListHtml(tours, lang) {
  if (!tours.length) return `<p class="empty">${escapeHtml(t('cal.none'))} <a href="tours.html">${escapeHtml(t('cal.browse'))}</a></p>`;
  return `<ul class="agenda">${tours.map((tour) => `<li class="agenda__item">
    <time class="agenda__date" datetime="${tour.date}">${escapeHtml(formatDate(tour.date, lang))}, ${escapeHtml(tour.time)}</time>
    <a class="agenda__title" href="tour.html?id=${tour.id}">${escapeHtml(localize(tour.title))}</a>
    <span class="agenda__city">${escapeHtml(t(`city.${tour.city}`))}</span>
    <button class="button button--small button--danger" type="button" data-cancel="${tour.id}">${escapeHtml(t('tour.cancel'))}</button>
  </li>`).join('')}</ul>`;
}

export async function init() {
  const user = getCurrentUser();
  const root = document.getElementById('calendar');
  const agenda = document.getElementById('agenda');
  const label = document.getElementById('month-label');
  if (!user) {
    root.innerHTML = `<p class="empty">${escapeHtml(t('cal.loginNeeded'))} <a href="auth.html?next=calendar.html">${escapeHtml(t('nav.login'))}</a></p>`;
    return;
  }
  const allTours = await getTours();
  const lang = getLang();
  let mine = getUserTours(user.id, allTours);
  let view = initialMonth(mine);

  function render() {
    mine = getUserTours(user.id, allTours, getBookings());
    renderCalendar(root, { ...view, tours: mine, lang });
    label.textContent = monthLabel(view.year, view.month, lang);
    agenda.innerHTML = upcomingListHtml(mine, lang);
  }

  document.getElementById('prev-month').addEventListener('click', () => { view = shiftMonth(view, -1); render(); });
  document.getElementById('next-month').addEventListener('click', () => { view = shiftMonth(view, 1); render(); });
  agenda.addEventListener('click', (event) => {
    const button = event.target.closest('[data-cancel]');
    if (!button) return;
    cancelBooking(Number(button.dataset.cancel), user.id);
    showToast(t('toast.cancelled'), 'info');
    render();
  });
  render();
}
