import { getDictionary } from './api.js';
import { readJson, writeJson } from './storage.js';

export const SUPPORTED_LANGS = ['en', 'ru', 'uz'];
export const DEFAULT_LANG = 'en';
const LANG_KEY = 'tb.lang';

let currentLang = DEFAULT_LANG;
let dictionary = {};

export function detectLang() {
  const stored = readJson(LANG_KEY);
  if (SUPPORTED_LANGS.includes(stored)) return stored;
  const browser = (window.navigator.language || '').slice(0, 2).toLowerCase();
  return SUPPORTED_LANGS.includes(browser) ? browser : DEFAULT_LANG;
}

export function getLang() {
  return currentLang;
}

export function setDictionary(lang, entries) {
  currentLang = lang;
  dictionary = entries;
}

/** Replaces {placeholders} in a translated string. */
export function t(key, vars = {}) {
  const template = dictionary[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? vars[name] : match));
}

/** Picks the current language from a {en, ru, uz} object. */
export function localize(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  return value[currentLang] ?? value[DEFAULT_LANG] ?? '';
}

/** Translates [data-i18n] text and [data-i18n-attr="attr:key;attr2:key2"] attributes. */
export function applyTranslations(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':');
      if (attr && key) el.setAttribute(attr.trim(), t(key.trim()));
    });
  });
}

export async function initI18n() {
  const lang = detectLang();
  setDictionary(lang, await getDictionary(lang));
  document.documentElement.lang = lang;
  applyTranslations(document);
  return lang;
}

export function setLang(lang, reload = () => window.location.reload()) {
  if (!SUPPORTED_LANGS.includes(lang)) return false;
  writeJson(LANG_KEY, lang);
  reload();
  return true;
}
