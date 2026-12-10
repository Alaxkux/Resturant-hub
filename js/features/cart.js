import { createEl, createImage, qs } from '../utils/dom.js';
import { createIcon } from '../utils/icons.js';
import { pageUrl } from '../utils/paths.js';
import { formatNaira } from '../utils/formatters.js';
import { pluralise } from '../utils/helpers.js';
import { imageUrl } from '../data/images.js';
import {
  CART_ERROR_MESSAGES, clearCart, decrementItem, getCartGroups, getCartTotals, incrementItem, removeItem,
} from '../services/cart-service.js';
import { STORAGE_EVENT } from '../services/storage-service.js';
import { getCurrentUser } from '../services/auth-service.js';
import { estimateOrderCoins } from '../services/rewards-service.js';
import { createStepper } from '../../components/food-card/food-card.js';
import { confirmDialog } from '../../components/modal/modal.js';
import { showToast } from '../../components/toast/toast.js';

function createLine({ item, quantity, lineTotal }) {
  return createEl('li', { className: 'cline', attrs: { 'data-item-id': item.id } }, [
    createEl('div', { className: 'cline__media' }, [createImage({ src: imageUrl(item.image, 160, 160), alt: '', fallbackLabel: item.name })]),
    createEl('div', { className: 'cline__info' }, [
      createEl('p', { className: 'cline__name', text: item.name }),
      createEl('p', { className: 'cline__unit', text: `${formatNaira(item.price)} each` }),
    ]),
    createStepper(item, quantity),
    createEl('p', { className: 'cline__total', text: formatNaira(lineTotal) }),
    createEl('button', { className: 'cline__remove', attrs: { type: 'button', 'data-action': 'remove', 'aria-label': `Remove ${item.name} from cart` } }, [createIcon('trash', 18)]),
  ]);
}

function createGroup(group) {
  return createEl('section', { className: 'cgroup' }, [
    createEl('header', { className: 'cgroup__head' }, [
      createEl('h2', { className: 'cgroup__name' }, [createEl('a', { text: group.restaurant.name, attrs: { href: pageUrl('restaurant', { id: group.restaurant.id }) } })]),
      createEl('p', { className: 'cgroup__loc', text: group.restaurant.location }),
    ]),
    createEl('ul', { className: 'cgroup__lines' }, group.lines.map(createLine)),
    createEl('dl', { className: 'cgroup__totals' }, [
      createEl('dt', { text: 'Items from this restaurant' }), createEl('dd', { text: formatNaira(group.subtotal) }),
      createEl('dt', { text: 'Delivery fee (one per restaurant)' }), createEl('dd', { text: group.deliveryFee === 0 ? 'Free' : formatNaira(group.deliveryFee) }),
    ]),
  ]);
}

function createSummary(groups, totals) {
  const feeRows = groups.flatMap((group) => [
    createEl('dt', { className: 'totals__sub', text: group.restaurant.name }),
    createEl('dd', { className: 'totals__sub', text: group.deliveryFee === 0 ? 'Free' : formatNaira(group.deliveryFee) }),
  ]);
  return createEl('div', { className: 'summary' }, [
    createEl('h2', { className: 'summary__title', text: 'Order summary' }),
    createEl('dl', { className: 'totals' }, [
      createEl('dt', { text: `Items (${totals.itemCount})` }), createEl('dd', { text: formatNaira(totals.subtotal) }),
      createEl('dt', { text: `Delivery (${pluralise(totals.restaurantCount, 'restaurant')})` }), createEl('dd', { text: totals.deliveryTotal === 0 ? 'Free' : formatNaira(totals.deliveryTotal) }),
      ...feeRows,
      createEl('dt', { className: 'totals__grand', text: 'Total' }), createEl('dd', { className: 'totals__grand', text: formatNaira(totals.total) }),
    ]),
    createEl('p', { className: 'summary__note', text: 'You pay one delivery fee for each restaurant in your cart, not one per item.' }),
    createEl('p', { className: 'summary__note summary__note--coins', text: getCurrentUser() ? `Earn about ${estimateOrderCoins(getCurrentUser().id, totals.subtotal)} coins with this order, and use your coins for a discount at checkout.` : 'Log in to earn coins and use them for discounts at checkout.' }),
    createEl('a', { className: 'btn btn--primary btn--block', text: 'Go to checkout', attrs: { href: pageUrl('checkout') } }),
    createEl('button', { className: 'btn btn--ghost btn--block', text: 'Clear cart', attrs: { type: 'button', 'data-action': 'clear' } }),
  ]);
}

export function init() {
  const layout = qs('[data-cart-layout]');
  const groupsEl = qs('[data-cart-groups]');
  const summaryEl = qs('[data-cart-summary]');
  const empty = qs('[data-cart-empty]');
  if (!layout || !groupsEl || !summaryEl || !empty) return;

  function render() {
    const groups = getCartGroups();
    const totals = getCartTotals(groups);
    layout.hidden = groups.length === 0;
    empty.hidden = groups.length > 0;
    groupsEl.replaceChildren(...groups.map(createGroup));
    summaryEl.replaceChildren(createSummary(groups, totals));
  }

  layout.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const itemId = button.closest('[data-item-id]')?.dataset.itemId;
    const action = button.dataset.action;

    if (action === 'clear') {
      const confirmed = await confirmDialog({ title: 'Clear your cart?', message: 'All items will be removed from your cart.', confirmLabel: 'Clear cart', danger: true });
      if (confirmed) {
        clearCart();
        showToast('Cart cleared.');
      }
      return;
    }
    if (!itemId) return;
    const result = action === 'increase' ? incrementItem(itemId) : action === 'decrease' ? decrementItem(itemId) : removeItem(itemId);
    if (!result.ok) showToast(CART_ERROR_MESSAGES[result.reason] ?? 'Could not update your cart.', { type: 'error' });
  });

  window.addEventListener(STORAGE_EVENT, render);
  render();
}
