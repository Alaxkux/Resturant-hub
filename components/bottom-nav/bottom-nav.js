import { createEl, qs } from '../../js/utils/dom.js';
import { createIcon } from '../../js/utils/icons.js';
import { pageUrl } from '../../js/utils/paths.js';
import { STORAGE_EVENT } from '../../js/services/storage-service.js';
import { getCartCount } from '../../js/services/cart-service.js';

const ITEMS = [
  { id: 'home', label: 'Home', icon: 'home', page: 'home' },
  { id: 'rewards', label: 'Rewards', icon: 'coin', page: 'rewards' },
  { id: 'cart', label: 'Cart', icon: 'bag', page: 'cart' },
  { id: 'orders', label: 'Orders', icon: 'receipt', page: 'orders' },
  { id: 'profile', label: 'Profile', icon: 'user', page: 'profile' },
];

/** Thumb-friendly bar shown on phones (hidden by CSS from 768px up). */
export function initBottomNav() {
  if (qs('.bottom-nav')) return;
  const current = document.body.dataset.page;
  const badge = createEl('span', { className: 'count-badge', attrs: { hidden: true, 'data-bottom-cart-count': '' }, text: '0' });

  const buttons = ITEMS.map((item) => {
    const content = [createIcon(item.icon, 22), createEl('span', { className: 'bottom-nav__label', text: item.label })];
    if (item.id === 'cart') content.push(badge); // after the label, so the link reads "Cart 2"
    if (item.page) {
      const link = createEl('a', { className: 'bottom-nav__item', attrs: { href: pageUrl(item.page) } }, content);
      if (item.page === current) link.setAttribute('aria-current', 'page');
      return link;
    }
    const button = createEl('button', { className: 'bottom-nav__item', attrs: { type: 'button' } }, content);
    button.addEventListener('click', openSearch);
    return button;
  });

  document.body.append(createEl('nav', { className: 'bottom-nav', attrs: { 'aria-label': 'Quick navigation' } }, buttons));
  document.body.classList.add('has-bottom-nav');

  const renderCount = () => {
    const count = getCartCount();
    badge.textContent = count > 99 ? '99+' : String(count);
    badge.hidden = count === 0;
  };
  window.addEventListener(STORAGE_EVENT, renderCount);
  renderCount();
}
