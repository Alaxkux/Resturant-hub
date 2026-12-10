import { createEl, qs, qsa } from '../../js/utils/dom.js';
import { createIcon } from '../../js/utils/icons.js';
import { pageUrl } from '../../js/utils/paths.js';
import { debounce } from '../../js/utils/helpers.js';
import { canAnimate, play } from '../../js/utils/motion.js';
import { STORAGE_EVENT } from '../../js/services/storage-service.js';
import { getCartCount } from '../../js/services/cart-service.js';
import { getCurrentUser, logout } from '../../js/services/auth-service.js';
import { getFirstName, getInitials } from '../../js/services/user-service.js';
import { markAllAsRead, markAsRead, renderNotificationPanel } from '../../js/features/notifications.js';
import { getSuggestions } from '../../js/features/suggestions.js';
import { getSummary } from '../../js/services/rewards-service.js';
import { openCartDrawer } from '../cart-drawer/cart-drawer.js';

const DESKTOP_QUERY = '(min-width: 1024px)';

/** Runs one piece of header setup. A problem in one part is logged but never stops the rest of the page. */
function safely(name, task) {
  try {
    task();
  } catch (error) {
    console.error(`Header: "${name}" failed`, error);
  }
}

/** Wires up the header after header.html has been inserted into the page. */
export function initHeader(root = document) {
  const header = qs('[data-header]', root);
  if (!header) {
    console.error('Header: header.html did not contain [data-header]. A stale cached copy is the usual cause; hard refresh with Ctrl+Shift+R.');
    return;
  }
  const popovers = createPopoverGroup();
  safely('active links', () => markActiveLinks(header));
  safely('menu', () => initMenuToggle(header));
  safely('search', () => initSearch(header));
  safely('account', () => initAccount(header, popovers));
  safely('notifications', () => initNotifications(header, popovers));
  safely('offset', () => initHeaderOffset(header));
  safely('cart badge', () => renderCartCount(header));
  safely('cart drawer', () => initCartDrawer(header));
  safely('coins', () => renderCoins(header));

  window.addEventListener(STORAGE_EVENT, () => {
    safely('cart badge', () => renderCartCount(header));
    safely('account', () => renderAccount(header));
    safely('coins', () => renderCoins(header));
  });
}

function markActiveLinks(header) {
  const active = document.body.dataset.page;
  qsa('[data-nav]', header).forEach((link) => {
    if (link.dataset.nav === active) link.setAttribute('aria-current', 'page');
  });
}

/** Dropdown panels: one open at a time; closed by outside click or Escape. They ease in with Motion. */
function createPopoverGroup() {
  const items = [];
  const isOpen = (item) => !item.panel.hasAttribute('hidden');
  const setOpen = (item, open) => {
    item.toggle.setAttribute('aria-expanded', String(open));
    item.panel.toggleAttribute('hidden', !open);
    if (open) {
      if (item.onOpen) item.onOpen();
      play(item.panel, { opacity: [0, 1], y: [-8, 0], scale: [0.97, 1] }, { duration: 0.2 });
    }
  };

  document.addEventListener('click', (event) => {
    const path = event.composedPath(); // taken at click time, so content re-rendered by the click still counts as "inside"
    items.forEach((item) => {
      if (isOpen(item) && !path.includes(item.panel) && !path.includes(item.toggle)) setOpen(item, false);
    });
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    items.forEach((item) => {
      if (isOpen(item)) {
        setOpen(item, false);
        item.toggle.focus();
      }
    });
  });

  return {
    add(toggle, panel, onOpen) {
      if (!toggle || !panel) return;
      const item = { toggle, panel, onOpen };
      items.push(item);
      toggle.addEventListener('click', () => {
        const willOpen = !isOpen(item);
        items.forEach((other) => other !== item && isOpen(other) && setOpen(other, false));
        setOpen(item, willOpen);
      });
    },
  };
}

