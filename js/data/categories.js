export const CATEGORIES = Object.freeze([
  { id: 'all', label: 'All places', image: 'dining' },
  { id: 'nigerian', label: 'Nigerian meals', image: 'stew' },
  { id: 'rice', label: 'Rice dishes', image: 'jollof' },
  { id: 'swallow', label: 'Swallow and soups', image: 'soup' },
  { id: 'fast-food', label: 'Fast food', image: 'burger' },
  { id: 'grills', label: 'Grills and BBQ', image: 'grill' },
  { id: 'shawarma', label: 'Shawarma', image: 'shawarma' },
  { id: 'drinks', label: 'Drinks', image: 'smoothie' },
  { id: 'bakery', label: 'Bakery', image: 'bread' },
  { id: 'desserts', label: 'Desserts', image: 'icecream' },
]);

export function getCategory(id) {
  return CATEGORIES.find((category) => category.id === id) ?? null;
}
