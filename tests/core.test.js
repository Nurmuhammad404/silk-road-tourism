import { AppError } from '../public/js/app-error.js';
import * as u from '../public/js/utils.js';
import { readJson, removeKey, writeJson } from '../public/js/storage.js';
import { cachedFetch, clearCache, fetchJson, getBureau, getDictionary, getGallery, getTourById, getTours } from '../public/js/api.js';
import { applyTranslations, detectLang, getLang, initI18n, localize, setDictionary, setLang, t } from '../public/js/i18n.js';
import { handleError, installGlobalHandlers, renderError, showToast, toUserMessage } from '../public/js/errors.js';
import { dictionary, mockFetch, resetEnv, useLang } from './helpers';

beforeEach(() => { resetEnv(); clearCache(); useLang('en'); });

describe('AppError', () => {
  it('keeps code, status and details', () => {
    const e = new AppError('x', { code: 'http', status: 500, details: { a: 1 } });
    expect(e).toBeInstanceOf(Error);
    expect([e.name, e.code, e.status, e.details]).toEqual(['AppError', 'http', 500, { a: 1 }]);
    expect(new AppError('y').code).toBe('generic');
  });
});

describe('utils', () => {
  it('escapes html', () => {
    expect(u.escapeHtml('<a href="x">&\'</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
    expect(u.escapeHtml(null)).toBe('');
  });
  it('pads and formats iso dates without timezone shift', () => {
    expect(u.pad2(5)).toBe('05');
    const d = new Date(2027, 0, 5);
    expect(u.toIsoDate(d)).toBe('2027-01-05');
    expect(u.parseIsoDate('2027-01-05').getDate()).toBe(5);
    expect(u.formatDate('2027-01-05', 'en')).toContain('2027');
    expect(u.formatDate('2027-01-05', 'ru')).toMatch(/2027/);
    expect(u.localeFor('xx')).toBe('en-GB');
    expect(u.localeFor('uz')).toBe('uz-Latn-UZ');
  });
  it('formats price, clamps and debounces', () => {
    expect(u.formatPrice(1200)).toBe('$1,200');
    expect(u.formatPrice(45, 'ru')).toBe('$45');
    expect(u.formatPrice(45, 'uz')).toBe("563 000 so'm");
    expect(u.convertPrice(45, 'uz')).toBe(563000);
    expect(u.convertPrice(45)).toBe(45);
    expect(u.currencyFor('uz')).toBe('UZS');
    expect(u.currencyFor('ru')).toBe('USD');
    expect(u.toUsd(125000, 'uz')).toBe(10);
    expect(u.toUsd(30, 'en')).toBe(30);
    expect(u.clamp(5, 1, 3)).toBe(3);
    expect(u.clamp(-5, 1, 3)).toBe(1);
    jest.useFakeTimers();
    const fn = jest.fn();
    const debounced = u.debounce(fn, 100);
    debounced('a');
    debounced('b');
    jest.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('b');
    jest.useRealTimers();
  });
  it('parses and builds query strings', () => {
    expect(u.parseQuery('?a=1&b=x%20y')).toEqual({ a: '1', b: 'x y' });
    expect(u.parseQuery()).toEqual({});
    expect(u.buildQuery({ a: 1, b: '', c: null, d: undefined, e: false, f: 'z z' })).toBe('?a=1&f=z+z');
    expect(u.buildQuery({})).toBe('');
  });
  it('normalizes text', () => {
    expect(u.normalize('  Éclair ÑANDÚ ')).toBe('eclair nandu');
    expect(u.normalize(undefined)).toBe('');
  });
});

describe('storage', () => {
  it('reads, writes and removes json safely', () => {
    expect(readJson('k', 'fb')).toBe('fb');
    expect(writeJson('k', { a: 1 })).toBe(true);
    expect(readJson('k')).toEqual({ a: 1 });
    removeKey('k');
    expect(readJson('k')).toBeNull();
    window.localStorage.setItem('bad', '{oops');
    expect(readJson('bad', 'fb')).toBe('fb');
  });
  it('survives a broken storage', () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => { throw new Error('nope'); });
    expect(writeJson('k', 1)).toBe(false);
    expect(() => removeKey('k')).not.toThrow();
  });
});

describe('api', () => {
  it('loads json resources through fetch', async () => {
    mockFetch();
    expect((await getTours()).length).toBeGreaterThanOrEqual(12);
    expect((await getGallery()).length).toBeGreaterThanOrEqual(12);
    expect((await getBureau()).slides.length).toBe(4);
    expect((await getDictionary('ru'))['nav.home']).toBe('Главная');
    expect((await getTourById('3')).id).toBe(3);
  });
  it('caches successful calls and forgets failures', async () => {
    const f = mockFetch();
    await getTours();
    await getTours();
    expect(f).toHaveBeenCalledTimes(1);
    global.fetch = jest.fn().mockRejectedValue(new Error('down'));
    await expect(cachedFetch('data/x.json')).rejects.toMatchObject({ code: 'network' });
    await expect(cachedFetch('data/x.json')).rejects.toMatchObject({ code: 'network' });
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });
  it('maps failures to AppError codes', async () => {
    mockFetch();
    await expect(fetchJson('data/missing.json')).rejects.toMatchObject({ code: 'notFound', status: 404 });
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });
    await expect(fetchJson('x')).rejects.toMatchObject({ code: 'http', status: 500 });
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => { throw new Error('bad'); } });
    await expect(fetchJson('x')).rejects.toMatchObject({ code: 'parse' });
    mockFetch();
    await expect(getTourById(999)).rejects.toMatchObject({ code: 'notFound' });
  });
});

