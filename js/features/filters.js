import { CATEGORIES } from '../data/categories.js';
import { getAveragePrice, getOpeningStatus } from '../services/restaurant-service.js';
import { searchRestaurants } from './search.js';

export const SORT_OPTIONS = Object.freeze([
  { id: 'recommended', label: 'Recommended' },
  { id: 'rating', label: 'Highest rated' },
  { id: 'fastest', label: 'Fastest delivery' },
  { id: 'fee', label: 'Lowest delivery fee' },
  { id: 'alpha', label: 'A to Z' },
]);

export const BUDGET_AVERAGE_LIMIT = 1500;

/** One-tap chips. Several can be on at once; a restaurant must pass every active chip. */
export const QUICK_FILTERS = Object.freeze([
  { id: 'open', label: 'Open now', test: (restaurant) => getOpeningStatus(restaurant).isOpen },
  { id: 'fast', label: 'Under 25 min', test: (restaurant) => restaurant.deliveryTime < 25 },
  { id: 'cheap-delivery', label: 'Delivery ₦250 or less', test: (restaurant) => restaurant.deliveryFee <= 250 },
  { id: 'top', label: 'Rated 4.6+', test: (restaurant) => restaurant.rating >= 4.6 },
  { id: 'budget', label: 'Budget picks', test: (restaurant) => getAveragePrice(restaurant) > 0 && getAveragePrice(restaurant) <= BUDGET_AVERAGE_LIMIT },
]);

export const DEFAULT_STATE = Object.freeze({ query: '', category: 'all', sort: 'recommended', quick: [] });

/** Makes sure state from the URL can only contain known values. `quick` may be an array or a comma-separated string. */
export function normaliseState(input = {}) {
  const category = CATEGORIES.some((item) => item.id === input.category) ? input.category : DEFAULT_STATE.category;
  const sort = SORT_OPTIONS.some((item) => item.id === input.sort) ? input.sort : DEFAULT_STATE.sort;
  const query = typeof input.query === 'string' ? input.query.slice(0, 80) : '';
  const rawQuick = Array.isArray(input.quick) ? input.quick : String(input.quick ?? '').split(',');
  const quick = QUICK_FILTERS.map((filter) => filter.id).filter((id) => rawQuick.includes(id));
  return { query, category, sort, quick };
}

export function hasActiveFilters(state) {
  return state.query.trim() !== '' || state.category !== 'all' || state.sort !== 'recommended' || state.quick.length > 0;
}

const COMPARATORS = {
  rating: (a, b) => b.rating - a.rating || a.name.localeCompare(b.name),
  fastest: (a, b) => a.deliveryTime - b.deliveryTime || b.rating - a.rating,
  fee: (a, b) => a.deliveryFee - b.deliveryFee || b.rating - a.rating,
  alpha: (a, b) => a.name.localeCompare(b.name),
};

export function sortRestaurants(restaurants, sortId) {
  const list = restaurants.slice();
  if (sortId === 'recommended') return list; // data order, featured places are spread through it
  return list.sort(COMPARATORS[sortId] ?? COMPARATORS.alpha);
}

/** Search, category, quick chips and sort are applied together. None of them resets another. */
export function applyAll(restaurants, state) {
  const inCategory = state.category === 'all' ? restaurants : restaurants.filter((restaurant) => restaurant.category === state.category);
  const tests = QUICK_FILTERS.filter((filter) => state.quick.includes(filter.id));
  const passing = tests.length ? inCategory.filter((restaurant) => tests.every((filter) => filter.test(restaurant))) : inCategory;
  return sortRestaurants(searchRestaurants(passing, state.query), state.sort);
}
