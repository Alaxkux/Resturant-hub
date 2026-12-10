import { qs } from '../utils/dom.js';
import { staggerIn } from '../utils/motion.js';
import { pluralise } from '../utils/helpers.js';
import { STORAGE_EVENT } from '../services/storage-service.js';
import { requireLogin } from '../features/navigation.js';
import { getFavouriteRestaurants, initFavouriteToggles } from '../features/favourites.js';
import { createRestaurantCard } from '../../components/restaurant-card/restaurant-card.js';

export function init() {
  if (!requireLogin()) return;
  const grid = qs('[data-favourites-grid]');
  const empty = qs('[data-favourites-empty]');
  const count = qs('[data-favourites-count]');
  if (!grid || !empty || !count) return;

  let first = true;
  function render() {
    const restaurants = getFavouriteRestaurants();
    const cards = restaurants.map((restaurant) => createRestaurantCard(restaurant, { favourite: true }));
    grid.replaceChildren(...cards);
    if (first) staggerIn(cards, { y: 14, gap: 0.04, limit: 12 });
    first = false;
    grid.hidden = restaurants.length === 0;
    empty.hidden = restaurants.length > 0;
    count.textContent = restaurants.length ? pluralise(restaurants.length, 'saved restaurant') : '';
  }
  window.addEventListener(STORAGE_EVENT, render);
  initFavouriteToggles();
  render();
}
