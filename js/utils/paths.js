/**
 * Central path handling.
 * Every page declares where the project root is relative to itself:
 *   index.html          -> <body data-root="./">
 *   pages/cart.html     -> <body data-root="../">
 * All fetches, links and image sources are built from that one value.
 */
export const PAGES = Object.freeze({
  home: 'index.html',
  login: 'pages/login.html',
  register: 'pages/register.html',
  restaurant: 'pages/restaurant.html',
  favourites: 'pages/favourites.html',
  cart: 'pages/cart.html',
  checkout: 'pages/checkout.html',
  'order-success': 'pages/order-success.html',
  orders: 'pages/orders.html',
  profile: 'pages/profile.html',
});

export function getRoot() {
  return document.body?.dataset.root ?? './';
}

export function resolvePath(path) {
  return getRoot() + String(path).replace(/^\.?\//, '');
}

export function isPageKey(key) {
  return typeof key === 'string' && Object.prototype.hasOwnProperty.call(PAGES, key);
}

/** Builds a URL to a known page, with optional query parameters. */
export function pageUrl(key, params = {}) {
  const target = isPageKey(key) ? PAGES[key] : PAGES.home;
  const query = new URLSearchParams(params).toString();
  return resolvePath(target) + (query ? `?${query}` : '');
}

/** Turns every [data-link] into an href and every [data-src] into an img src, inside `scope`. */
export function applyPaths(scope = document) {
  scope.querySelectorAll('[data-link]').forEach((node) => {
    node.setAttribute('href', resolvePath(node.dataset.link));
  });
  scope.querySelectorAll('[data-src]').forEach((node) => {
    node.setAttribute('src', resolvePath(node.dataset.src));
  });
}
