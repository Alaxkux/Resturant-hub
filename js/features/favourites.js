import { STORAGE_EVENT, STORAGE_KEYS, readJSON, writeJSON } from '../services/storage-service.js';
import { getCurrentUser } from '../services/auth-service.js';
import { getRestaurantById } from '../services/restaurant-service.js';
import { showToast } from '../../components/toast/toast.js';
import { goTo, rememberReturnTarget } from './navigation.js';
import { qsa } from '../utils/dom.js';

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

function readAll() {
  return readJSON(STORAGE_KEYS.favourites, {}, isRecord);
}

/** Favourite restaurant ids for the signed-in user. Unknown ids and duplicates are dropped. */
export function getFavouriteIds() {
  const user = getCurrentUser();
  if (!user) return [];
  const list = readAll()[user.id];
  if (!Array.isArray(list)) return [];
  return Array.from(new Set(list.filter((id) => typeof id === 'string' && getRestaurantById(id))));
}

export function isFavourite(restaurantId) {
  return getFavouriteIds().includes(restaurantId);
}

export function getFavouriteRestaurants() {
  return getFavouriteIds().map((id) => getRestaurantById(id));
}

export function toggleFavourite(restaurantId) {
  const user = getCurrentUser();
  if (!user) return { ok: false, reason: 'login' };
  if (!getRestaurantById(restaurantId)) return { ok: false, reason: 'not-found' };

  const current = getFavouriteIds();
  const alreadySaved = current.includes(restaurantId);
  const next = alreadySaved ? current.filter((id) => id !== restaurantId) : [...current, restaurantId];
  return writeJSON(STORAGE_KEYS.favourites, { ...readAll(), [user.id]: next })
    ? { ok: true, added: !alreadySaved }
    : { ok: false, reason: 'storage' };
}

/** Updates every heart button on the page so they always agree with storage. */
export function syncFavouriteButtons(root = document) {
  const saved = new Set(getFavouriteIds());
  qsa('[data-fav-toggle]', root).forEach((button) => {
    const on = saved.has(button.dataset.id);
    const name = button.dataset.name ?? 'this restaurant';
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', on ? `Saved. Remove ${name} from favourites` : `Save ${name} to favourites`);
    const text = button.querySelector('.rhero__fav-text');
    if (text) text.textContent = on ? 'Saved' : 'Save';
  });
}

function handleToggle(button) {
  const result = toggleFavourite(button.dataset.id);
  const name = button.dataset.name ?? 'Restaurant';
  if (result.ok) {
    showToast(result.added ? `${name} saved to favourites.` : `${name} removed from favourites.`, { type: 'success' });
  } else if (result.reason === 'login') {
    showToast('Log in to save favourite restaurants.', {
      actionLabel: 'Log in',
      onAction: () => {
        rememberReturnTarget();
        goTo('login');
      },
    });
  } else {
    showToast('Could not update favourites. Please try again.', { type: 'error' });
  }
}

let bound = false;

/** Call once per page. One delegated listener covers every heart button, now and in the future. */
export function initFavouriteToggles() {
  if (bound) return;
  bound = true;
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-fav-toggle]');
    if (!button) return;
    event.preventDefault();
    handleToggle(button);
  });
  window.addEventListener(STORAGE_EVENT, () => syncFavouriteButtons());
  syncFavouriteButtons();
}
