/**
 * Menu data. DISH_ROWS is a library of sample dishes; MENU_PLANS lists which dishes each restaurant sells.
 * A "!" prefix marks a dish as sold out. Prices are illustrative; each restaurant gets a small
 * deterministic price variation so the same dish is not priced identically everywhere.
 * Food item ids look like "restaurant-id__dish-key" and are unique across the whole app.
 */
const DISH_ROWS = [
  // key, name, section, base price (₦), description, image key
  ['jollof', 'Jollof Rice', 'rice', 2500, 'Smoky party-style jollof cooked down in a rich pepper base.', 'jollof'],
  ['fried-rice', 'Fried Rice', 'rice', 2800, 'Fried rice with mixed vegetables and liver, served hot.', 'fried-rice'],
  ['white-rice-stew', 'White Rice and Stew', 'rice', 2200, 'Steamed white rice with a spicy tomato stew.', 'stew'],
  ['ofada-rice', 'Ofada Rice and Ayamase', 'rice', 3200, 'Local ofada rice with green pepper ayamase sauce.', 'noodles'],
  ['coconut-rice', 'Coconut Rice', 'rice', 2900, 'Fragrant rice cooked in coconut milk with peppers.', 'fried-rice'],
  ['rice-beans', 'Rice and Beans', 'rice', 2000, 'Rice and beans cooked together, with stew on the side.', 'stew'],
  ['amala-ewedu', 'Amala and Ewedu', 'swallow', 3000, 'Soft amala with ewedu, gbegiri and stew.', 'soup2'],
  ['pounded-yam-egusi', 'Pounded Yam and Egusi', 'swallow', 3500, 'Smooth pounded yam with rich egusi soup and assorted meat.', 'soup'],
  ['eba-okra', 'Eba and Okra', 'swallow', 2600, 'Eba with fresh okra soup and fish.', 'soup2'],
  ['eba-egusi', 'Eba and Egusi', 'swallow', 2800, 'Golden eba with melon seed soup.', 'soup'],
  ['semo-efo', 'Semo and Efo Riro', 'swallow', 2800, 'Semo with leafy efo riro cooked with locust beans.', 'soup2'],
  ['egusi-soup', 'Egusi Soup (bowl)', 'soups', 2400, 'A bowl of melon seed soup with meat and stockfish.', 'soup'],
  ['ogbono-soup', 'Ogbono Soup (bowl)', 'soups', 2400, 'Draw soup made with ground ogbono seeds.', 'soup2'],
  ['efo-riro', 'Efo Riro (bowl)', 'soups', 2400, 'Spinach stew with peppers, palm oil and assorted meat.', 'soup'],
  ['goat-pepper-soup', 'Goat Meat Pepper Soup', 'soups', 3000, 'Hot, peppery broth with tender goat meat.', 'soup2'],
  ['catfish-pepper-soup', 'Catfish Pepper Soup', 'soups', 3500, 'Fresh catfish in aromatic pepper soup.', 'soup'],
  ['grilled-chicken', 'Grilled Chicken', 'proteins', 2000, 'Quarter chicken marinated overnight and grilled over charcoal.', 'chicken'],
  ['suya-beef', 'Beef Suya', 'proteins', 1500, 'Thin-sliced beef skewers rubbed with yaji and onions.', 'skewers'],
  ['ram-suya', 'Ram Suya', 'proteins', 1800, 'Juicy ram meat grilled with spicy suya pepper.', 'skewers'],
  ['asun', 'Asun (Spicy Goat)', 'proteins', 2500, 'Smoky peppered goat meat, chopped and fiery.', 'grill'],
  ['grilled-tilapia', 'Grilled Tilapia', 'proteins', 3500, 'Whole tilapia grilled with onions and pepper sauce.', 'seafood'],
  ['grilled-turkey', 'Grilled Turkey', 'proteins', 3200, 'Turkey wing seasoned and grilled until golden.', 'bbq'],
  ['peppered-goat', 'Peppered Goat Meat', 'proteins', 2000, 'Goat meat tossed in a rich pepper sauce.', 'steak'],
  ['bbq-wings', 'BBQ Wings (6 pcs)', 'proteins', 2500, 'Six sticky BBQ chicken wings.', 'wings'],
  ['grilled-sausage', 'Grilled Sausage', 'proteins', 800, 'Smoky sausage grilled with a little pepper.', 'bbq'],
  ['gizdodo', 'Gizdodo', 'proteins', 2200, 'Gizzard and plantain tossed in a peppery sauce.', 'plate'],
  ['kilishi', 'Kilishi', 'proteins', 1500, 'Dried spiced beef, chewy and full of flavour.', 'grill'],
  ['classic-burger', 'Classic Burger', 'fast-food', 3000, 'Beef patty, lettuce, tomato and house sauce in a toasted bun.', 'burger'],
  ['double-burger', 'Double Stack Burger', 'fast-food', 4200, 'Two beef patties, double cheese and pickles.', 'burger2'],
  ['cheeseburger', 'Cheeseburger', 'fast-food', 3500, 'Beef patty with melted cheddar and caramelised onions.', 'burger'],
  ['crispy-chicken-burger', 'Crispy Chicken Burger', 'fast-food', 3400, 'Crunchy fried chicken fillet with slaw and mayo.', 'burger2'],
  ['fries', 'Seasoned Fries', 'fast-food', 1500, 'Golden fries tossed in spicy seasoning.', 'fries'],
  ['hot-dog', 'Loaded Hot Dog', 'fast-food', 2000, 'Sausage in a soft roll with onions, ketchup and mustard.', 'sandwich'],
  ['pizza-margherita', 'Margherita Pizza (medium)', 'fast-food', 5500, 'Tomato sauce, mozzarella and basil on a thin crust.', 'pizza'],
  ['pizza-pepperoni', 'Pepperoni Pizza (medium)', 'fast-food', 6500, 'Loaded with pepperoni and mozzarella.', 'pizza2'],
  ['pizza-bbq', 'BBQ Chicken Pizza (medium)', 'fast-food', 6800, 'Chicken, onions and smoky BBQ sauce.', 'pizza'],
  ['pasta-bolognese', 'Beef Bolognese Pasta', 'fast-food', 3200, 'Spaghetti in a slow-cooked beef tomato sauce.', 'pasta'],
  ['pasta-alfredo', 'Chicken Alfredo Pasta', 'fast-food', 3800, 'Creamy alfredo sauce with grilled chicken strips.', 'pasta'],
  ['jollof-spaghetti', 'Jollof Spaghetti', 'fast-food', 2000, 'Spaghetti cooked in jollof sauce with sausage.', 'pasta'],
  ['fried-chicken', 'Fried Chicken (2 pcs)', 'fast-food', 2800, 'Two pieces of crispy seasoned fried chicken.', 'chicken'],
  ['chicken-wrap', 'Grilled Chicken Wrap', 'fast-food', 2800, 'Grilled chicken, veg and garlic sauce in a soft wrap.', 'wrap'],
  ['hot-wings', 'Hot Wings (8 pcs)', 'fast-food', 3200, 'Eight wings tossed in fiery pepper sauce.', 'wings'],
  ['shawarma-chicken', 'Chicken Shawarma', 'shawarma', 2500, 'Shredded chicken, cabbage, carrots and garlic sauce.', 'shawarma'],
  ['shawarma-beef', 'Beef Shawarma', 'shawarma', 2800, 'Spiced beef strips with salad and creamy sauce.', 'shawarma'],
  ['shawarma-mixed', 'Mixed Shawarma', 'shawarma', 3000, 'Chicken and beef together, with extra sausage.', 'wrap'],
  ['shawarma-jumbo', 'Jumbo Shawarma', 'shawarma', 3800, 'The big one: double meat, double sauce.', 'shawarma'],
  ['shawarma-sausage', 'Sausage Shawarma', 'shawarma', 3200, 'Chicken shawarma with two grilled sausages.', 'wrap'],
  ['yam-egg', 'Yam and Egg Sauce', 'breakfast', 2200, 'Boiled yam with fried egg sauce.', 'breakfast'],
  ['akara-pap', 'Akara and Pap', 'breakfast', 1500, 'Hot bean cakes with smooth pap.', 'breakfast'],
  ['bread-omelette', 'Bread and Omelette', 'breakfast', 1800, 'Thick-sliced bread with a fluffy omelette.', 'eggs'],
  ['moi-moi-pap', 'Moi Moi and Pap', 'breakfast', 1800, 'Steamed bean pudding with warm pap.', 'breakfast'],
  ['pancake-stack', 'Pancake Stack', 'breakfast', 2500, 'Three fluffy pancakes with syrup and butter.', 'pancake'],
  ['oatmeal', 'Oatmeal with Fruits', 'breakfast', 1800, 'Warm oats topped with banana and honey.', 'brunch'],
  ['plantain-egg', 'Plantain and Egg', 'breakfast', 1800, 'Fried ripe plantain with scrambled egg.', 'toast'],
  ['small-chops-box', 'Small Chops Box', 'small-chops', 3500, 'Puff puff, spring rolls, samosa and peppered chicken.', 'plate'],
  ['spring-rolls', 'Spring Rolls (6 pcs)', 'small-chops', 1800, 'Crispy rolls filled with vegetables and chicken.', 'pastry'],
  ['samosa', 'Samosa (6 pcs)', 'small-chops', 1800, 'Golden pastry parcels with spiced beef filling.', 'pie'],
  ['puff-puff', 'Puff Puff (10 pcs)', 'small-chops', 1000, 'Soft fried dough balls dusted with sugar.', 'donut'],
  ['chicken-bites', 'Peppered Chicken Bites', 'small-chops', 2200, 'Bite-size chicken tossed in pepper sauce.', 'wings'],
  ['meat-pie', 'Meat Pie', 'bakery', 1000, 'Flaky pastry with minced beef and potato.', 'pie'],
  ['chicken-pie', 'Chicken Pie', 'bakery', 1200, 'Creamy chicken and vegetable filling.', 'pie'],
  ['sausage-roll', 'Sausage Roll', 'bakery', 800, 'Seasoned sausage baked in golden pastry.', 'pastry'],
  ['croissant', 'Butter Croissant', 'bakery', 1200, 'Flaky, buttery and still warm.', 'pastry'],
  ['doughnut', 'Glazed Doughnut', 'bakery', 700, 'Soft ring doughnut with sugar glaze.', 'donut'],
  ['bread-loaf', 'Sliced Bread Loaf', 'bakery', 1500, 'Fresh soft bread, sliced.', 'bread'],
  ['egg-roll', 'Egg Roll', 'bakery', 900, 'Boiled egg wrapped in seasoned dough.', 'pastry'],
  ['banana-bread', 'Banana Bread Slice', 'bakery', 1000, 'Moist banana bread with a hint of cinnamon.', 'bread'],
  ['cinnamon-roll', 'Cinnamon Roll', 'bakery', 1500, 'Sweet rolled dough with cinnamon glaze.', 'pastry'],
  ['agege-bread', 'Agege Bread', 'bakery', 1200, 'Dense, soft traditional loaf.', 'bread'],
  ['ice-cream', 'Ice Cream Cup', 'desserts', 1500, 'Two scoops of vanilla or chocolate.', 'icecream'],
  ['waffle', 'Waffle with Syrup', 'desserts', 2500, 'Crisp waffle with butter and maple syrup.', 'waffle'],
  ['waffle-ice-cream', 'Waffle and Ice Cream', 'desserts', 3200, 'Warm waffle topped with a scoop of ice cream.', 'waffle'],
  ['brownie', 'Chocolate Brownie', 'desserts', 1500, 'Fudgy brownie with a crackly top.', 'chocolate'],
  ['cake-slice', 'Chocolate Cake Slice', 'desserts', 1800, 'Rich layered chocolate cake.', 'cake'],
  ['cupcake', 'Cupcake', 'desserts', 800, 'Vanilla cupcake with buttercream frosting.', 'cupcake'],
  ['fruit-parfait', 'Fruit Parfait', 'desserts', 2200, 'Yoghurt layered with granola and fresh fruit.', 'berries'],
  ['cheesecake', 'Cheesecake Slice', 'desserts', 2500, 'Creamy baked cheesecake on a biscuit base.', 'macarons'],
  ['churros', 'Churros', 'desserts', 2000, 'Cinnamon sugar churros with chocolate dip.', 'chocolate'],
  ['zobo', 'Zobo', 'drinks', 700, 'Chilled hibiscus drink with ginger and pineapple.', 'juice'],
  ['chapman', 'Chapman', 'drinks', 1500, 'Fruity non-alcoholic Chapman over ice.', 'cocktail'],
  ['mango-smoothie', 'Mango Smoothie', 'drinks', 1800, 'Ripe mango blended with yoghurt and ice.', 'smoothie'],
  ['berry-smoothie', 'Mixed Berry Smoothie', 'drinks', 2000, 'Strawberry and blueberry smoothie.', 'berries'],
  ['banana-smoothie', 'Banana Peanut Smoothie', 'drinks', 2000, 'Banana, peanut butter and milk.', 'smoothie'],
  ['green-smoothie', 'Green Detox Smoothie', 'drinks', 2000, 'Spinach, cucumber, apple and lime.', 'juice'],
  ['lemonade', 'Fresh Lemonade', 'drinks', 1000, 'Lemons pressed to order with a little mint.', 'lemonade'],
  ['kunu', 'Kunu', 'drinks', 600, 'Traditional millet drink, lightly spiced.', 'tea'],
  ['tigernut-drink', 'Tigernut Drink', 'drinks', 800, 'Sweet, creamy tigernut milk served cold.', 'tea'],
  ['malt', 'Malt Drink', 'drinks', 700, 'Chilled malt drink.', 'juice'],
  ['soft-drink', 'Soft Drink', 'drinks', 500, 'Chilled bottled soft drink.', 'cocktail'],
  ['water', 'Bottled Water', 'drinks', 300, 'Chilled bottled water.', 'lemonade'],
  ['choc-milkshake', 'Chocolate Milkshake', 'drinks', 2200, 'Thick chocolate milkshake with whipped cream.', 'chocolate'],
  ['iced-tea', 'Iced Tea', 'drinks', 1200, 'Lemon iced tea, lightly sweet.', 'tea'],
  ['orange-juice', 'Fresh Orange Juice', 'drinks', 1500, 'Freshly squeezed orange juice.', 'juice'],
  ['pineapple-juice', 'Pineapple Juice', 'drinks', 1500, 'Cold-pressed pineapple juice.', 'juice'],
  ['plantain', 'Fried Plantain', 'extras', 800, 'Sweet ripe plantain, fried golden.', 'plantain'],
  ['moi-moi', 'Moi Moi', 'extras', 800, 'Steamed bean pudding with egg.', 'plate'],
  ['coleslaw', 'Coleslaw', 'extras', 600, 'Creamy cabbage and carrot slaw.', 'salad'],
  ['extra-stew', 'Extra Stew', 'extras', 500, 'An extra portion of tomato stew.', 'stew'],
  ['extra-meat', 'Extra Meat', 'extras', 700, 'One extra piece of beef or chicken.', 'steak'],
  ['boiled-egg', 'Boiled Egg', 'extras', 300, 'One boiled egg.', 'eggs'],
  ['side-salad', 'Side Salad', 'extras', 1000, 'Fresh garden salad with light dressing.', 'salad'],
];

