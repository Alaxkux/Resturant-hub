import { createEl } from '../utils/dom.js';
import { formatDateTime, formatNaira } from '../utils/formatters.js';
import { ORDER_STATUS, getOrderStatus } from '../services/order-service.js';

const STEPS = ['placed', 'preparing', 'ready', 'completed'];

/** Four-step progress line. A cancelled order shows one clear message instead. */
export function createTimeline(order) {
  const status = getOrderStatus(order);
  if (status === 'cancelled') return createEl('p', { className: 'timeline-cancelled', text: 'This order was cancelled.' });
  const at = STEPS.indexOf(status);
  return createEl('ol', { className: 'timeline', attrs: { 'aria-label': `Order progress: ${ORDER_STATUS[status]}` } }, STEPS.map((step, index) => createEl('li', { className: `timeline__step${index < at ? ' is-done' : ''}${index === at ? ' is-current' : ''}`, attrs: index === at ? { 'aria-current': 'step' } : {} }, [
    createEl('span', { className: 'timeline__dot', attrs: { 'aria-hidden': 'true' } }), createEl('span', { text: ORDER_STATUS[step] }),
  ])));
}

export function createStatusBadge(order) {
  const status = getOrderStatus(order);
  return createEl('span', { className: `status-badge status-badge--${status}`, text: ORDER_STATUS[status] });
}

function row(label, value) {
  return [createEl('dt', { text: label }), createEl('dd', { text: value })];
}

/** Full order breakdown, shared by the success page and the order-details dialog. Built with textContent only. */
export function createOrderDetails(order) {
  const summary = createEl('dl', { className: 'detail-list' }, [
    ...row('Order reference', order.reference),
    ...row('Placed on', formatDateTime(order.createdAt)),
    ...row('Customer', order.customer.name),
    ...row('Phone', order.customer.phone),
    ...row('Delivery address', order.delivery.location),
    ...(order.delivery.instructions ? row('Instructions', order.delivery.instructions) : []),
    ...row('Payment', `${order.payment.label}${order.payment.simulated ? ' (no real payment taken)' : ''}`),
  ]);
  const statusRow = createEl('div', { className: 'order-status-row' }, [createEl('span', { className: 'order-status-row__label', text: 'Status' }), createStatusBadge(order)]);
  const timeline = createTimeline(order);

  const groups = order.groups.map((group) => createEl('section', { className: 'order-group' }, [
    createEl('h3', { className: 'order-group__name', text: group.restaurantName }),
    createEl('ul', { className: 'order-lines' }, group.items.map((item) => createEl('li', { className: 'order-line' }, [
      createEl('span', { text: `${item.quantity} × ${item.name}` }),
      createEl('span', { text: formatNaira(item.lineTotal) }),
    ]))),
    createEl('p', { className: 'order-group__fee' }, [createEl('span', { text: 'Delivery fee' }), createEl('span', { text: group.deliveryFee === 0 ? 'Free' : formatNaira(group.deliveryFee) })]),
  ]));

  const totals = createEl('dl', { className: 'totals' }, [
    ...row('Items subtotal', formatNaira(order.subtotal)),
    ...row('Delivery', order.deliveryTotal === 0 ? 'Free' : formatNaira(order.deliveryTotal)),
    ...(order.discount?.amount ? [createEl('dt', { className: 'totals__saving', text: `Coin discount (${order.discount.coins} coins)` }), createEl('dd', { className: 'totals__saving', text: `−${formatNaira(order.discount.amount)}` })] : []),
    createEl('dt', { className: 'totals__grand', text: 'Total' }),
    createEl('dd', { className: 'totals__grand', text: formatNaira(order.total) }),
  ]);

  const coinNote = order.coinsEarned ? createEl('p', { className: 'coin-note', text: order.cancelledAt ? 'Coins from this order were returned when it was cancelled.' : `You earned ${order.coinsEarned} coins with this order.` }) : null;
  return createEl('div', { className: 'order-details' }, [createEl('h2', { className: 'visually-hidden', text: 'Order summary' }), summary, statusRow, timeline, ...groups, totals, coinNote]);
}
