import { handleError, installGlobalHandlers } from './errors.js';
import { initI18n } from './i18n.js';
import { initLayout } from './layout.js';

export const PAGE_LOADERS = {
  home: () => import('./pages/home.js'),
  about: () => import('./pages/about.js'),
  tours: () => import('./pages/tours.js'),
  tour: () => import('./pages/tour.js'),
  gallery: () => import('./pages/gallery.js'),
  calendar: () => import('./pages/calendar.js'),
  contacts: () => import('./pages/contacts.js'),
  auth: () => import('./pages/auth.js'),
};

/** Loads language, page module and shared layout; any failure ends up in the error box. */
export async function bootstrap(page = document.body.dataset.page, loaders = PAGE_LOADERS) {
  const main = document.getElementById('main');
  try {
    await initI18n();
    const pageModule = await loaders[page]();
    await initLayout({ page, trail: pageModule.getTrail() });
    await pageModule.init();
  } catch (error) {
    handleError(error, { container: main, onRetry: () => window.location.reload() });
  }
}

if (document.body && document.body.dataset.page) {
  installGlobalHandlers();
  bootstrap();
}