export const MENU_SECTIONS = Object.freeze([
  { id: 'popular', label: 'Popular' },
  { id: 'rice', label: 'Rice' },
  { id: 'swallow', label: 'Swallow' },
  { id: 'soups', label: 'Soups' },
  { id: 'proteins', label: 'Proteins' },
  { id: 'fast-food', label: 'Fast food' },
  { id: 'shawarma', label: 'Shawarma' },
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'small-chops', label: 'Small chops' },
  { id: 'bakery', label: 'Bakery' },
  { id: 'desserts', label: 'Desserts' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'extras', label: 'Extras' },
]);

export const DISHES = Object.freeze(
  Object.fromEntries(
    DISH_ROWS.map(([key, name, section, price, description, image]) => [key, { key, name, section, price, description, image }])
  )
);

export const MENU_PLANS = Object.freeze({
  'mama-ts-kitchen': ['jollof', 'fried-rice', 'white-rice-stew', 'amala-ewedu', 'pounded-yam-egusi', '!eba-okra', 'grilled-chicken', 'plantain', 'moi-moi', 'zobo'],
  'the-burger-spot': ['classic-burger', 'double-burger', 'cheeseburger', 'crispy-chicken-burger', 'fries', 'hot-dog', '!fried-chicken', 'choc-milkshake', 'soft-drink', 'coleslaw'],
  'suya-central': ['suya-beef', 'ram-suya', 'kilishi', 'asun', 'grilled-chicken', 'grilled-sausage', '!peppered-goat', 'side-salad', 'boiled-egg', 'malt'],
  'buka-247': ['jollof', 'white-rice-stew', 'rice-beans', 'amala-ewedu', 'eba-okra', 'egusi-soup', 'goat-pepper-soup', 'plantain', 'moi-moi', 'zobo'],
  'chop-and-chill': ['small-chops-box', 'spring-rolls', 'samosa', 'puff-puff', 'chicken-bites', 'gizdodo', '!hot-wings', 'chapman', 'soft-drink', 'water'],
  'grill-house': ['grilled-chicken', 'grilled-tilapia', 'grilled-turkey', 'bbq-wings', 'peppered-goat', 'jollof', 'plantain', 'side-salad', '!asun', 'zobo'],
  'campus-smoothies': ['mango-smoothie', 'berry-smoothie', 'banana-smoothie', 'green-smoothie', 'orange-juice', 'pineapple-juice', 'lemonade', '!iced-tea', 'fruit-parfait', 'water'],
  'crust-and-crumbs': ['bread-loaf', 'agege-bread', 'croissant', 'banana-bread', 'cinnamon-roll', 'meat-pie', 'sausage-roll', '!egg-roll', 'doughnut', 'iced-tea'],
  'sweet-tooth': ['cupcake', 'brownie', 'cake-slice', 'cheesecake', 'ice-cream', 'churros', '!fruit-parfait', 'choc-milkshake', 'banana-bread', 'soft-drink'],
  'rice-republic': ['jollof', 'fried-rice', 'coconut-rice', 'white-rice-stew', 'rice-beans', 'grilled-chicken', '!grilled-turkey', 'plantain', 'coleslaw', 'zobo'],
  'pasta-corner': ['pasta-bolognese', 'pasta-alfredo', 'jollof-spaghetti', 'fried-chicken', 'side-salad', 'fries', '!pizza-margherita', 'lemonade', 'soft-drink', 'extra-meat'],
  'pepper-and-spice': ['egusi-soup', 'ogbono-soup', 'efo-riro', 'goat-pepper-soup', 'catfish-pepper-soup', 'pounded-yam-egusi', 'eba-okra', '!semo-efo', 'extra-meat', 'zobo'],
  'the-shawarma-plug': ['shawarma-chicken', 'shawarma-beef', 'shawarma-mixed', 'shawarma-jumbo', 'shawarma-sausage', 'fries', '!hot-dog', 'soft-drink', 'zobo', 'extra-meat'],
  'firewood-kitchen': ['grilled-tilapia', 'grilled-chicken', 'asun', 'peppered-goat', 'jollof', 'coconut-rice', 'plantain', '!gizdodo', 'side-salad', 'chapman'],
  'wings-and-things': ['hot-wings', 'bbq-wings', 'fried-chicken', 'fries', 'chicken-wrap', 'classic-burger', 'coleslaw', '!crispy-chicken-burger', 'soft-drink', 'lemonade'],
  'fresh-sip-bar': ['chapman', 'zobo', 'tigernut-drink', 'kunu', 'lemonade', 'iced-tea', 'orange-juice', 'pineapple-juice', '!malt', 'water'],
  'dough-and-co': ['meat-pie', 'chicken-pie', 'sausage-roll', 'egg-roll', 'doughnut', 'cinnamon-roll', 'croissant', '!puff-puff', 'chapman', 'iced-tea'],
  'waffle-yard': ['waffle', 'waffle-ice-cream', 'pancake-stack', 'churros', 'ice-cream', 'fruit-parfait', 'choc-milkshake', '!brownie', 'iced-tea', 'water'],
  'mama-nkechis': ['amala-ewedu', 'pounded-yam-egusi', 'eba-egusi', 'semo-efo', 'ogbono-soup', 'efo-riro', 'goat-pepper-soup', '!catfish-pepper-soup', 'plantain', 'kunu'],
  'stacked-burgers': ['double-burger', 'cheeseburger', 'classic-burger', 'crispy-chicken-burger', 'hot-dog', 'fries', '!fried-chicken', 'choc-milkshake', 'soft-drink', 'coleslaw'],
  'smoke-and-sizzle': ['grilled-chicken', 'suya-beef', 'ram-suya', 'grilled-sausage', 'bbq-wings', 'asun', '!kilishi', 'plantain', 'boiled-egg', 'malt'],
  'berry-blend': ['berry-smoothie', 'mango-smoothie', 'green-smoothie', 'banana-smoothie', 'fruit-parfait', 'iced-tea', '!orange-juice', 'lemonade', 'water', 'cupcake'],
  'buttercup-bakery': ['cake-slice', 'cupcake', 'cheesecake', 'banana-bread', 'cinnamon-roll', 'croissant', '!brownie', 'bread-loaf', 'meat-pie', 'iced-tea'],
  'cocoa-and-cream': ['ice-cream', 'waffle-ice-cream', 'brownie', 'choc-milkshake', 'cake-slice', 'churros', '!cheesecake', 'fruit-parfait', 'soft-drink', 'water'],
  'amala-junction': ['amala-ewedu', 'eba-okra', 'pounded-yam-egusi', 'efo-riro', 'egusi-soup', 'goat-pepper-soup', '!peppered-goat', 'extra-meat', 'kunu', 'zobo'],
  'pizza-district': ['pizza-margherita', 'pizza-pepperoni', 'pizza-bbq', 'fries', 'hot-wings', 'pasta-alfredo', '!side-salad', 'soft-drink', 'lemonade', 'coleslaw'],
  'the-grill-cart': ['shawarma-chicken', 'shawarma-mixed', 'chicken-wrap', 'grilled-chicken', 'suya-beef', 'fries', '!shawarma-jumbo', 'soft-drink', 'zobo', 'side-salad'],
  'lush-lemon': ['lemonade', 'orange-juice', 'pineapple-juice', 'iced-tea', 'chapman', 'zobo', '!green-smoothie', 'tigernut-drink', 'water', 'soft-drink'],
  'morning-glory': ['yam-egg', 'akara-pap', 'bread-omelette', 'moi-moi-pap', 'plantain-egg', 'oatmeal', '!pancake-stack', 'boiled-egg', 'iced-tea', 'orange-juice'],
  'sugar-rush': ['doughnut', 'cupcake', 'brownie', 'churros', 'ice-cream', 'waffle', '!cheesecake', 'choc-milkshake', 'soft-drink', 'puff-puff'],
  'ofada-kitchen': ['ofada-rice', 'white-rice-stew', 'jollof', 'gizdodo', 'grilled-chicken', 'peppered-goat', '!asun', 'plantain', 'moi-moi', 'zobo'],
  'the-breakfast-room': ['pancake-stack', 'bread-omelette', 'yam-egg', 'plantain-egg', 'akara-pap', 'oatmeal', '!moi-moi-pap', 'orange-juice', 'iced-tea', 'boiled-egg'],
});

