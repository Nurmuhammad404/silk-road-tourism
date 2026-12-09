import { getBureau } from '../api.js';
import { renderStats } from '../components.js';
import { t } from '../i18n.js';

export const getTrail = () => [{ label: t('nav.about') }];

export async function init() {
  const bureau = await getBureau();
  renderStats(document.getElementById('stats'), bureau.stats);
}
