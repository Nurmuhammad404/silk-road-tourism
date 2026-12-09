import { getBureau } from './api.js';
import { getCurrentUser, logout } from './auth.js';
import { applyTranslations, getLang, localize, setLang, SUPPORTED_LANGS, t } from './i18n.js';
import { Slider } from './slider.js';
import { escapeHtml } from './utils.js';

export const MENU = [
  { key: 'nav.home', href: 'index.html', page: 'home' },
  { key: 'nav.about', href: 'about.html', page: 'about', children: [
    { key: 'nav.bureau', href: 'about.html' },
    { key: 'nav.contacts', href: 'contacts.html' },
  ] },
  { key: 'nav.tours', href: 'tours.html', page: 'tours', children: [
    { key: 'nav.allTours', href: 'tours.html' },
    { key: 'nav.cultureTours', href: 'tours.html?category=culture' },
    { key: 'nav.natureTours', href: 'tours.html?category=adventure' },
    { key: 'nav.events', href: 'tours.html?type=event' },
  ] },
  { key: 'nav.gallery', href: 'gallery.html', page: 'gallery' },
  { key: 'nav.calendar', href: 'calendar.html', page: 'calendar' },
];

const LANG_NAMES = { en: 'EN', ru: 'RU', uz: 'UZ' };

export function menuHtml(activePage) {
  return MENU.map((item) => {
    const current = item.page === activePage ? ' aria-current="page"' : '';
    const sub = item.children
      ? `<ul class="nav__submenu">${item.children.map((c) => `<li class="nav__subitem"><a class="nav__sublink" href="${c.href}">${escapeHtml(t(c.key))}</a></li>`).join('')}</ul>`
      : '';
    return `<li class="nav__item${item.children ? ' nav__item--has-sub' : ''}"><a class="nav__link${item.page === activePage ? ' nav__link--active' : ''}" href="${item.href}"${current}>${escapeHtml(t(item.key))}</a>${sub}</li>`;
  }).join('');
}

export function accountHtml(user) {
  return user
    ? `<li class="nav__item nav__item--account"><span class="nav__user">${escapeHtml(user.username)}</span></li><li class="nav__item"><button class="nav__link nav__link--button" type="button" data-action="logout">${escapeHtml(t('nav.logout'))}</button></li>`
    : `<li class="nav__item"><a class="nav__link" href="auth.html">${escapeHtml(t('nav.login'))}</a></li>`;
}

export function languageSwitchHtml() {
  const current = getLang();
  return `<label class="lang"><span class="lang__label">${escapeHtml(t('nav.language'))}</span><select class="lang__select" data-action="lang">${SUPPORTED_LANGS.map((l) => `<option value="${l}"${l === current ? ' selected' : ''}>${LANG_NAMES[l]}</option>`).join('')}</select></label>`;
}

export function sliderHtml(slides) {
  const items = slides.map((s, i) => `<figure class="slider__slide" aria-label="${i + 1} / ${slides.length}"><img class="slider__image" src="${escapeHtml(s.image)}" alt="" width="1600" height="420"${i ? ' loading="lazy"' : ''}${s.position ? ` style="object-position:${escapeHtml(s.position)}"` : ''}><figcaption class="slider__caption"><span class="slider__title">${escapeHtml(localize(s.title))}</span><span class="slider__text">${escapeHtml(localize(s.text))}</span></figcaption></figure>`).join('');
  const dots = slides.map((_, i) => `<button class="slider__dot" type="button" aria-label="${escapeHtml(t('slider.goTo', { n: i + 1 }))}"></button>`).join('');
  return `<section class="slider" aria-roledescription="carousel" aria-label="${escapeHtml(t('site.name'))}">
    <div class="slider__track">${items}</div>
    <button class="slider__control slider__control--prev" type="button" aria-label="${escapeHtml(t('slider.prev'))}">‹</button>
    <button class="slider__control slider__control--next" type="button" aria-label="${escapeHtml(t('slider.next'))}">›</button>
    <div class="slider__dots">${dots}</div>
  </section>`;
}

export function renderHeader(header, { page, user, slides }) {
  header.innerHTML = `<a class="skip-link" href="#main">${escapeHtml(t('nav.skip'))}</a>
    <div class="header__bar">
      <a class="header__brand" href="index.html"><img class="header__logo" src="img/logo.svg" alt="" width="36" height="36"><span class="header__name">${escapeHtml(t('site.name'))}</span></a>
      <button class="header__toggle" type="button" aria-expanded="false" aria-controls="main-nav">${escapeHtml(t('nav.menu'))}</button>
      <nav class="nav" id="main-nav" aria-label="${escapeHtml(t('nav.main'))}">
        <ul class="nav__list">${menuHtml(page)}${accountHtml(user)}</ul>
        ${languageSwitchHtml()}
      </nav>
    </div>
    ${slides.length ? sliderHtml(slides) : ''}`;
}

export function renderBreadcrumbs(container, trail) {
  const items = [{ label: t('crumb.home'), href: 'index.html' }, ...trail];
  container.setAttribute('aria-label', t('crumb.label'));
  container.innerHTML = `<ol class="breadcrumbs__list">${items.map((item, i) => (i === items.length - 1
    ? `<li class="breadcrumbs__item" aria-current="page">${escapeHtml(item.label)}</li>`
    : `<li class="breadcrumbs__item"><a class="breadcrumbs__link" href="${item.href}">${escapeHtml(item.label)}</a></li>`)).join('')}</ol>`;
}

export function bindHeader(header, { onLogout = () => window.location.reload() } = {}) {
  const toggle = header.querySelector('.header__toggle');
  const nav = header.querySelector('.nav');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('nav--open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  header.querySelectorAll('.nav__item--has-sub > .nav__link').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (!window.matchMedia || !window.matchMedia('(max-width: 900px)').matches) return;
      const item = link.parentElement;
      if (!item.classList.contains('nav__item--open')) {
        event.preventDefault();
        item.classList.add('nav__item--open');
      }
    });
  });
  header.querySelector('[data-action="lang"]').addEventListener('change', (event) => setLang(event.target.value));
  const logoutButton = header.querySelector('[data-action="logout"]');
  if (logoutButton) logoutButton.addEventListener('click', () => { logout(); onLogout(); });
}

export function renderFooter(footer) {
  footer.innerHTML = `<p class="footer__text">${escapeHtml(t('footer.rights'))}</p>`;
}

/** Builds header (with slider), breadcrumbs and footer around the page content. */
export async function initLayout({ page, trail = [] }) {
  const header = document.getElementById('site-header');
  const crumbs = document.getElementById('breadcrumbs');
  const footer = document.getElementById('site-footer');
  let slides = [];
  try {
    slides = (await getBureau()).slides;
  } catch {
    slides = []; // the page stays usable without the banner
  }
  renderHeader(header, { page, user: getCurrentUser(), slides });
  bindHeader(header);
  const slider = header.querySelector('.slider');
  if (slider) new Slider(slider);
  renderBreadcrumbs(crumbs, trail);
  renderFooter(footer);
  applyTranslations(document);
}