const PRICE_FACTORS = [1, 1.05, 0.95, 1.1];
const PLAN_IDS = Object.keys(MENU_PLANS);
const menuCache = new Map();

function roundPrice(value) {
  return Math.round(value / 50) * 50;
}

function buildMenu(restaurantId) {
  const plan = MENU_PLANS[restaurantId];
  if (!plan) return null;
  const factor = PRICE_FACTORS[PLAN_IDS.indexOf(restaurantId) % PRICE_FACTORS.length];

  const items = plan.map((entry) => {
    const soldOut = entry.startsWith('!');
    const dish = DISHES[soldOut ? entry.slice(1) : entry];
    return {
      id: `${restaurantId}__${dish.key}`,
      restaurantId,
      name: dish.name,
      description: dish.description,
      price: roundPrice(dish.price * factor),
      image: dish.image,
      section: dish.section,
      available: !soldOut,
    };
  });

  const sections = [];
  const popular = items.filter((item) => item.available).slice(0, 3);
  if (popular.length) sections.push({ id: 'popular', label: 'Popular', items: popular });
  MENU_SECTIONS.slice(1).forEach((section) => {
    const inSection = items.filter((item) => item.section === section.id);
    if (inSection.length) sections.push({ id: section.id, label: section.label, items: inSection });
  });

  return { menuId: restaurantId, sections, items, byId: new Map(items.map((item) => [item.id, item])) };
}

/** Returns { menuId, sections, items, byId } or null for an unknown restaurant. */
export function getMenu(restaurantId) {
  if (!menuCache.has(restaurantId)) menuCache.set(restaurantId, buildMenu(restaurantId));
  return menuCache.get(restaurantId);
}

/** Looks up one food item by its global id, e.g. "mama-ts-kitchen__jollof". */
export function findFoodItem(itemId) {
  if (typeof itemId !== 'string') return null;
  const separator = itemId.indexOf('__');
  if (separator < 1) return null;
  const menu = getMenu(itemId.slice(0, separator));
  return menu?.byId.get(itemId) ?? null;
}
