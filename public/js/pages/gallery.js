import { getGallery } from '../api.js';
import { localize, t } from '../i18n.js';
import { escapeHtml } from '../utils.js';

export const getTrail = () => [{ label: t('nav.gallery') }];

export function galleryItemHtml(photo) {
  const caption = localize(photo.caption);
  return `<li class="gallery__cell"><button class="gallery__item" type="button" data-id="${photo.id}" aria-label="${escapeHtml(t('gallery.open', { caption }))}"><img class="gallery__image" src="${escapeHtml(photo.src)}" alt="${escapeHtml(caption)}" width="300" height="300" loading="lazy"></button></li>`;
}

export function openLightbox(dialog, photo) {
  const caption = localize(photo.caption);
  dialog.querySelector('.lightbox__image').src = photo.src;
  dialog.querySelector('.lightbox__image').alt = caption;
  dialog.querySelector('.lightbox__caption').textContent = `${caption} (${photo.width} × ${photo.height})`;
  const credit = dialog.querySelector('.lightbox__credit');
  credit.textContent = '';
  if (photo.credit) {
    const link = document.createElement('a');
    link.href = photo.credit.source;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = `${t('gallery.photo')}: ${photo.credit.author}, ${photo.credit.license} – Wikimedia Commons`;
    credit.appendChild(link);
  }
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}

export async function init() {
  const photos = await getGallery();
  const list = document.getElementById('gallery');
  const dialog = document.getElementById('lightbox');
  list.innerHTML = photos.map(galleryItemHtml).join('');
  list.addEventListener('click', (event) => {
    const button = event.target.closest('.gallery__item');
    if (button) openLightbox(dialog, photos.find((p) => String(p.id) === button.dataset.id));
  });
  dialog.querySelector('.lightbox__close').addEventListener('click', () => (dialog.close ? dialog.close() : dialog.removeAttribute('open')));
  dialog.addEventListener('click', (event) => { if (event.target === dialog && dialog.close) dialog.close(); });
}