describe('i18n', () => {
  it('translates with placeholders and falls back to the key', () => {
    expect(t('nav.home')).toBe('Home');
    expect(t('card.seats', { free: 3, total: 10 })).toBe('3 of 10 seats left');
    expect(t('missing.key')).toBe('missing.key');
    expect(t('card.seats', { free: 1 })).toContain('{total}');
  });
  it('localizes objects', () => {
    expect(localize({ en: 'a', ru: 'б' })).toBe('a');
    setDictionary('ru', dictionary('ru'));
    expect(getLang()).toBe('ru');
    expect(localize({ en: 'a', ru: 'б' })).toBe('б');
    expect(localize({ en: 'a' })).toBe('a');
    expect(localize({})).toBe('');
    expect(localize('plain')).toBe('plain');
    expect(localize(null)).toBe('');
  });
  it('detects language from storage, then browser, then default', () => {
    expect(detectLang()).toBe('en');
    jest.spyOn(window.navigator, 'language', 'get').mockReturnValue('uz-UZ');
    expect(detectLang()).toBe('uz');
    writeJson('tb.lang', 'ru');
    expect(detectLang()).toBe('ru');
    writeJson('tb.lang', 'xx');
    jest.spyOn(window.navigator, 'language', 'get').mockReturnValue('fr');
    expect(detectLang()).toBe('en');
  });
  it('applies translations to the DOM', () => {
    document.body.innerHTML = '<p data-i18n="nav.home"></p><input data-i18n-attr="placeholder:nav.menu;aria-label:nav.main">';
    applyTranslations();
    expect(document.querySelector('p').textContent).toBe('Home');
    expect(document.querySelector('input').getAttribute('placeholder')).toBe('Menu');
    expect(document.querySelector('input').getAttribute('aria-label')).toBe('Main navigation');
  });
  it('initialises from the dictionary API and switches language', async () => {
    mockFetch();
    writeJson('tb.lang', 'uz');
    expect(await initI18n()).toBe('uz');
    expect(document.documentElement.lang).toBe('uz');
    const reload = jest.fn();
    expect(setLang('ru', reload)).toBe(true);
    expect(reload).toHaveBeenCalled();
    expect(readJson('tb.lang')).toBe('ru');
    expect(setLang('xx', reload)).toBe(false);
  });
});

describe('errors', () => {
  beforeEach(() => { jest.spyOn(console, 'error').mockImplementation(() => {}); });
  it('maps errors to user messages', () => {
    expect(toUserMessage(new AppError('x', { code: 'network' }))).toBe(dictionary('en')['error.network']);
    expect(toUserMessage(new AppError('x', { code: 'full' }))).toBe(dictionary('en')['error.full']);
    expect(toUserMessage(new AppError('x', { code: 'weird' }))).toBe(dictionary('en')['error.generic']);
    expect(toUserMessage(new Error('boom'))).toBe(dictionary('en')['error.generic']);
  });
  it('shows toasts that expire', () => {
    jest.useFakeTimers();
    document.body.innerHTML = '<div id="toasts"></div>';
    const toast = showToast('hi', 'error');
    expect(toast.getAttribute('role')).toBe('alert');
    expect(document.querySelectorAll('.toast').length).toBe(1);
    jest.advanceTimersByTime(4100);
    expect(document.querySelectorAll('.toast').length).toBe(0);
    document.body.innerHTML = '';
    expect(showToast('x', 'info', { duration: 0 }).getAttribute('role')).toBe('status');
    jest.useRealTimers();
  });
  it('renders an error box with retry', () => {
    const box = document.createElement('div');
    const retry = jest.fn();
    renderError(box, '<b>oops</b>', retry);
    expect(box.innerHTML).toContain('&lt;b&gt;oops');
    box.querySelector('.error-box__retry').click();
    expect(retry).toHaveBeenCalled();
    renderError(box, 'no retry');
    expect(box.querySelector('.error-box__retry')).toBeNull();
  });
  it('handleError logs and routes to container or toast', () => {
    const box = document.createElement('div');
    expect(handleError(new AppError('x', { code: 'notFound' }), { container: box })).toBe(dictionary('en')['error.notFound']);
    expect(box.querySelector('.error-box')).not.toBeNull();
    document.body.innerHTML = '<div id="toasts"></div>';
    handleError(new Error('z'));
    expect(document.querySelector('.toast--error')).not.toBeNull();
    expect(console.error).toHaveBeenCalledTimes(2);
  });
  it('installs global handlers', () => {
    document.body.innerHTML = '<div id="toasts"></div>';
    const target = new EventTarget();
    installGlobalHandlers(target);
    const err = new Event('error');
    err.error = new Error('a');
    target.dispatchEvent(err);
    const plain = new Event('error');
    plain.message = 'msg';
    target.dispatchEvent(plain);
    const rej = new Event('unhandledrejection');
    rej.reason = new Error('b');
    target.dispatchEvent(rej);
    expect(document.querySelectorAll('.toast--error').length).toBe(3);
  });
});
