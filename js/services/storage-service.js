/**
 * The only module that touches localStorage / sessionStorage.
 * Every key is declared here. Reads never throw: missing or corrupted data returns the fallback.
 */
export const STORAGE_KEYS = Object.freeze({
  users: 'rh_users',
  session: 'rh_session',
  cart: 'rh_cart',
  favourites: 'rh_favourites',
  orders: 'rh_orders',
  notifications: 'rh_notifications',
  rewards: 'rh_rewards',
  returnTarget: 'rh_return_target',
});

export const STORAGE_EVENT = 'rh:storage-changed';

function notify(key) {
  window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: { key } }));
}

function getArea(kind) {
  try {
    return kind === 'session' ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

function read(kind, key, fallback, validate) {
  try {
    const raw = getArea(kind)?.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    const parsed = JSON.parse(raw);
    return validate(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function write(kind, key, value) {
  try {
    getArea(kind).setItem(key, JSON.stringify(value));
    notify(key);
    return true;
  } catch {
    return false;
  }
}

function remove(kind, key) {
  try {
    getArea(kind)?.removeItem(key);
    notify(key);
  } catch {
    /* storage unavailable: nothing to remove */
  }
}

export function isStorageAvailable() {
  try {
    const probe = '__rh_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

/** `validate` receives the parsed value and returns true if its shape is acceptable. */
export const readJSON = (key, fallback, validate = () => true) => read('local', key, fallback, validate);
export const writeJSON = (key, value) => write('local', key, value);
export const removeKey = (key) => remove('local', key);

export const readSessionJSON = (key, fallback, validate = () => true) => read('session', key, fallback, validate);
export const writeSessionJSON = (key, value) => write('session', key, value);
export const removeSessionKey = (key) => remove('session', key);

// Keep tabs in sync: localStorage changes made in another tab arrive as "storage" events.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => notify(event.key));
}
