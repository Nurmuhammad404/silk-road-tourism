import { getTourById } from '../api.js';
import { getCurrentUser } from '../auth.js';
import { bookTour, cancelBooking, getBookings, hasBooking, isSoldOut, seatsLeft, seatsTaken } from '../bookings.js';
import { seatsMeterHtml } from '../components.js';
import { handleError, renderError, showToast, toUserMessage } from '../errors.js';
import { getLang, localize, t } from '../i18n.js';
import { renderBreadcrumbs } from '../layout.js';
import { escapeHtml, formatDate, formatPrice, parseQuery } from '../utils.js';

export const getTrail = () => [{ label: t('nav.tours'), href: 'tours.html' }, { label: '…' }];

export function actionHtml(tour, user, bookings) {
  if (!user) return `<a class="button" href="auth.html?next=${encodeURIComponent(`tour.html?id=${tour.id}`)}">${escapeHtml(t('tour.loginToRegister'))}</a>`;
  if (hasBooking(user.id, tour.id, bookings)) return `<button class="button button--danger" type="button" data-action="cancel">${escapeHtml(t('tour.cancel'))}</button>`;
  if (isSoldOut(tour, bookings)) return `<button class="button" type="button" disabled>${escapeHtml(t('card.soldOut'))}</button>`;
  return `<button class="button" type="button" data-action="book">${escapeHtml(t('tour.register'))}</button>`;
}

export function tourDetailHtml(tour, user, bookings, lang) {
  const schedule = tour.schedule.map(([time, stop]) => `<li class="timeline__item"><time class="timeline__time">${escapeHtml(time)}</time><span class="timeline__text">${escapeHtml(t(`stop.${stop}`))}</span></li>`).join('');
  const included = tour.included.map((key) => `<li class="checklist__item">${escapeHtml(t(`inc.${key}`))}</li>`).join('');
  return `<article class="tour">
    <header class="tour__hero">
      <img class="tour__image" src="${escapeHtml(tour.image)}" alt="" width="1200" height="780"${tour.position ? ` style="object-position:${escapeHtml(tour.position)}"` : ''}>
      <div class="tour__hero-text">
        <p class="tour__meta"><span class="badge badge--${tour.type}">${escapeHtml(t(`type.${tour.type}`))}</span> <span class="badge">${escapeHtml(t(`cat.${tour.category}`))}</span></p>
        <h1 class="tour__title">${escapeHtml(localize(tour.title))}</h1>
      </div>
    </header>
    <div class="tour__main">
      <p class="tour__summary">${escapeHtml(localize(tour.summary))}</p>
      <dl class="facts">
        <div class="facts__row"><dt>${escapeHtml(t('tour.when'))}</dt><dd><time datetime="${tour.date}">${escapeHtml(formatDate(tour.date, lang))}</time>, ${escapeHtml(tour.time)}</dd></div>
        <div class="facts__row"><dt>${escapeHtml(t('tour.where'))}</dt><dd>${escapeHtml(t(`city.${tour.city}`))}</dd></div>
        <div class="facts__row"><dt>${escapeHtml(t('tour.duration'))}</dt><dd>${escapeHtml(t('card.hours', { n: tour.durationHours }))}</dd></div>
        <div class="facts__row"><dt>${escapeHtml(t('tour.price'))}</dt><dd>${formatPrice(tour.price, lang)} ${escapeHtml(t('card.perPerson'))}</dd></div>
        <div class="facts__row"><dt>${escapeHtml(t('tour.rating'))}</dt><dd>★ ${tour.rating}</dd></div>
      </dl>
      <h2 class="tour__heading">${escapeHtml(t('tour.schedule'))}</h2>
      <ol class="timeline">${schedule}</ol>
      <h2 class="tour__heading">${escapeHtml(t('tour.included'))}</h2>
      <ul class="checklist">${included}</ul>
    </div>
    <aside class="tour__aside" aria-labelledby="seats-title">
      <h2 class="tour__heading" id="seats-title">${escapeHtml(t('tour.seatsTitle'))}</h2>
      ${seatsMeterHtml(tour, bookings)}
      <ul class="seat-facts">
        <li>${escapeHtml(t('tour.total'))}: <strong>${tour.capacity}</strong></li>
        <li>${escapeHtml(t('tour.taken'))}: <strong>${seatsTaken(tour, bookings)}</strong></li>
        <li>${escapeHtml(t('tour.free'))}: <strong>${seatsLeft(tour, bookings)}</strong></li>
      </ul>
      <div class="tour__action">${actionHtml(tour, user, bookings)}</div>
      <p class="tour__note">${escapeHtml(t('tour.freeCancel'))}</p>
    </aside>
  </article>`;
}

export async function init() {
  const container = document.getElementById('tour');
  const { id } = parseQuery(window.location.search);
  let tour;
  try {
    tour = await getTourById(id);
  } catch (error) {
    renderError(container, error.code === 'notFound' ? t('tour.notFound') : toUserMessage(error), error.code === 'notFound' ? null : () => window.location.reload());
    return;
  }
  const user = getCurrentUser();
  renderBreadcrumbs(document.getElementById('breadcrumbs'), [{ label: t('nav.tours'), href: 'tours.html' }, { label: localize(tour.title) }]);
  document.title = `${localize(tour.title)} – ${t('site.name')}`;

  const render = () => { container.innerHTML = tourDetailHtml(tour, user, getBookings(), getLang()); };
  render();
  container.addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    try {
      if (action === 'book') {
        bookTour(tour, user && user.id);
        showToast(t('toast.booked'), 'success');
      } else if (action === 'cancel') {
        cancelBooking(tour.id, user.id);
        showToast(t('toast.cancelled'), 'info');
      }
      render();
    } catch (error) {
      handleError(error);
      render();
    }
  });
}
