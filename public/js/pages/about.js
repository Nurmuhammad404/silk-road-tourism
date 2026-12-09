import { getBureau, getGallery, getTours } from '../api.js';
import { collectCredits, renderCredits, renderStats } from '../components.js';
import { t } from '../i18n.js';

export const getTrail = () => [{ label: t('nav.about') }];

export async function init() {
  const [bureau, tours, gallery] = await Promise.all([getBureau(), getTours(), getGallery()]);
  renderStats(document.getElementById('stats'), bureau.stats);
  renderCredits(document.getElementById('credits'), collectCredits(bureau.slides, tours, gallery));
}
