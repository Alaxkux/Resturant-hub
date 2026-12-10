import { RESTAURANTS } from '../data/restaurants.js';
import { CATEGORIES, getCategory } from '../data/categories.js';
import { getMenu } from '../data/food-menus.js';
import { formatClock } from '../utils/formatters.js';

const byId = new Map(RESTAURANTS.map((restaurant) => [restaurant.id, restaurant]));
const searchTextCache = new Map();

export function getAllRestaurants() {
  return RESTAURANTS;
}

export function getRestaurantById(id) {
  return typeof id === 'string' ? byId.get(id) ?? null : null;
}

export function getMenuForRestaurant(id) {
  return getMenu(id);
}

/** { all: 32, nigerian: 5, ... } */
export function getCategoryCounts() {
  const counts = Object.fromEntries(CATEGORIES.map((category) => [category.id, 0]));
  RESTAURANTS.forEach((restaurant) => {
    counts[restaurant.category] += 1;
    counts.all += 1;
  });
  return counts;
}

/** Lower-cased text used by search: name, cuisine, description, category, location and menu keywords. */
export function getSearchText(restaurant) {
  if (!searchTextCache.has(restaurant.id)) {
    const menu = getMenu(restaurant.id);
    const menuWords = menu ? menu.items.map((item) => `${item.name} ${item.description}`).join(' ') : '';
    const categoryLabel = getCategory(restaurant.category)?.label ?? '';
    const text = [restaurant.name, restaurant.cuisine, restaurant.description, categoryLabel, restaurant.location, restaurant.promo ?? '', menuWords].join(' ');
    searchTextCache.set(restaurant.id, text.toLowerCase());
  }
  return searchTextCache.get(restaurant.id);
}

function toMinutes(time) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

/** Informational only: the demo still accepts orders outside these hours (see README). */
export function getOpeningStatus(restaurant, now = new Date()) {
  if (!restaurant.available) return { isOpen: false, label: 'Closed for now', detail: 'Not taking orders at the moment.' };
  const [open, close] = restaurant.hours;
  const hoursText = open === '00:00' && close === '24:00' ? 'Open 24 hours' : `${formatClock(open)} to ${formatClock(close)}`;
  const minutes = now.getHours() * 60 + now.getMinutes();
  const isOpen = minutes >= toMinutes(open) && minutes < toMinutes(close);
  return isOpen
    ? { isOpen: true, label: 'Open now', detail: hoursText }
    : { isOpen: false, label: 'Closed', detail: `${hoursText} (opens at ${formatClock(open)})` };
}

const averagePriceCache = new Map();

/** Average price of the dishes currently available at a restaurant (used for the "Budget picks" filter). */
export function getAveragePrice(restaurant) {
  if (!averagePriceCache.has(restaurant.id)) {
    const items = (getMenu(restaurant.id)?.items ?? []).filter((item) => item.available);
    averagePriceCache.set(restaurant.id, items.length ? items.reduce((sum, item) => sum + item.price, 0) / items.length : 0);
  }
  return averagePriceCache.get(restaurant.id);
}
