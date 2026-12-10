import { createEl, qs } from '../utils/dom.js';
import { createIcon } from '../utils/icons.js';
import { pageUrl } from '../utils/paths.js';
import { getParam } from '../utils/helpers.js';
import { formatNaira } from '../utils/formatters.js';
import { getOrderByReference } from '../services/order-service.js';
import { requireLogin } from '../features/navigation.js';
import { createOrderDetails } from '../features/order-details.js';

export function init() {
  const user = requireLogin();
  const root = qs('[data-success-root]');
  if (!user || !root) return;

  const order = getOrderByReference(getParam('ref') ?? '', user.id);
  if (!order) {
    root.replaceChildren(createEl('div', { className: 'empty-state' }, [
      createEl('h1', { className: 'empty-state__title', text: 'We could not find that order' }),
      createEl('p', { text: 'It may belong to another account, or the link is incomplete. Your past orders are listed on the orders page.' }),
      createEl('a', { className: 'btn btn--primary', text: 'View my orders', attrs: { href: pageUrl('orders') } }),
    ]));
    return;
  }

  root.replaceChildren(
    createEl('div', { className: 'success-head' }, [
      createEl('span', { className: 'success-mark' }, [createIcon('check', 30)]),
      createEl('h1', { className: 'success-title', text: 'Your order has been placed successfully!' }),
      createEl('p', { className: 'success-ref', text: `Order reference: ${order.reference}` }),
    ]),
    createEl('p', { className: 'notice', text: 'This is a demonstration order saved only in your browser. No restaurant has received it and no payment was taken.' }),
    ...(order.coinsEarned || order.discount?.coins ? [createEl('p', { className: 'notice notice--good', text: `${order.discount?.coins ? `You saved ${formatNaira(order.discount.amount)} with ${order.discount.coins} coins. ` : ''}${order.coinsEarned ? `You earned ${order.coinsEarned} coins.` : ''}`.trim() })] : []),
    createOrderDetails(order),
    createEl('div', { className: 'success-actions' }, [
      createEl('a', { className: 'btn btn--primary', text: 'View my orders', attrs: { href: pageUrl('orders') } }),
      createEl('a', { className: 'btn btn--ghost', text: 'Continue exploring restaurants', attrs: { href: pageUrl('home') } }),
    ]),
  );
  document.title = 'Order placed | RestaurantHub';
}
