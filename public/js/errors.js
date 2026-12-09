import { AppError } from './app-error.js';
import { t } from './i18n.js';
import { escapeHtml } from './utils.js';

const MESSAGE_KEYS = {
  network: 'error.network',
  http: 'error.network',
  parse: 'error.network',
  notFound: 'error.notFound',
  full: 'error.full',
  auth: 'error.auth',
  already: 'error.already',
};

/** Maps any thrown value to a translated, user-friendly sentence. */
export function toUserMessage(error) {
  if (error instanceof AppError) return t(MESSAGE_KEYS[error.code] || 'error.generic');
  return t('error.generic');
}

export function showToast(message, type = 'info', { container = document.getElementById('toasts'), duration = 4000 } = {}) {
  const host = container || document.body;
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
  toast.textContent = message;
  host.appendChild(toast);
  if (duration > 0) setTimeout(() => toast.remove(), duration);
  return toast;
}

/** Replaces a container's content with an error message and an optional retry button. */
export function renderError(container, message, onRetry) {
  container.innerHTML = `
    <div class="error-box" role="alert">
      <h2 class="error-box__title">${escapeHtml(t('error.title'))}</h2>
      <p class="error-box__text">${escapeHtml(message)}</p>
      ${onRetry ? `<button class="button error-box__retry" type="button">${escapeHtml(t('error.retry'))}</button>` : ''}
    </div>`;
  if (onRetry) container.querySelector('.error-box__retry').addEventListener('click', onRetry);
}

/** Central error handler: logs, then shows inline (if a container is given) or as a toast. */
export function handleError(error, { container = null, onRetry = null } = {}) {
  console.error(error);
  const message = toUserMessage(error);
  if (container) renderError(container, message, onRetry);
  else showToast(message, 'error');
  return message;
}

export function installGlobalHandlers(target = window) {
  target.addEventListener('error', (event) => handleError(event.error || new Error(event.message)));
  target.addEventListener('unhandledrejection', (event) => handleError(event.reason));
}
