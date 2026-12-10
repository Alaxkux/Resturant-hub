/**
 * Promo banners for the homepage carousel. Messages are built from the restaurant data
 * (delivery fee, opening hours), so they can never disagree with what the restaurant page says.
 * These are sample messages: there are no discounts or offers beyond what the data shows.
 */
import { RESTAURANTS } from './restaurants.js';
import { formatClock } from '../utils/formatters.js';

const find = (id) => RESTAURANTS.find((restaurant) => restaurant.id === id);
const riceRepublic = find('rice-republic');
const suyaCentral = find('suya-central');
const morningGlory = find('morning-glory');
const sweetTooth = find('sweet-tooth');
const crustAndCrumbs = find('crust-and-crumbs');

export const PROMOS = Object.freeze([
  { id: 'free-delivery', kicker: 'Free delivery', title: `${riceRepublic.name} delivers free`, text: 'Party jollof, fried rice and coconut rice with no delivery fee, straight to your hostel.', image: 'fried-rice', restaurantId: riceRepublic.id },
  { id: 'open-late', kicker: 'Open late', title: 'Suya for the late-night reading crowd', text: `${suyaCentral.name} keeps the grill going until ${formatClock(suyaCentral.hours[1])}.`, image: 'skewers', restaurantId: suyaCentral.id },
  { id: 'breakfast', kicker: 'Before the 8am lecture', title: 'Start with yam and egg sauce', text: `${morningGlory.name} opens at ${formatClock(morningGlory.hours[0])} for akara, pap and plantain.`, image: 'breakfast', restaurantId: morningGlory.id },
  { id: 'new-on-campus', kicker: 'New on campus', title: 'Cupcakes, brownies and cheesecake', text: `Meet ${sweetTooth.name}, the newest sweet spot near the hostels.`, image: 'cupcake', restaurantId: sweetTooth.id },
  { id: 'fresh-bread', kicker: 'Fresh from the oven', title: 'Warm bread and pastries', text: `${crustAndCrumbs.name} starts baking from ${formatClock(crustAndCrumbs.hours[0])}.`, image: 'bread', restaurantId: crustAndCrumbs.id },
]);
