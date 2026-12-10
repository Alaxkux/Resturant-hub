import { createEl, qs } from '../utils/dom.js';
import { pageUrl } from '../utils/paths.js';
import { formatDateTime, formatNaira } from '../utils/formatters.js';
import { pluralise } from '../utils/helpers.js';
import { STORAGE_EVENT } from '../services/storage-service.js';
import { canCancel, cancelOrder, getOrdersForUser } from '../services/order-service.js';
import { addMany } from '../services/cart-service.js';
import { goTo } from '../features/navigation.js';
import { requireLogin } from '../features/navigation.js';
import { createOrderDetails, createStatusBadge } from '../features/order-details.js';
import { confirmDialog, openModal } from '../../components/modal/modal.js';
import { showToast } from '../../components/toast/toast.js';

function summariseItems(order) {
  const items = order.groups.flatMap((group) => group.items);
  const names = items.slice(0, 2).map((item) => `${item.quantity} × ${item.name}`).join(', ');
  const extra = items.length - 2;
  return extra > 0 ? `${names} and ${extra} more` : names;
}

function createOrderCard(order) {
  return createEl('article', { className: 'ocard', attrs: { 'data-reference': order.reference } }, [
    createEl('header', { className: 'ocard__head' }, [
      createEl('div', {}, [createEl('h2', { className: 'ocard__ref', text: order.reference }), createEl('p', { className: 'ocard__date', text: formatDateTime(order.createdAt) })]),
      createStatusBadge(order),
    ]),
    createEl('p', { className: 'ocard__restaurants', text: order.groups.map((group) => group.restaurantName).join(' · ') }),
    createEl('p', { className: 'ocard__items', text: summariseItems(order) }),
    createEl('footer', { className: 'ocard__foot' }, [
      createEl('strong', { className: 'ocard__total', text: formatNaira(order.total) }),
      createEl('button', { className: 'btn btn--ghost btn--sm', text: 'View details', attrs: { type: 'button', 'data-action': 'details' } }),
    ]),
  ]);
}

export function init() {
  const user = requireLogin();
  const list = qs('[data-orders-list]');
  const empty = qs('[data-orders-empty]');
  const count = qs('[data-orders-count]');
  if (!user || !list || !empty || !count) return;

  function render() {
    const orders = getOrdersForUser(user.id);
    list.replaceChildren(...orders.map(createOrderCard));
    list.hidden = orders.length === 0;
    empty.hidden = orders.length > 0;
    count.textContent = orders.length ? pluralise(orders.length, 'demo order') : '';
  }

  function showDetails(reference) {
    const order = getOrdersForUser(user.id).find((candidate) => candidate.reference === reference);
    if (!order) return;
    const body = createEl('div', {}, [createOrderDetails(order)]);
    const modal = openModal({ title: 'Order details', body });
    const reorder = createEl('button', { className: 'btn btn--primary btn--block', text: 'Order this again', attrs: { type: 'button' } });
    reorder.addEventListener('click', () => {
      const lines = order.groups.flatMap((group) => group.items.map((item) => ({ itemId: item.itemId, quantity: item.quantity })));
      const { added, skipped } = addMany(lines);
      modal.close();
      if (!added) { showToast('Those items are not available right now.', { type: 'error' }); return; }
      showToast(skipped.length ? `Added ${added} items. ${skipped.length} are unavailable right now.` : 'Added to your cart.', { type: 'success' });
      goTo('cart');
    });
    body.append(reorder);
    if (!canCancel(order)) return;
    const cancel = createEl('button', { className: 'btn btn--danger btn--block', text: 'Cancel this order', attrs: { type: 'button' } });
    cancel.addEventListener('click', async () => {
      const confirmed = await confirmDialog({ title: 'Cancel this order?', message: 'This demo order will be marked as cancelled.', confirmLabel: 'Cancel order', cancelLabel: 'Keep order', danger: true });
      if (!confirmed) return;
      const result = cancelOrder(order.reference, user.id);
      showToast(result.ok ? 'Order cancelled.' : 'This order can no longer be cancelled.', { type: result.ok ? 'success' : 'error' });
      modal.close();
    });
    body.append(cancel);
  }

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="details"]');
    const card = button?.closest('[data-reference]');
    if (card) showDetails(card.dataset.reference);
  });

  window.addEventListener(STORAGE_EVENT, render);
  window.setInterval(render, 20000); // simulated order status changes with time
  render();
  qs('[data-orders-browse]')?.setAttribute('href', pageUrl('home'));
}
