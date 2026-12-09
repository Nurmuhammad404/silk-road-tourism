const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const LOCALES = { en: 'en-GB', ru: 'ru-RU', uz: 'uz-Latn-UZ' };

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

export function pad2(n) {
  return String(n).padStart(2, '0');
}

/** Local-time yyyy-mm-dd (never shifted by timezone, unlike toISOString). */
export function toIsoDate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseIsoDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function localeFor(lang) {
  return LOCALES[lang] || LOCALES.en;
}

export function formatDate(iso, lang = 'en', options = { day: 'numeric', month: 'long', year: 'numeric' }) {
  return new Intl.DateTimeFormat(localeFor(lang), options).format(parseIsoDate(iso));
}

/** Fixed demo exchange rate (prices in the data are stored in USD). */
export const UZS_PER_USD = 12500;

export const currencyFor = (lang) => (lang === 'uz' ? 'UZS' : 'USD');

/** USD -> price in the currency used by the language (UZS rounded to 1 000 so'm). */
export function convertPrice(usd, lang = 'en') {
  return currencyFor(lang) === 'UZS' ? Math.round((usd * UZS_PER_USD) / 1000) * 1000 : usd;
}

/** Price typed/shown in the language's currency -> USD. */
export function toUsd(amount, lang = 'en') {
  return currencyFor(lang) === 'UZS' ? amount / UZS_PER_USD : amount;
}

export function formatPrice(usd, lang = 'en') {
  const value = convertPrice(Number(usd), lang);
  return currencyFor(lang) === 'UZS'
    ? `${value.toLocaleString('en-US').replace(/,/g, ' ')} so'm`
    : `$${value.toLocaleString('en-US')}`;
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function debounce(fn, delay = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/** Parses "?a=1&b=2" into a plain object. */
export function parseQuery(search = '') {
  return Object.fromEntries(new URLSearchParams(search));
}

/** Builds "?a=1" from an object, skipping empty values. */
export function buildQuery(params) {
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined && value !== false) usp.set(key, value);
  });
  const query = usp.toString();
  return query ? `?${query}` : '';
}

/** Lower-cases and strips diacritics for forgiving search. */
export function normalize(text) {
  return String(text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
