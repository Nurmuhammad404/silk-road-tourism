import { getBureau } from '../api.js';
import { localize, t } from '../i18n.js';
import { showToast } from '../errors.js';
import { escapeHtml } from '../utils.js';

export const getTrail = () => [{ label: t('nav.about'), href: 'about.html' }, { label: t('nav.contacts') }];

export function buildMapUrl({ lat, lng }, delta = 0.01) {
  const bbox = [lng - delta, lat - delta / 2, lng + delta, lat + delta / 2].map((n) => n.toFixed(4)).join('%2C');
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
}

export function contactsHtml(bureau) {
  return `<dl class="contact-list">
    <div class="contact-list__row"><dt>${escapeHtml(t('contacts.address'))}</dt><dd>${escapeHtml(localize(bureau.address))}</dd></div>
    <div class="contact-list__row"><dt>${escapeHtml(t('contacts.phone'))}</dt><dd><a href="tel:${escapeHtml(bureau.phone.replace(/\s/g, ''))}">${escapeHtml(bureau.phone)}</a></dd></div>
    <div class="contact-list__row"><dt>${escapeHtml(t('contacts.email'))}</dt><dd><a href="mailto:${escapeHtml(bureau.email)}">${escapeHtml(bureau.email)}</a></dd></div>
    <div class="contact-list__row"><dt>${escapeHtml(t('contacts.hours'))}</dt><dd>${escapeHtml(localize(bureau.hours))}</dd></div>
  </dl>`;
}

export function bindContactForm(form) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    showToast(t('contacts.sent'), 'success');
    form.reset();
  });
}

export async function init() {
  const bureau = await getBureau();
  document.getElementById('contact-details').innerHTML = contactsHtml(bureau);
  const map = document.getElementById('map');
  map.src = buildMapUrl(bureau.coordinates);
  map.title = t('contacts.map');
  bindContactForm(document.getElementById('contact-form'));
}
