import { applyPaths, resolvePath } from './utils/paths.js';
import { qs } from './utils/dom.js';
import { isStorageAvailable } from './services/storage-service.js';
import { ensureDemoUser } from './services/auth-service.js';
import { initHeader } from '../components/header/header.js';
import { initBottomNav } from '../components/bottom-nav/bottom-nav.js';
import { loadMotion, revealOnScroll, staggerIn } from './utils/motion.js';

/** Which controller runs on which page (matched against <body data-page>). Paths are relative to this file. */
const PAGE_MODULES = Object.freeze({
  home: './pages/home.js',
  restaurant: './pages/restaurant.js',
  favourites: './pages/favourites-page.js',
  login: './pages/auth.js',
  register: './pages/auth.js',
  cart: './features/cart.js',
  checkout: './features/checkout.js',
  'order-success': './pages/order-success.js',
  orders: './pages/orders.js',
  profile: './pages/profile.js',
  rewards: './pages/rewards.js',
  about: './pages/about.js',
});

/** Fetches an HTML fragment and inserts it into the container. Fails visibly, never silently. */
async function loadComponent(containerSelector, componentPath) {
  const container = qs(containerSelector);
  if (!container) return null;
  try {
    const response = await fetch(resolvePath(componentPath), { cache: 'no-store' }); // never reuse a stale cached copy
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    container.innerHTML = await response.text(); // trusted, project-owned HTML only
    applyPaths(container);
    return container;
  } catch (error) {
    console.error(`Could not load ${componentPath}`, error);
    const message = document.createElement('p');
    message.className = 'component-error';
    message.textContent = `Could not load ${componentPath}. Run the project with VS Code Live Server.`;
    container.replaceChildren(message);
    return null;
  }
}

function showSetupBanner(text) {
  const banner = document.createElement('div');
  banner.className = 'setup-banner';
  banner.setAttribute('role', 'alert');
  banner.textContent = text;
  document.body.prepend(banner);
}

/** Gentle entrance for anything marked data-enter (staggered) or data-reveal (when scrolled into view). */
function animatePageEntrance() {
  const entering = document.querySelectorAll('[data-enter]');
  if (entering.length) staggerIn(entering, { y: 18, gap: 0.08, duration: 0.55, limit: 12 });
  const revealing = document.querySelectorAll('[data-reveal]');
  if (revealing.length) revealOnScroll(revealing);
}

async function initApp() {
  if (window.location.protocol === 'file:') {
    showSetupBanner('RestaurantHub needs a local server. Right-click index.html in VS Code and choose "Open with Live Server".');
    return;
  }
  if (!isStorageAvailable()) {
    showSetupBanner('Your browser is blocking local storage, so the cart, favourites and orders will not be saved.');
  }

  await ensureDemoUser();

  const [header] = await Promise.all([
    loadComponent('#site-header', 'components/header/header.html'),
    loadComponent('#site-footer', 'components/footer/footer.html'),
    loadMotion(),
  ]);
  if (header) {
    try {
      initHeader(header);
    } catch (error) {
      console.error('Header failed to start. The rest of the page will still work.', error);
    }
  }

  try {
    initBottomNav();
  } catch (error) {
    console.error('Bottom navigation failed to start', error);
  }

  const modulePath = PAGE_MODULES[document.body.dataset.page];
  if (modulePath) {
    try {
      const pageModule = await import(modulePath);
      if (typeof pageModule.init === 'function') await pageModule.init();
    } catch (error) {
      console.error(`This page failed to start (${modulePath})`, error);
      showSetupBanner('Part of this page could not load. Check the browser console for details.');
    }
  }
  animatePageEntrance();
  document.dispatchEvent(new CustomEvent('rh:ready'));
}

initApp().catch((error) => {
  console.error('RestaurantHub failed to start', error);
  showSetupBanner('Something went wrong while loading this page. Check the browser console for details.');
});
