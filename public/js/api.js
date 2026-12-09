import { AppError } from './app-error.js';

const cache = new Map();

/** GET a JSON resource; every failure becomes an AppError with a code. */
export async function fetchJson(url) {
  let response;
  try {
    response = await fetch(url);
  } catch (cause) {
    throw new AppError(`Network error while loading ${url}`, { code: 'network', cause });
  }
  if (!response.ok) {
    const code = response.status === 404 ? 'notFound' : 'http';
    throw new AppError(`Request failed (${response.status}) for ${url}`, { code, status: response.status });
  }
  try {
    return await response.json();
  } catch (cause) {
    throw new AppError(`Invalid JSON in ${url}`, { code: 'parse', cause });
  }
}

/** Same as fetchJson, but remembers successful responses for the page lifetime. */
export function cachedFetch(url) {
  if (!cache.has(url)) {
    const promise = fetchJson(url).catch((error) => {
      cache.delete(url);
      throw error;
    });
    cache.set(url, promise);
  }
  return cache.get(url);
}

export function clearCache() {
  cache.clear();
}

export const getTours = () => cachedFetch('data/tours.json');
export const getGallery = () => cachedFetch('data/gallery.json');
export const getBureau = () => cachedFetch('data/bureau.json');
export const getDictionary = (lang) => cachedFetch(`data/i18n/${lang}.json`);

export async function getTourById(id) {
  const tours = await getTours();
  const tour = tours.find((item) => String(item.id) === String(id));
  if (!tour) throw new AppError(`Tour ${id} not found`, { code: 'notFound', status: 404 });
  return tour;
}
