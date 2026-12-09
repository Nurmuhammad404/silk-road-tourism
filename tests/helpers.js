const fs = require('fs');
const path = require('path');
const { setDictionary } = require('../public/js/i18n.js');

const PUBLIC = path.join(__dirname, '..', 'public');
const readData = (file) => JSON.parse(fs.readFileSync(path.join(PUBLIC, 'data', file), 'utf8'));

export const tours = readData('tours.json');
export const bureau = readData('bureau.json');
export const gallery = readData('gallery.json');
export const dictionary = (lang) => readData(`i18n/${lang}.json`);

export function useLang(lang = 'en') {
  setDictionary(lang, dictionary(lang));
}

/** fetch() stand-in that serves files from /public (so code runs against the real JSON). */
export function mockFetch() {
  global.fetch = jest.fn(async (url) => {
    const file = path.join(PUBLIC, url);
    if (!fs.existsSync(file)) return { ok: false, status: 404, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(file, 'utf8')) };
  });
  return global.fetch;
}

/** Loads one of the real HTML pages into jsdom. */
export function loadPage(name) {
  const html = fs.readFileSync(path.join(PUBLIC, `${name}.html`), 'utf8');
  const body = html.slice(html.indexOf('<body'), html.indexOf('</html>'));
  document.body.outerHTML = body;
  document.body.dataset.page = name;
}

export function resetEnv() {
  window.localStorage.clear();
  document.body.innerHTML = '';
  jest.restoreAllMocks();
}
