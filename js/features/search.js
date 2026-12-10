import { getSearchText } from '../services/restaurant-service.js';

/** Lower-case, strip accents and collapse whitespace. */
export function normaliseQuery(text) {
  return String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** A restaurant matches when every word of the query appears in its name, cuisine, category, description or menu. */
export function matchesQuery(restaurant, query) {
  const words = normaliseQuery(query).split(' ').filter(Boolean);
  if (!words.length) return true;
  const haystack = normaliseQuery(getSearchText(restaurant));
  return words.every((word) => haystack.includes(word));
}

export function searchRestaurants(restaurants, query) {
  return restaurants.filter((restaurant) => matchesQuery(restaurant, query));
}