function initMenuToggle(header) {
  const button = qs('[data-menu-toggle]', header);
  const nav = qs('[data-site-nav]', header);
  const searchToggle = qs('[data-search-toggle]', header);
  const search = qs('[data-header-search]', header);
  const input = qs('input', search ?? header);
  if (!button || !nav) return;

  let token = 0;
  function setMenu(open) {
    token += 1;
    const mine = token;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
      nav.classList.add('is-open');
      play(nav, { opacity: [0, 1], y: [-10, 0] }, { duration: 0.22 });
    } else if (canAnimate() && nav.classList.contains('is-open')) {
      play(nav, { opacity: [1, 0], y: [0, -8] }, { duration: 0.15 }).then(() => {
        if (mine === token) nav.classList.remove('is-open');
        nav.style.removeProperty('opacity');
        nav.style.removeProperty('transform');
      });
    } else {
      nav.classList.remove('is-open');
    }
  }

  button.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      button.focus();
    }
  });
  if (typeof window.matchMedia === 'function') {
    window.matchMedia(DESKTOP_QUERY).addEventListener?.('change', (event) => {
      if (event.matches) setMenu(false);
    });
  }

  // On narrow phones the search bar is hidden until the magnifier is tapped.
  if (searchToggle && search) {
    searchToggle.addEventListener('click', () => {
      const open = !header.classList.contains('is-search-open');
      header.classList.toggle('is-search-open', open);
      searchToggle.setAttribute('aria-expanded', String(open));
      if (open) {
        play(search, { opacity: [0, 1], y: [-6, 0] }, { duration: 0.2 });
        input?.focus();
      }
    });
  }
}

/** On the homepage, typing filters the list live. On other pages, Enter jumps to the homepage with the search. */
function initSearch(header) {
  const form = qs('[data-header-search]', header);
  const input = form ? qs('input', form) : null;
  if (!form || !input) return;
  const onHome = document.body.dataset.page === 'home';
  const initial = new URLSearchParams(window.location.search).get('q') ?? '';
  input.value = initial;
  if (initial && !onHome) header.classList.add('is-search-open');
  if (new URLSearchParams(window.location.search).get('focus') === 'search') {
    header.classList.add('is-search-open');
    input.focus();
  }

  const emit = () => document.dispatchEvent(new CustomEvent('rh:search', { detail: { query: input.value } }));
  if (onHome) input.addEventListener('input', debounce(emit, 150));
  initSuggestions(form, input);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (onHome) {
      emit();
      document.getElementById('discover')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const query = input.value.trim();
    window.location.assign(pageUrl('home', query ? { q: query } : {}));
  });
}

function initAccount(header, popovers) {
  const menu = qs('[data-account-menu]', header);
  popovers.add(qs('[data-account-toggle]', header), menu);
  header.addEventListener('click', (event) => {
    if (!event.target.closest('[data-logout]')) return;
    logout();
    window.location.assign(pageUrl('home'));
  });
  renderAccount(header);
}

function renderAccount(header) {
  const user = getCurrentUser();
  const menu = qs('[data-account-menu]', header);
  const avatar = qs('[data-avatar]', header);
  const label = qs('[data-account-label]', header);
  const mobile = qs('[data-mobile-account]', header);
  const link = (key, text) => createEl('li', {}, [createEl('a', { text, attrs: { href: pageUrl(key) } })]);

  if (menu) menu.replaceChildren();
  if (mobile) mobile.replaceChildren();

  if (user) {
    const initials = getInitials(user.fullName);
    if (avatar) avatar.textContent = initials;
    if (label) label.textContent = getFirstName(user.fullName);
    menu?.append(
      createEl('li', { className: 'account__email', text: user.email }),
      link('profile', 'Your profile'),
      link('orders', 'My orders'),
      link('favourites', 'Favourites'),
      createEl('li', {}, [createEl('button', { text: 'Log out', attrs: { type: 'button', 'data-logout': '' } })]),
    );
    mobile?.append(
      createEl('div', { className: 'mnav-user' }, [
        createEl('span', { className: 'avatar', text: initials, attrs: { 'aria-hidden': 'true' } }),
        createEl('span', {}, [createEl('strong', { text: user.fullName }), createEl('span', { text: user.email })]),
      ]),
      createEl('div', { className: 'mnav-buttons' }, [
        createEl('a', { className: 'btn btn--ghost', text: 'Your profile', attrs: { href: pageUrl('profile') } }),
        createEl('button', { className: 'btn btn--ghost', text: 'Log out', attrs: { type: 'button', 'data-logout': '' } }),
      ]),
    );
  } else {
    if (avatar) avatar.replaceChildren(createIcon('user', 18));
    if (label) label.textContent = 'Log in';
    menu?.append(link('login', 'Log in'), link('register', 'Create account'));
    mobile?.append(createEl('div', { className: 'mnav-buttons' }, [
      createEl('a', { className: 'btn btn--ghost', text: 'Log in', attrs: { href: pageUrl('login') } }),
      createEl('a', { className: 'btn btn--primary', text: 'Create account', attrs: { href: pageUrl('register') } }),
    ]));
  }
}

