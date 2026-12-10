/**
 * Cart rules
 * - Only { itemId, quantity } is stored. Names and prices always come from the data files,
 *   so the cart can never contain a stale or edited price.
 * - Items are grouped by restaurant. Each restaurant in the cart adds ONE delivery fee,
 *   no matter how many items come from it.
 */
import { STORAGE_KEYS, readJSON, writeJSON } from './storage-service.js';
import { findFoodItem } from '../data/food-menus.js';
import { getRestaurantById } from './restaurant-service.js';

export const MAX_QUANTITY = 20;

export const CART_ERROR_MESSAGES = Object.freeze({
  'not-found': 'That item is no longer on the menu.',
  unavailable: 'That item is sold out right now.',
  'restaurant-closed': 'This restaurant is not taking orders right now.',
  max: `You can order up to ${MAX_QUANTITY} of one item.`,
  storage: 'Your browser blocked saving the cart. Check your storage settings.',
});

/** Reads the cart and drops anything invalid (unknown items, bad quantities, duplicates). */
function readEntries() {
  const raw = readJSON(STORAGE_KEYS.cart, [], Array.isArray);
  const merged = new Map();
  raw.forEach((entry) => {
    if (!entry || typeof entry.itemId !== 'string') return;
    const quantity = Number(entry.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) return;
    if (!findFoodItem(entry.itemId)) return;
    merged.set(entry.itemId, Math.min(MAX_QUANTITY, (merged.get(entry.itemId) ?? 0) + quantity));
  });
  return Array.from(merged, ([itemId, quantity]) => ({ itemId, quantity }));
}

function save(entries) {
  return writeJSON(STORAGE_KEYS.cart, entries);
}

export function addItem(itemId, amount = 1) {
  const item = findFoodItem(itemId);
  if (!item) return { ok: false, reason: 'not-found' };
  if (!item.available) return { ok: false, reason: 'unavailable' };
  if (!getRestaurantById(item.restaurantId)?.available) return { ok: false, reason: 'restaurant-closed' };

  const entries = readEntries();
  const existing = entries.find((entry) => entry.itemId === itemId);
  if (existing) {
    if (existing.quantity >= MAX_QUANTITY) return { ok: false, reason: 'max' };
    existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + amount);
  } else {
    entries.push({ itemId, quantity: Math.min(MAX_QUANTITY, amount) });
  }
  return save(entries) ? { ok: true, item } : { ok: false, reason: 'storage' };
}

/** Sets an exact quantity. 0 (or less) removes the item. */
export function setQuantity(itemId, quantity) {
  const entries = readEntries();
  const existing = entries.find((entry) => entry.itemId === itemId);
  if (!existing) return { ok: false, reason: 'not-found' };
  const next = Math.min(MAX_QUANTITY, Math.floor(Number(quantity)));
  const updated = next >= 1 ? entries.map((entry) => (entry.itemId === itemId ? { ...entry, quantity: next } : entry)) : entries.filter((entry) => entry.itemId !== itemId);
  return save(updated) ? { ok: true } : { ok: false, reason: 'storage' };
}

export function incrementItem(itemId) {
  return setQuantity(itemId, getItemQuantity(itemId) + 1);
}

export function decrementItem(itemId) {
  return setQuantity(itemId, getItemQuantity(itemId) - 1);
}

export function removeItem(itemId) {
  return setQuantity(itemId, 0);
}

export function clearCart() {
  return save([]);
}

export function getItemQuantity(itemId) {
  return readEntries().find((entry) => entry.itemId === itemId)?.quantity ?? 0;
}

export function getCartCount() {
  return readEntries().reduce((sum, entry) => sum + entry.quantity, 0);
}

/** [{ restaurant, lines: [{ item, quantity, lineTotal }], subtotal, deliveryFee, total }] in the order restaurants were added. */
export function getCartGroups() {
  const groups = new Map();
  readEntries().forEach(({ itemId, quantity }) => {
    const item = findFoodItem(itemId);
    const restaurant = getRestaurantById(item.restaurantId);
    if (!restaurant) return;
    if (!groups.has(restaurant.id)) groups.set(restaurant.id, { restaurant, lines: [], subtotal: 0, deliveryFee: restaurant.deliveryFee, total: 0 });
    const group = groups.get(restaurant.id);
    const lineTotal = item.price * quantity;
    group.lines.push({ item, quantity, lineTotal });
    group.subtotal += lineTotal;
    group.total = group.subtotal + group.deliveryFee;
  });
  return Array.from(groups.values());
}

export function getCartTotals(groups = getCartGroups()) {
  const subtotal = groups.reduce((sum, group) => sum + group.subtotal, 0);
  const deliveryTotal = groups.reduce((sum, group) => sum + group.deliveryFee, 0);
  const itemCount = groups.reduce((sum, group) => sum + group.lines.reduce((count, line) => count + line.quantity, 0), 0);
  return { itemCount, restaurantCount: groups.length, subtotal, deliveryTotal, total: subtotal + deliveryTotal };
}

/** Adds several items at once (used by Reorder). Returns how many were added and which were skipped. */
export function addMany(lines) {
  let added = 0;
  const skipped = [];
  lines.forEach(({ itemId, quantity }) => {
    const result = addItem(itemId, Math.max(1, Number(quantity) || 1));
    if (result.ok) added += 1;
    else skipped.push({ itemId, reason: result.reason });
  });
  return { added, skipped };
}
