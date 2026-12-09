import { applyTranslations, t } from './i18n.js';
import { clamp } from './utils.js';

export const PAGE_SIZE = 6; // the brief allows at most 10 items per page

export const totalPages = (count, size = PAGE_SIZE) => Math.max(1, Math.ceil(count / size));

export const clampPage = (page, count, size = PAGE_SIZE) => clamp(Number.parseInt(page, 10) || 1, 1, totalPages(count, size));

export function paginate(items, page = 1, size = PAGE_SIZE) {
  const current = clampPage(page, items.length, size);
  return {
    page: current,
    pages: totalPages(items.length, size),
    items: items.slice((current - 1) * size, current * size),
  };
}

/** Page numbers to show: always first/last, a window around the current page, '…' for gaps. */
export function pageNumbers(current, total, radius = 1) {
  const numbers = [];
  for (let n = 1; n <= total; n += 1) {
    if (n === 1 || n === total || Math.abs(n - current) <= radius) numbers.push(n);
    else if (numbers[numbers.length - 1] !== '…') numbers.push('…');
  }
  return numbers;
}

export function renderPagination(container, { page, pages, onChange }) {
  if (pages <= 1) {
    container.innerHTML = '';
    return;
  }
  const items = pageNumbers(page, pages).map((n) => (n === '…'
    ? '<li class="pagination__item pagination__item--gap" aria-hidden="true">…</li>'
    : `<li class="pagination__item"><button class="pagination__button${n === page ? ' pagination__button--active' : ''}" type="button" data-page="${n}" aria-label="${t('page.goTo', { n })}"${n === page ? ' aria-current="page"' : ''}>${n}</button></li>`)).join('');
  container.innerHTML = `<nav class="pagination" aria-label="${t('page.label')}"><ul class="pagination__list">
    <li class="pagination__item"><button class="pagination__button" type="button" data-page="${page - 1}"${page === 1 ? ' disabled' : ''}>${t('page.prev')}</button></li>
    ${items}
    <li class="pagination__item"><button class="pagination__button" type="button" data-page="${page + 1}"${page === pages ? ' disabled' : ''}>${t('page.next')}</button></li>
  </ul></nav>`;
  applyTranslations(container);
  container.querySelectorAll('[data-page]').forEach((button) => {
    button.addEventListener('click', () => onChange(Number(button.dataset.page)));
  });
}
