import { STORAGE_KEYS, readJSON, writeJSON } from '../services/storage-service.js';
import { createEl, clearNode } from '../utils/dom.js';
import { formatRelativeTime } from '../utils/formatters.js';
import { uid } from '../utils/helpers.js';

const isList = (value) => Array.isArray(value) && value.every((item) => item && typeof item.id === 'string' && typeof item.title === 'string');

function seedNotifications() {
  const now = new Date().toISOString();
  return [
    { id: 'seed-welcome', title: 'Welcome to RestaurantHub', body: 'Browse campus food spots, save favourites and place demo orders.', createdAt: now, read: false },
    { id: 'seed-discover', title: 'Discover new campus restaurants', body: 'Sample spots from bakeries to suya stands are listed on the homepage.', createdAt: now, read: false },
    { id: 'seed-favourite', title: 'Your favourite restaurant is available', body: 'Tap the heart on a restaurant to save it. Saved places appear on your Favourites page.', createdAt: now, read: false },
  ];
}

/** Returns notifications, newest first. The first visit stores the starter notifications. */
export function getNotifications() {
  const stored = readJSON(STORAGE_KEYS.notifications, null, isList);
  if (stored) return stored.slice().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const seeded = seedNotifications();
  writeJSON(STORAGE_KEYS.notifications, seeded);
  return seeded;
}

export function getUnreadCount() {
  return getNotifications().filter((item) => !item.read).length;
}

export function addNotification({ title, body }) {
  const list = getNotifications();
  return writeJSON(STORAGE_KEYS.notifications, [{ id: uid('note'), title, body, createdAt: new Date().toISOString(), read: false }, ...list].slice(0, 30));
}

export function markAsRead(id) {
  return writeJSON(STORAGE_KEYS.notifications, getNotifications().map((item) => (item.id === id ? { ...item, read: true } : item)));
}

export function markAllAsRead() {
  return writeJSON(STORAGE_KEYS.notifications, getNotifications().map((item) => ({ ...item, read: true })));
}

/** Draws the list into the header panel and updates the unread badge. */
export function renderNotificationPanel({ list, badge, markAllButton }) {
  const items = getNotifications();
  const unread = items.filter((item) => !item.read).length;

  badge.textContent = unread > 9 ? '9+' : String(unread);
  badge.hidden = unread === 0;
  badge.closest('button')?.setAttribute('aria-label', unread ? `Notifications, ${badge.textContent} unread` : 'Notifications');
  markAllButton.disabled = unread === 0;
  clearNode(list);

  if (!items.length) {
    list.append(createEl('li', { className: 'notif-empty', text: 'You are all caught up.' }));
    return;
  }
  items.forEach((item) => {
    const button = createEl('button', { className: `notif-item${item.read ? '' : ' is-unread'}`, attrs: { type: 'button', 'data-notification-id': item.id, 'aria-label': `${item.title}${item.read ? '' : ', unread. Mark as read'}` } }, [
      createEl('span', { className: 'notif-item__dot', attrs: { 'aria-hidden': 'true' } }),
      createEl('span', { className: 'notif-item__text' }, [
        createEl('span', { className: 'notif-item__title', text: item.title }),
        createEl('span', { className: 'notif-item__body', text: item.body }),
        createEl('span', { className: 'notif-item__time', text: formatRelativeTime(item.createdAt) }),
      ]),
    ]);
    list.append(createEl('li', {}, [button]));
  });
}
