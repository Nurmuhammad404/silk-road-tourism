import { getCurrentUser, loginUser, registerUser } from '../auth.js';
import { handleError, showToast } from '../errors.js';
import { t } from '../i18n.js';
import { parseQuery } from '../utils.js';

export const getTrail = () => [{ label: t('nav.login') }];

/** Only same-site relative targets are allowed (prevents open redirects). */
export function safeNext(next) {
  return typeof next === 'string' && /^[\w-]+\.html(\?[\w=&%-]*)?$/.test(next) ? next : 'index.html';
}

export function showFieldErrors(form, details = {}) {
  form.querySelectorAll('.field__error').forEach((el) => { el.textContent = ''; });
  form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  Object.entries(details).forEach(([name, key]) => {
    const input = form.elements[name];
    const error = form.querySelector(`[data-error-for="${name}"]`);
    if (input) input.setAttribute('aria-invalid', 'true');
    if (error) error.textContent = t(key);
  });
}

export function readValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}

export function submitForm(form, action, onSuccess, messageKey) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    try {
      const user = action(readValues(form));
      showFieldErrors(form);
      showToast(t(messageKey, { name: user.username }), 'success');
      onSuccess();
    } catch (error) {
      if (error.details) showFieldErrors(form, error.details);
      else handleError(error);
    }
  });
}

export function setMode(mode) {
  const registering = mode === 'register';
  document.getElementById('login-panel').hidden = registering;
  document.getElementById('register-panel').hidden = !registering;
}

export function init() {
  const params = parseQuery(window.location.search);
  const goNext = () => window.location.assign(safeNext(params.next));
  if (getCurrentUser()) goNext();
  setMode(params.mode);
  submitForm(document.getElementById('login-form'), loginUser, goNext, 'auth.welcome');
  submitForm(document.getElementById('register-form'), registerUser, goNext, 'auth.created');
  document.querySelectorAll('[data-mode]').forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    setMode(link.dataset.mode);
  }));
}
