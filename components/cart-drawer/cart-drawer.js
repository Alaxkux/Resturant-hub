import { createEl, createImage } from '../../js/utils/dom.js';
import { createIcon } from '../../js/utils/icons.js';
import { pageUrl } from '../../js/utils/paths.js';
import { formatNaira } from '../../js/utils/formatters.js';
import { pluralise } from '../../js/utils/helpers.js';
import { imageUrl } from '../../js/data/images.js';
import { CART_ERROR_MESSAGES, decrementItem, getCartGroups, getCartTotals, incrementItem, removeItem } from '../../js/services/cart-service.js';
import { STORAGE_EVENT } from '../../js/services/storage-service.js';
import { getCurrentUser } from '../../js/services/auth-service.js';
import { estimateOrderCoins } from '../../js/services/rewards-service.js';
import { createStepper } from '../food-card/food-card.js';
import { openModal } from '../modal/modal.js';
import { showToast } from '../toast/toast.js';

function renderBody(body) {
  const groups = getCartGroups();
  const totals = getCartTotals(groups);
  if (!groups.length) {
    body.replaceChildren(createEl('div', { className: 'empty-state empty-state--center' }, [
      createEl('h3', { className: 'empty-state__title', text: 'Your cart is empty' }),
      createEl('p', { text: 'Add something tasty and it will show up here.' }),
    ]));
    return;
  }
  const user = getCurrentUser();
  const coins = user ? estimateOrderCoins(user.id, totals.subtotal) : 0;
  body.replaceChildren(
    ...groups.map((group) => createEl('section', { className: 'drawer-group' }, [
      createEl('h3', { className: 'drawer-group__name', text: group.restaurant.name }),
      createEl('ul', {}, group.lines.map(({ item, quantity, lineTotal }) => createEl('li', { className: 'drawer-line', attrs: { 'data-item-id': item.id } }, [
        createEl('span', { className: 'drawer-line__img' }, [createImage({ src: imageUrl(item.image, 120, 120), alt: '', fallbackLabel: item.name })]),
        createEl('span', { className: 'drawer-line__info' }, [createEl('strong', { text: item.name }), createEl('span', { text: formatNaira(lineTotal) })]),
        createStepper(item, quantity),
        createEl('button', { className: 'cline__remove', attrs: { type: 'button', 'data-action': 'remove', 'aria-label': `Remove ${item.name}` } }, [createIcon('trash', 18)]),
      ]))),
      createEl('p', { className: 'order-group__fee' }, [createEl('span', { text: 'Delivery fee' }), createEl('span', { text: group.deliveryFee === 0 ? 'Free' : formatNaira(group.deliveryFee) })]),
    ])),
    createEl('dl', { className: 'totals drawer-totals' }, [
      createEl('dt', { text: `Items (${totals.itemCount})` }), createEl('dd', { text: formatNaira(totals.subtotal) }),
      createEl('dt', { text: `Delivery (${pluralise(totals.restaurantCount, 'restaurant')})` }), createEl('dd', { text: totals.deliveryTotal === 0 ? 'Free' : formatNaira(totals.deliveryTotal) }),
      createEl('dt', { className: 'totals__grand', text: 'Total' }), createEl('dd', { className: 'totals__grand', text: formatNaira(totals.total) }),
    ]),
    createEl('p', { className: 'summary__note', text: user ? `You will earn about ${coins} coins with this order.` : 'Log in to earn coins on this order.' }),
    createEl('div', { className: 'drawer-actions' }, [
      createEl('a', { className: 'btn btn--primary btn--block', text: 'Go to checkout', attrs: { href: pageUrl('checkout') } }),
      createEl('a', { className: 'btn btn--ghost btn--block', text: 'View full cart', attrs: { href: pageUrl('cart') } }),
    ]),
  );
}

let open = null;

/** Slide-in mini cart. Items can be changed here without leaving the page. */
export function openCartDrawer() {
  if (open) return open;
  const body = createEl('div', { className: 'drawer-body' });
  renderBody(body);
  const rerender = () => renderBody(body);
  window.addEventListener(STORAGE_EVENT, rerender);
  body.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    const itemId = button?.closest('[data-item-id]')?.dataset.itemId;
    if (!itemId) return;
    const result = button.dataset.action === 'increase' ? incrementItem(itemId) : button.dataset.action === 'decrease' ? decrementItem(itemId) : removeItem(itemId);
    if (!result.ok) showToast(CART_ERROR_MESSAGES[result.reason] ?? 'Could not update your cart.', { type: 'error' });
  });
  const modal = openModal({ title: 'Your cart', body, variant: 'drawer', onClose: () => { window.removeEventListener(STORAGE_EVENT, rerender); open = null; } });
  open = modal;
  return modal;
}
