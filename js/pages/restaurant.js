import { createEl, createImage, qs, qsa } from '../utils/dom.js';
import { createIcon } from '../utils/icons.js';
import { pageUrl } from '../utils/paths.js';
import { formatDeliveryFee, formatNaira } from '../utils/formatters.js';
import { getParam, pluralise } from '../utils/helpers.js';
import { imageUrl } from '../data/images.js';
import { staggerIn } from '../utils/motion.js';
import { getCategory } from '../data/categories.js';
import { findFoodItem } from '../data/food-menus.js';
import { getMenuForRestaurant, getOpeningStatus, getRestaurantById } from '../services/restaurant-service.js';
import {
  CART_ERROR_MESSAGES, addItem, decrementItem, getCartTotals, getItemQuantity, incrementItem,
} from '../services/cart-service.js';
import { STORAGE_EVENT } from '../services/storage-service.js';
import { initFavouriteToggles, isFavourite } from '../features/favourites.js';
import { createFoodCard, updateFoodCardQuantity } from '../../components/food-card/food-card.js';
import { showToast } from '../../components/toast/toast.js';

function showNotFound(container) {
  document.title = 'Restaurant not found | RestaurantHub';
  container.replaceChildren(createEl('div', { className: 'container' }, [
    createEl('div', { className: 'empty-state' }, [
      createEl('h1', { className: 'empty-state__title', text: 'We could not find that restaurant' }),
      createEl('p', { text: 'The link may be old or mistyped. Browse the full list instead.' }),
      createEl('a', { className: 'btn btn--primary', text: 'See all restaurants', attrs: { href: pageUrl('home') } }),
    ]),
  ]));
}

function createMeta(icon, text, extraClass = '') {
  return createEl('li', { className: `meta-item ${extraClass}`.trim() }, [createIcon(icon, 16), createEl('span', { text })]);
}

function renderHero(restaurant) {
  const status = getOpeningStatus(restaurant);
  const category = getCategory(restaurant.category);
  const heart = createEl('button', {
    className: 'btn btn--ghost rhero__fav',
    attrs: {
      type: 'button', 'data-fav-toggle': '', 'data-id': restaurant.id, 'data-name': restaurant.name,
      'aria-pressed': String(isFavourite(restaurant.id)), 'aria-label': `Save ${restaurant.name} to favourites`,
    },
  }, [createIcon('heart', 18), createEl('span', { className: 'rhero__fav-text', text: 'Save' })]);

  const notice = !restaurant.available
    ? createEl('p', { className: 'notice notice--warn', text: 'This restaurant is not taking orders right now, so items cannot be added to the cart.' })
    : !status.isOpen
      ? createEl('p', { className: 'notice', text: 'Outside opening hours. This is a demo, so you can still place sample orders.' })
      : null;

  return createEl('section', { className: 'rhero' }, [
    createEl('div', { className: 'rhero__cover' }, [createImage({ src: imageUrl(restaurant.image, 1600, 640), alt: '', fallbackLabel: restaurant.name, eager: true })]),
    createEl('div', { className: 'container' }, [
      createEl('div', { className: 'rhero__panel' }, [
        createEl('div', { className: 'rhero__head' }, [
          createEl('div', {}, [
            createEl('p', { className: 'rhero__eyebrow', text: `${restaurant.cuisine} · ${category?.label ?? ''}` }),
            createEl('h1', { className: 'rhero__name', text: restaurant.name }),
          ]),
          heart,
        ]),
        createEl('p', { className: 'rhero__desc', text: restaurant.description }),
        createEl('ul', { className: 'meta-list' }, [
          createEl('li', { className: 'meta-item rating' }, [createIcon('star', 16), createEl('span', { text: `${restaurant.rating.toFixed(1)} sample rating` })]),
          createMeta('pin', restaurant.location),
          createMeta('clock', `${restaurant.deliveryTime} min`),
          createMeta('bag', formatDeliveryFee(restaurant.deliveryFee), restaurant.deliveryFee === 0 ? 'meta-item--good' : ''),
          createEl('li', { className: `status ${status.isOpen ? 'status--open' : 'status--closed'}` }, [
            createEl('strong', { text: status.label }), createEl('span', { text: status.detail }),
          ]),
        ]),
        notice,
      ]),
    ]),
  ]);
}

function renderMenu(restaurant, menu) {
  const orderable = restaurant.available;
  const nav = createEl('nav', { className: 'menu-nav', attrs: { 'aria-label': 'Menu sections' } }, [
    createEl('div', { className: 'menu-nav__row' }, menu.sections.map((section) => createEl('a', { className: 'menu-nav__link', text: section.label, attrs: { href: `#menu-${section.id}` } }))),
  ]);
  const sections = menu.sections.map((section) => createEl('section', { className: 'menu-section', attrs: { id: `menu-${section.id}`, 'aria-labelledby': `menu-title-${section.id}` } }, [
    createEl('h2', { className: 'menu-section__title', text: section.label, attrs: { id: `menu-title-${section.id}` } }),
    createEl('div', { className: 'menu-grid' }, section.items.map((item) => createFoodCard(item, { quantity: getItemQuantity(item.id), orderable }))),
  ]));
  return createEl('div', { className: 'container' }, [nav, createEl('div', { className: 'menu-sections', attrs: { 'data-menu': '' } }, sections)]);
}

function updateCartBar(bar) {
  const totals = getCartTotals();
  document.body.classList.toggle('has-cart-bar', totals.itemCount > 0);
  bar.hidden = totals.itemCount === 0;
  if (totals.itemCount === 0) return;
  qs('[data-cart-bar-text]', bar).textContent = `${pluralise(totals.itemCount, 'item')} in cart · ${formatNaira(totals.subtotal)}`;
}

function refreshCards(container) {
  qsa('[data-food-card]', container).forEach((card) => {
    const item = findFoodItem(card.dataset.itemId);
    if (item) updateFoodCardQuantity(card, item, getItemQuantity(item.id));
  });
}

export function init() {
  const root = qs('[data-restaurant-page]');
  const restaurant = getRestaurantById(getParam('id'));
  if (!root) return;
  if (!restaurant) {
    showNotFound(root);
    return;
  }
  const menu = getMenuForRestaurant(restaurant.id);
  document.title = `${restaurant.name} | RestaurantHub`;
  root.replaceChildren(renderHero(restaurant), menu ? renderMenu(restaurant, menu) : createEl('p', { className: 'container', text: 'This menu is not available yet.' }));

  const menuRoot = qs('[data-menu]', root);
  staggerIn(qsa('.rhero__panel > *, .menu-section:first-child .fcard', root), { y: 14, gap: 0.05, duration: 0.45, limit: 12 });
  const bar = qs('[data-cart-bar]');
  if (menuRoot) {
    menuRoot.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action]');
      const card = button?.closest('[data-food-card]');
      if (!button || !card) return;
      const itemId = card.dataset.itemId;
      const item = findFoodItem(itemId);
      const action = button.dataset.action;
      const result = action === 'decrease' ? decrementItem(itemId) : action === 'increase' ? incrementItem(itemId) : addItem(itemId);
      if (!result.ok) {
        showToast(CART_ERROR_MESSAGES[result.reason] ?? 'Could not update your cart.', { type: 'error' });
        return;
      }
      if (action === 'add') showToast(`${item.name} added to cart.`, { type: 'success' });
      refreshCards(menuRoot);
    });
  }
  window.addEventListener(STORAGE_EVENT, () => {
    if (menuRoot) refreshCards(menuRoot);
    if (bar) updateCartBar(bar);
  });
  if (bar) updateCartBar(bar);
  initFavouriteToggles();
}
