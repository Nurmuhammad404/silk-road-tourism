import { escapeHtml, formatDate, localeFor, pad2, toIsoDate } from './utils.js';
import { localize } from './i18n.js';

/** Weeks (arrays of 7 day cells) for a month; week starts on Monday. */
export function buildMonthGrid(year, month) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const total = Math.ceil((offset + daysInMonth) / 7) * 7;
  const weeks = [];
  for (let i = 0; i < total; i += 1) {
    const date = new Date(year, month, 1 - offset + i);
    if (i % 7 === 0) weeks.push([]);
    weeks[weeks.length - 1].push({ iso: toIsoDate(date), day: date.getDate(), inMonth: date.getMonth() === month });
  }
  return weeks;
}

export function shiftMonth({ year, month }, delta) {
  const date = new Date(year, month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function groupByDate(tours) {
  return tours.reduce((map, tour) => {
    (map[tour.date] = map[tour.date] || []).push(tour);
    return map;
  }, {});
}

export function weekdayLabels(lang) {
  const formatter = new Intl.DateTimeFormat(localeFor(lang), { weekday: 'short' });
  return Array.from({ length: 7 }, (_, i) => formatter.format(new Date(2024, 0, 1 + i))); // 1 Jan 2024 is a Monday
}

export function monthLabel(year, month, lang) {
  return formatDate(`${year}-${pad2(month + 1)}-01`, lang, { month: 'long', year: 'numeric' });
}

/** Month shown first: the soonest registration on/after today, otherwise the current month. */
export function initialMonth(tours, today = new Date()) {
  const todayIso = toIsoDate(today);
  const next = tours.find((tour) => tour.date >= todayIso) || tours[0];
  const [year, month] = next ? next.date.split('-').map(Number) : [today.getFullYear(), today.getMonth() + 1];
  return { year, month: month - 1 };
}

/** Renders the month table into `container`. */
export function renderCalendar(container, { year, month, tours, lang, today = new Date() }) {
  const events = groupByDate(tours);
  const todayIso = toIsoDate(today);
  const head = weekdayLabels(lang).map((d) => `<th class="calendar__weekday" scope="col">${escapeHtml(d)}</th>`).join('');
  const rows = buildMonthGrid(year, month).map((week) => `<tr>${week.map((cell) => {
    const items = events[cell.iso] || [];
    const classes = ['calendar__day'];
    if (!cell.inMonth) classes.push('calendar__day--muted');
    if (cell.iso === todayIso) classes.push('calendar__day--today');
    if (items.length) classes.push('calendar__day--booked');
    const links = items.map((tour) => `<a class="calendar__event" href="tour.html?id=${tour.id}" title="${escapeHtml(localize(tour.title))}">${escapeHtml(tour.time)} ${escapeHtml(localize(tour.title))}</a>`).join('');
    return `<td class="${classes.join(' ')}"><span class="calendar__number">${cell.day}</span>${links}</td>`;
  }).join('')}</tr>`).join('');
  container.innerHTML = `<table class="calendar__table"><caption class="calendar__caption">${escapeHtml(monthLabel(year, month, lang))}</caption><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
}