function initNotifications(header, popovers) {
  const toggle = qs('[data-notification-toggle]', header);
  const panel = qs('[data-notification-panel]', header);
  const list = qs('[data-notification-list]', header);
  const badge = qs('[data-notification-count]', header);
  const markAllButton = qs('[data-mark-all-read]', header);
  if (!toggle || !panel || !list || !badge || !markAllButton) return;
  const render = () => renderNotificationPanel({ list, badge, markAllButton });

  popovers.add(toggle, panel, render);
  panel.addEventListener('click', (event) => {
    if (event.target.closest('[data-mark-all-read]')) {
      markAllAsRead();
      return;
    }
    const item = event.target.closest('[data-notification-id]');
    if (item) markAsRead(item.dataset.notificationId);
  });
  window.addEventListener(STORAGE_EVENT, render);
  render();
}

/** Publishes the real header height as --header-height so sticky elements below it line up. */
function initHeaderOffset(header) {
  const update = () => document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
  update();
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(header);
  else window.addEventListener('resize', update);
}

function renderCartCount(header) {
  const badge = qs('[data-cart-count]', header);
  if (!badge) return;
  const count = getCartCount();
  badge.textContent = count > 99 ? '99+' : String(count);
  badge.hidden = count === 0;
  const link = badge.closest('a');
  if (link) link.setAttribute('aria-label', count ? `Cart, ${badge.textContent} ${count === 1 ? 'item' : 'items'}` : 'Cart');
}

/** Opens the slide-in cart from the header cart icon on larger screens (phones use the bottom bar and cart page). */
function initCartDrawer(header) {
  const cartLink = qs('.header-actions [data-nav="cart"]', header);
  if (!cartLink) return;
  cartLink.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    if (document.body.dataset.page === 'cart' || window.innerWidth < 768) return;
    event.preventDefault();
    openCartDrawer();
  });
}

function renderCoins(header) {
  const chip = qs('[data-coin-chip]', header);
  if (!chip) return;
  const user = getCurrentUser();
  chip.hidden = !user;
  if (!user) return;
  qs('[data-coin-balance]', chip).textContent = getSummary(user.id).balance.toLocaleString('en-US');
  chip.setAttribute('aria-label', `Your coins: ${getSummary(user.id).balance}`);
  if (document.body.dataset.page === 'rewards') chip.setAttribute('aria-current', 'page');
}

/** Suggestions dropdown (combobox pattern): arrows move, Enter opens, Escape closes. */
function initSuggestions(form, input) {
  const list = qs('[data-suggestions]', form);
  if (!list) return;
  let items = [];
  let active = -1;

  const close = () => {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  };
  const setActive = (index) => {
    active = index;
    qsa('.suggest__item', list).forEach((node, i) => node.setAttribute('aria-selected', String(i === index)));
    if (index >= 0) input.setAttribute('aria-activedescendant', `suggest-${index}`);
    else input.removeAttribute('aria-activedescendant');
  };
  const render = () => {
    items = getSuggestions(input.value);
    list.replaceChildren();
    if (input.value.trim().length < 2) { close(); return; }
    if (!items.length) {
      list.append(createEl('li', { className: 'suggest__empty', text: 'No matches yet. Press Enter to search anyway.', attrs: { role: 'presentation' } }));
    } else {
      items.forEach((item, index) => list.append(createEl('li', { className: 'suggest__item', attrs: { role: 'option', id: `suggest-${index}`, 'aria-selected': 'false', 'data-index': String(index) } }, [
        createEl('span', { className: 'suggest__label' }, [createEl('span', { className: 'suggest__kind', text: item.type === 'dish' ? 'Dish' : 'Place' }), document.createTextNode(item.label)]),
        createEl('span', { className: 'suggest__detail', text: item.detail }),
      ])));
    }
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    active = -1;
  };
  const go = (item) => window.location.assign(pageUrl('restaurant', { id: item.restaurantId }));

  input.addEventListener('input', debounce(render, 120));
  input.addEventListener('keydown', (event) => {
    if (list.hidden || !items.length) { if (event.key === 'Escape') close(); return; }
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive((active + 1) % items.length); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActive((active - 1 + items.length) % items.length); }
    else if (event.key === 'Enter' && active >= 0) { event.preventDefault(); go(items[active]); }
    else if (event.key === 'Escape') { event.stopPropagation(); close(); }
  });
  list.addEventListener('mousedown', (event) => {
    const node = event.target.closest('[data-index]');
    if (!node) return;
    event.preventDefault();
    go(items[Number(node.dataset.index)]);
  });
  input.addEventListener('blur', () => setTimeout(close, 120));
  form.addEventListener('submit', close);
}
