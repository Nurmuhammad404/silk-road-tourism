import { getTours } from '../api.js';
import { getCurrentUser } from '../auth.js';
import { getBookings } from '../bookings.js';
import { renderTourCards } from '../components.js';
import { handleError } from '../errors.js';
import { filterTours, SORT_OPTIONS, sortTours, uniqueValues } from '../filter.js';
import { getLang, t } from '../i18n.js';
import { paginate, renderPagination } from '../pagination.js';
import { buildQuery, currencyFor, debounce, parseQuery, toUsd } from '../utils.js';

export const getTrail = () => [{ label: t('nav.tours') }];

export const DEFAULT_STATE = { query: '', category: '', type: '', city: '', maxPrice: '', onlyAvailable: false, sort: 'date', page: 1 };

export function stateFromSearch(search) {
  const p = parseQuery(search);
  return {
    query: p.q || '',
    category: p.category || '',
    type: p.type || '',
    city: p.city || '',
    maxPrice: p.max || '',
    onlyAvailable: p.avail === '1',
    sort: SORT_OPTIONS.includes(p.sort) ? p.sort : DEFAULT_STATE.sort,
    page: Number.parseInt(p.page, 10) || 1,
  };
}

export function searchFromState(state) {
  return buildQuery({
    q: state.query,
    category: state.category,
    type: state.type,
    city: state.city,
    max: state.maxPrice,
    avail: state.onlyAvailable ? '1' : '',
    sort: state.sort === DEFAULT_STATE.sort ? '' : state.sort,
    page: state.page > 1 ? state.page : '',
  });
}

export function fillSelect(select, values, labelOf, selected) {
  const first = `<option value="">${t('tours.all')}</option>`;
  select.innerHTML = first + values.map((v) => `<option value="${v}">${labelOf(v)}</option>`).join('');
  select.value = selected;
}

export function readForm(form, page = 1) {
  const f = form.elements;
  return {
    query: f.q.value.trim(),
    category: f.category.value,
    type: f.type.value,
    city: f.city.value,
    maxPrice: f.maxPrice.value,
    onlyAvailable: f.onlyAvailable.checked,
    sort: f.sort.value,
    page,
  };
}

export function writeForm(form, state) {
  const f = form.elements;
  f.q.value = state.query;
  f.category.value = state.category;
  f.type.value = state.type;
  f.city.value = state.city;
  f.maxPrice.value = state.maxPrice;
  f.onlyAvailable.checked = state.onlyAvailable;
  f.sort.value = state.sort;
}

export function applyState(tours, state, bookings, lang = 'en') {
  // the max-price box is in the displayed currency (USD or UZS), data is in USD
  const maxPrice = state.maxPrice === '' ? '' : toUsd(Number(state.maxPrice), lang);
  const filtered = filterTours(tours, { ...state, maxPrice }, bookings);
  return { total: filtered.length, ...paginate(sortTours(filtered, state.sort, bookings), state.page) };
}

export async function init() {
  const form = document.getElementById('filters');
  const results = document.getElementById('results');
  const count = document.getElementById('count');
  const pager = document.getElementById('pagination');
  const user = getCurrentUser();
  const tours = await getTours();
  let state = stateFromSearch(window.location.search);

  fillSelect(form.elements.category, ['culture', 'nature', 'adventure', 'food', 'festival'], (v) => t(`cat.${v}`), state.category);
  fillSelect(form.elements.type, ['tour', 'event'], (v) => t(`type.${v}`), state.type);
  fillSelect(form.elements.city, uniqueValues(tours, 'city'), (v) => t(`city.${v}`), state.city);
  form.elements.sort.innerHTML = SORT_OPTIONS.map((key) => `<option value="${key}">${t(`sort.${key}`)}</option>`).join('');
  form.elements.maxPrice.step = currencyFor(getLang()) === 'UZS' ? 50000 : 5;
  writeForm(form, state);

  function render() {
    try {
      const bookings = getBookings();
      const view = applyState(tours, state, bookings, getLang());
      state = { ...state, page: view.page };
      window.history.replaceState(null, '', `${window.location.pathname}${searchFromState(state)}`);
      count.textContent = t('tours.results', { n: view.total });
      if (view.total === 0) results.innerHTML = `<p class="empty">${t('tours.empty')}</p>`;
      else renderTourCards(results, view.items, { bookings, userId: user && user.id, lang: getLang() });
      renderPagination(pager, { page: view.page, pages: view.pages, onChange: (page) => { state = { ...state, page }; render(); results.scrollIntoView?.({ block: 'start' }); } });
    } catch (error) {
      handleError(error, { container: results });
    }
  }

  const onInput = () => { state = readForm(form); render(); };
  form.addEventListener('input', debounce(onInput, 200));
  form.addEventListener('change', onInput);
  form.addEventListener('submit', (event) => { event.preventDefault(); onInput(); });
  document.getElementById('reset').addEventListener('click', () => { state = { ...DEFAULT_STATE }; writeForm(form, state); render(); });
  render();
}
