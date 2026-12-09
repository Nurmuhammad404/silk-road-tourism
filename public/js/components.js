import { localize, t } from './i18n.js';
import { hasBooking, seatPercent, seatsLeft, seatsTaken } from './bookings.js';
import { escapeHtml, formatDate, formatPrice, parseIsoDate } from './utils.js';

export function seatsMeterHtml(tour, bookings) {
  const free = seatsLeft(tour, bookings);
  const taken = seatsTaken(tour, bookings);
  const percent = seatPercent(tour, bookings);
  const level = free === 0 ? 'full' : percent >= 75 ? 'low' : 'ok';
  const label = free === 0 ? t('card.soldOut') : t('card.seats', { free, total: tour.capacity });
  return `<div class="seats seats--${level}">
    <p class="seats__label">${escapeHtml(label)}</p>
    <div class="seats__bar" role="img" aria-label="${escapeHtml(t('card.seatsAria', { taken, free, total: tour.capacity }))}"><span class="seats__fill" style="width:${percent}%"></span></div>
  </div>`;
}

export function tourCardHtml(tour, { bookings, userId = null, lang }) {
  const title = escapeHtml(localize(tour.title));
  const booked = userId && hasBooking(userId, tour.id, bookings);
  return `<article class="card">
    <a class="card__media" href="tour.html?id=${tour.id}" tabindex="-1" aria-hidden="true"><img class="card__image" src="${escapeHtml(tour.image)}" alt="" width="800" height="520" loading="lazy"${tour.position ? ` style="object-position:${escapeHtml(tour.position)}"` : ''}>
      <span class="card__date" aria-hidden="true"><strong>${parseIsoDate(tour.date).getDate()}</strong>${escapeHtml(formatDate(tour.date, lang, { month: 'short' }))}</span>
      <span class="card__rating" aria-hidden="true">★ ${tour.rating}</span></a>
    <div class="card__body">
      <p class="card__meta"><span class="badge badge--${tour.type}">${escapeHtml(t(`type.${tour.type}`))}</span> <span class="badge">${escapeHtml(t(`cat.${tour.category}`))}</span></p>
      <h3 class="card__title"><a class="card__link" href="tour.html?id=${tour.id}">${title}</a></h3>
      <p class="card__info"><time datetime="${tour.date}">${escapeHtml(formatDate(tour.date, lang))}</time>, ${escapeHtml(tour.time)} · ${escapeHtml(t(`city.${tour.city}`))} · ${escapeHtml(t('card.hours', { n: tour.durationHours }))}</p>
      <p class="card__summary">${escapeHtml(localize(tour.summary))}</p>
      ${seatsMeterHtml(tour, bookings)}
      <div class="card__footer">
        <p class="card__price">${formatPrice(tour.price, lang)} <span class="card__per">${escapeHtml(t('card.perPerson'))}</span></p>
        ${booked ? `<span class="badge badge--success">${escapeHtml(t('card.booked'))}</span>` : ''}
        <a class="button button--small" href="tour.html?id=${tour.id}">${escapeHtml(t('card.details'))}</a>
      </div>
    </div>
  </article>`;
}

export function renderTourCards(container, tours, context) {
  container.innerHTML = tours.map((tour) => tourCardHtml(tour, context)).join('');
}

export function renderStats(container, stats) {
  container.innerHTML = stats.map((stat) => `<li class="stats__item"><strong class="stats__value">${stat.value.toLocaleString('en-US')}+</strong><span class="stats__label">${escapeHtml(t(`stats.${stat.key}`))}</span></li>`).join('');
}

/** Unique photo credits (Wikimedia Commons attribution) from any list of items with a `credit`. */
export function collectCredits(...lists) {
  const seen = new Map();
  lists.flat().forEach((item) => {
    if (item.credit && !seen.has(item.credit.source)) seen.set(item.credit.source, item.credit);
  });
  return [...seen.values()];
}

export function renderCredits(container, credits) {
  container.innerHTML = credits.map((c) => `<li class="credits__item"><a class="credits__link" href="${escapeHtml(c.source)}" target="_blank" rel="noopener noreferrer">${escapeHtml(decodeURIComponent(c.source.split('File:').pop()).replace(/_/g, ' '))}</a> — ${escapeHtml(c.author)}, ${escapeHtml(c.license)}</li>`).join('');
}
