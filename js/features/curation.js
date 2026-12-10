import { getMenu } from '../data/food-menus.js';

const byRating = (a, b) => b.rating - a.rating || a.name.localeCompare(b.name);
const RAIL_LIMIT = 10;

/** Horizontal rails shown on the homepage. A rail needs at least 3 places, otherwise it is skipped. */
export function getRails(restaurants) {
  const open = restaurants.filter((restaurant) => restaurant.available);
  const rails = [
    { id: 'fastest', title: 'Fastest to your door', subtitle: '20 minutes or less', items: open.filter((r) => r.deliveryTime <= 20).sort((a, b) => a.deliveryTime - b.deliveryTime || byRating(a, b)) },
    { id: 'late', title: 'Open late', subtitle: 'Kitchens running until 11 pm or later', items: open.filter((r) => r.hours[1] >= '23:00').sort(byRating) },
    { id: 'low-fee', title: 'Low delivery fees', subtitle: '₦250 or less to your hostel', items: open.filter((r) => r.deliveryFee <= 250).sort((a, b) => a.deliveryFee - b.deliveryFee || byRating(a, b)) },
    { id: 'rated', title: 'Top rated', subtitle: 'Sample ratings of 4.7 and up', items: open.filter((r) => r.rating >= 4.7).sort(byRating) },
  ];
  return rails.map((rail) => ({ ...rail, items: rail.items.slice(0, RAIL_LIMIT) })).filter((rail) => rail.items.length >= 3);
}

export function getTopRestaurants(restaurants, count = 10) {
  return restaurants.filter((restaurant) => restaurant.available).sort(byRating).slice(0, count);
}

/** Student favourites strip: the best-rated places, a little more than one screen of them. */
export function getMarqueeItems(restaurants) {
  return getTopRestaurants(restaurants, 12);
}

export function getStats(restaurants) {
  const dishes = restaurants.reduce((sum, restaurant) => sum + (getMenu(restaurant.id)?.items.length ?? 0), 0);
  const delivery = Math.round(restaurants.reduce((sum, restaurant) => sum + restaurant.deliveryTime, 0) / restaurants.length);
  return { restaurants: restaurants.length, dishes, delivery };
}
