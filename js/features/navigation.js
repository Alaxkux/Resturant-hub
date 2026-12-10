import { isPageKey, pageUrl } from '../utils/paths.js';
import { STORAGE_KEYS, readSessionJSON, removeSessionKey, writeSessionJSON } from '../services/storage-service.js';
import { getCurrentUser } from '../services/auth-service.js';

export function goTo(pageKey, params = {}) {
  window.location.assign(pageUrl(pageKey, params));
}

export function readQueryState() {
  return Object.fromEntries(new URLSearchParams(window.location.search));
}

/** Mirrors filter state into the address bar without adding history entries. */
export function writeQueryState(state) {
  const params = new URLSearchParams();
  Object.entries(state).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
}

/** Remembers the current page so the person can be sent back after logging in. Only known page keys are stored. */
export function rememberReturnTarget() {
  const page = document.body.dataset.page;
  if (!isPageKey(page) || page === 'login' || page === 'register') return;
  const params = Object.fromEntries(new URLSearchParams(window.location.search));
  writeSessionJSON(STORAGE_KEYS.returnTarget, { page, params });
}

export function popReturnUrl() {
  const target = readSessionJSON(STORAGE_KEYS.returnTarget, null, (value) => value && typeof value.page === 'string');
  removeSessionKey(STORAGE_KEYS.returnTarget);
  if (!target || !isPageKey(target.page)) return pageUrl('home');
  const params = target.params && typeof target.params === 'object'
    ? Object.fromEntries(Object.entries(target.params).filter(([, value]) => typeof value === 'string'))
    : {};
  return pageUrl(target.page, params);
}

/**
 * Demo page guard. This only hides pages from people who are not logged in IN THIS BROWSER.
 * It is not real security: anyone can edit localStorage. Real apps check sessions on the server.
 */
export function requireLogin() {
  const user = getCurrentUser();
  if (user) return user;
  rememberReturnTarget();
  goTo('login');
  return null;
}
