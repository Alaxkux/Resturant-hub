import { getAllRestaurants } from '../services/restaurant-service.js';
import { getMenu } from '../data/food-menus.js';
import { normaliseQuery } from './search.js';

/** Up to `limit` search suggestions: restaurants first (names that start with the text rank highest), then dishes. */
export function getSuggestions(query, limit = 6) {
  const words = normaliseQuery(query).split(' ').filter(Boolean);
  if (normaliseQuery(query).length < 2) return [];
  const matches = (text) => { const hay = normaliseQuery(text); return words.every((word) => hay.includes(word)); };
  const starts = (text) => normaliseQuery(text).startsWith(words[0]);

  const restaurants = getAllRestaurants()
    .filter((restaurant) => matches(`${restaurant.name} ${restaurant.cuisine}`))
    .sort((a, b) => Number(starts(b.name)) - Number(starts(a.name)) || b.rating - a.rating)
    .map((restaurant) => ({ type: 'restaurant', label: restaurant.name, detail: restaurant.cuisine, restaurantId: restaurant.id }));

  const dishes = [];
  getAllRestaurants().forEach((restaurant) => {
    (getMenu(restaurant.id)?.items ?? []).forEach((item) => {
      if (item.available && matches(item.name)) dishes.push({ type: 'dish', label: item.name, detail: restaurant.name, restaurantId: restaurant.id, starts: starts(item.name) });
    });
  });
  dishes.sort((a, b) => Number(b.starts) - Number(a.starts));
  const seen = new Set();
  const uniqueDishes = dishes.filter((dish) => { const key = `${dish.label}|${dish.restaurantId}`; if (seen.has(key)) return false; seen.add(key); return true; });

  return [...restaurants.slice(0, 3), ...uniqueDishes.slice(0, limit)].slice(0, limit);
}
