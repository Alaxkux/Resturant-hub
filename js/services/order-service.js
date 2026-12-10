/**
 * Demo orders. Nothing is sent to a restaurant: orders are saved in this browser only.
 * Order status is SIMULATED from the time since the order was placed (see STAGES below).
 */
import { STORAGE_KEYS, readJSON, writeJSON } from './storage-service.js';
import { clearCart, getCartGroups, getCartTotals } from './cart-service.js';
import { generateOrderRef } from '../utils/helpers.js';
import { estimateOrderCoins, previewRedemption, reverseOrder, settleOrder } from './rewards-service.js';

export const ORDER_STATUS = Object.freeze({
  placed: 'Order placed',
  preparing: 'Preparing',
  ready: 'Ready for pickup',
  completed: 'Completed',
  cancelled: 'Cancelled',
});

export const PAYMENT_METHODS = Object.freeze({
  pod: 'Pay on delivery',
  demo: 'Demo payment (simulated)',
});

/** Minutes after placing when each simulated stage begins. */
const STAGES = [
  { status: 'completed', minutes: 6 },
  { status: 'ready', minutes: 3 },
  { status: 'preparing', minutes: 1 },
];

const isOrderList = (value) => Array.isArray(value);

function isValidOrder(order) {
  return Boolean(order)
    && typeof order.reference === 'string'
    && typeof order.userId === 'string'
    && typeof order.createdAt === 'string'
    && Array.isArray(order.groups)
    && typeof order.total === 'number';
}

function readOrders() {
  return readJSON(STORAGE_KEYS.orders, [], isOrderList).filter(isValidOrder);
}

export function getOrderStatus(order, now = Date.now()) {
  if (order.cancelledAt) return 'cancelled';
  const minutes = (now - Date.parse(order.createdAt)) / 60000;
  const stage = STAGES.find((candidate) => minutes >= candidate.minutes);
  return stage ? stage.status : 'placed';
}

export function canCancel(order, now = Date.now()) {
  return ['placed', 'preparing'].includes(getOrderStatus(order, now));
}

export function getOrdersForUser(userId) {
  return readOrders()
    .filter((order) => order.userId === userId)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function getOrderByReference(reference, userId) {
  return readOrders().find((order) => order.reference === reference && order.userId === userId) ?? null;
}

/** Creates an order from the current cart, saves it, then empties the cart. */
export function createOrder({ user, customerName, phone, location, instructions, paymentMethod, redeemCoins = 0 }) {
  const groups = getCartGroups();
  if (!groups.length) return { ok: false, reason: 'empty' };
  if (groups.some((group) => !group.restaurant.available)) return { ok: false, reason: 'restaurant-closed' };
  if (!Object.prototype.hasOwnProperty.call(PAYMENT_METHODS, paymentMethod)) return { ok: false, reason: 'payment' };

  const totals = getCartTotals(groups);
  const orders = readOrders();
  const redemption = previewRedemption(user.id, redeemCoins, totals.subtotal);
  const coinsEarned = estimateOrderCoins(user.id, totals.subtotal - redemption.discount);
  const reference = generateOrderRef(new Set(orders.map((existing) => existing.reference)));
  const order = {
    reference,
    userId: user.id,
    createdAt: new Date().toISOString(),
    customer: { name: customerName.trim(), phone: phone.trim() },
    delivery: { location: location.trim(), instructions: instructions.trim() },
    payment: { method: paymentMethod, label: PAYMENT_METHODS[paymentMethod], simulated: true },
    groups: groups.map((group) => ({
      restaurantId: group.restaurant.id,
      restaurantName: group.restaurant.name,
      subtotal: group.subtotal,
      deliveryFee: group.deliveryFee,
      items: group.lines.map((line) => ({
        itemId: line.item.id,
        name: line.item.name,
        unitPrice: line.item.price,
        quantity: line.quantity,
        lineTotal: line.lineTotal,
      })),
    })),
    subtotal: totals.subtotal,
    deliveryTotal: totals.deliveryTotal,
    discount: { coins: redemption.coins, amount: redemption.discount },
    coinsEarned,
    total: totals.total - redemption.discount,
    cancelledAt: null,
  };

  if (!writeJSON(STORAGE_KEYS.orders, [...orders, order])) return { ok: false, reason: 'storage' };
  settleOrder(user.id, { reference, redeemCoins: redemption.coins, earnCoins: coinsEarned });
  clearCart();
  return { ok: true, order };
}

export function cancelOrder(reference, userId) {
  const orders = readOrders();
  const target = orders.find((order) => order.reference === reference && order.userId === userId);
  if (!target) return { ok: false, reason: 'not-found' };
  if (!canCancel(target)) return { ok: false, reason: 'too-late' };
  const updated = orders.map((order) => (order === target ? { ...order, cancelledAt: new Date().toISOString() } : order));
  if (!writeJSON(STORAGE_KEYS.orders, updated)) return { ok: false, reason: 'storage' };
  reverseOrder(userId, { reference, redeemCoins: target.discount?.coins ?? 0, earnCoins: target.coinsEarned ?? 0 });
  return { ok: true };
}
