import { createEl, qs, setFormMessage, showFormErrors } from '../utils/dom.js';
import { pageUrl } from '../utils/paths.js';
import { formatNaira } from '../utils/formatters.js';
import { hasErrors, validateFullName, validatePhone, validateRequired } from '../utils/validators.js';
import { REWARDS } from '../data/rewards-config.js';
import { getAllRestaurants } from '../services/restaurant-service.js';
import { getCartGroups, getCartTotals } from '../services/cart-service.js';
import { PAYMENT_METHODS, createOrder } from '../services/order-service.js';
import { estimateOrderCoins, getSummary, previewRedemption } from '../services/rewards-service.js';
import { requireLogin } from './navigation.js';
import { addNotification } from './notifications.js';
import { showToast } from '../../components/toast/toast.js';

const ORDER_ERRORS = {
  empty: 'Your cart is empty, so there is nothing to order.',
  'restaurant-closed': 'One of the restaurants in your cart is not taking orders right now.',
  payment: 'Choose a payment method.',
  storage: 'Your browser blocked saving the order. Check your storage settings.',
};

function validate(values) {
  return {
    customerName: validateFullName(values.customerName),
    phone: validatePhone(values.phone),
    location: validateRequired(values.location, 'Enter a delivery location.', { min: 3, max: 120 }),
    instructions: values.instructions.length > 200 ? 'Keep instructions under 200 characters.' : '',
    paymentMethod: Object.prototype.hasOwnProperty.call(PAYMENT_METHODS, values.paymentMethod) ? '' : 'Choose a payment method.',
  };
}

function renderSummary(container, groups, totals, { discount, earn }) {
  const lines = groups.map((group) => createEl('section', { className: 'ck-group' }, [
    createEl('h3', { className: 'ck-group__name', text: group.restaurant.name }),
    createEl('ul', { className: 'order-lines' }, group.lines.map((line) => createEl('li', { className: 'order-line' }, [
      createEl('span', { text: `${line.quantity} × ${line.item.name}` }),
      createEl('span', { text: formatNaira(line.lineTotal) }),
    ]))),
    createEl('p', { className: 'order-group__fee' }, [createEl('span', { text: 'Delivery fee' }), createEl('span', { text: group.deliveryFee === 0 ? 'Free' : formatNaira(group.deliveryFee) })]),
  ]));
  const rows = [
    createEl('dt', { text: 'Subtotal' }), createEl('dd', { text: formatNaira(totals.subtotal) }),
    createEl('dt', { text: 'Delivery' }), createEl('dd', { text: totals.deliveryTotal === 0 ? 'Free' : formatNaira(totals.deliveryTotal) }),
  ];
  if (discount > 0) rows.push(createEl('dt', { className: 'totals__saving', text: 'Coin discount' }), createEl('dd', { className: 'totals__saving', text: `−${formatNaira(discount)}` }));
  rows.push(createEl('dt', { className: 'totals__grand', text: 'Total' }), createEl('dd', { className: 'totals__grand', text: formatNaira(totals.total - discount) }));
  container.replaceChildren(
    createEl('h2', { className: 'summary__title', text: 'Order summary' }), ...lines,
    createEl('dl', { className: 'totals' }, rows),
    createEl('p', { className: 'summary__note', text: `You will earn about ${earn} coins with this order.` }),
  );
}

export function init() {
  const user = requireLogin();
  if (!user) return;

  const layout = qs('[data-checkout-layout]');
  const empty = qs('[data-checkout-empty]');
  const form = qs('[data-checkout-form]');
  const summary = qs('[data-checkout-summary]');
  const places = qs('#campus-places');
  if (!layout || !empty || !form || !summary) return;

  const groups = getCartGroups();
  if (!groups.length) {
    layout.hidden = true;
    empty.hidden = false;
    return;
  }
  const totals = getCartTotals(groups);

  // ---- coins ----
  const box = qs('[data-rewards-box]', form);
  const line = qs('[data-coin-line]', form);
  const sliderWrap = qs('[data-coin-slider]', form);
  const slider = form.elements.redeemCoins;
  const output = qs('[data-coin-output]', form);
  const hint = qs('[data-coin-hint]', form);
  const balance = getSummary(user.id).balance;
  const offer = previewRedemption(user.id, Infinity, totals.subtotal);
  let current = { discount: 0, coins: 0 };

  function refresh() {
    current = previewRedemption(user.id, slider ? Number(slider.value) : 0, totals.subtotal);
    if (output) output.textContent = current.coins > 0 ? `${current.coins} (saves ${formatNaira(current.discount)})` : String(slider ? slider.value : 0);
    if (hint) hint.textContent = Number(slider?.value) > 0 && current.coins === 0 ? `Use at least ${REWARDS.minRedeem} coins.` : `You can use up to ${offer.maxCoins} coins on this order.`;
    renderSummary(summary, groups, totals, { discount: current.discount, earn: estimateOrderCoins(user.id, totals.subtotal - current.discount) });
  }

  if (box) {
    box.hidden = false;
    if (offer.canRedeem) {
      line.textContent = `You have ${balance} coins. Each coin takes ${formatNaira(REWARDS.coinValue)} off your food (delivery is not discounted).`;
      sliderWrap.hidden = false;
      slider.max = String(offer.maxCoins);
      slider.addEventListener('input', refresh);
    } else {
      line.textContent = balance < REWARDS.minRedeem
        ? `You have ${balance} coins. Coins can be used from ${REWARDS.minRedeem}. Watch a sample ad on the Rewards page to earn more.`
        : 'This order is too small for a coin discount.';
    }
  }
  refresh();

  if (places) {
    Array.from(new Set(getAllRestaurants().map((restaurant) => restaurant.location))).sort().forEach((location) => places.append(createEl('option', { attrs: { value: location } })));
  }
  form.elements.customerName.value = user.fullName;
  form.elements.phone.value = user.phone;

  const message = qs('[data-form-message]', form);
  const button = qs('[type="submit"]', form);
  let submitting = false;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (submitting) return;
    setFormMessage(message, '');

    const data = new FormData(form);
    const values = {
      customerName: String(data.get('customerName') ?? ''),
      phone: String(data.get('phone') ?? ''),
      location: String(data.get('location') ?? ''),
      instructions: String(data.get('instructions') ?? '').trim(),
      paymentMethod: String(data.get('paymentMethod') ?? ''),
    };
    const errors = validate(values);
    showFormErrors(form, errors);
    if (hasErrors(errors)) return;

    submitting = true;
    button.disabled = true;
    const result = createOrder({ user, ...values, redeemCoins: current.coins });
    if (!result.ok) {
      submitting = false;
      button.disabled = false;
      setFormMessage(message, ORDER_ERRORS[result.reason] ?? 'Could not place the order. Please try again.', 'error');
      return;
    }
    const { order } = result;
    addNotification({ title: 'Your demo order has been placed', body: `Order ${order.reference} is saved in this browser. You earned ${order.coinsEarned} coins.${order.discount.coins ? ` You saved ${formatNaira(order.discount.amount)} with coins.` : ''}` });
    showToast('Demo order placed.', { type: 'success' });
    window.location.assign(pageUrl('order-success', { ref: order.reference }));
  });
}
