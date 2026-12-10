import { createEl, createImage, qs } from '../utils/dom.js';
import { pluralise } from '../utils/helpers.js';
import { imageUrl } from '../data/images.js';
import { PROMOS } from '../data/promos.js';
import { CATEGORIES } from '../data/categories.js';
import { countUp, staggerIn } from '../utils/motion.js';
import { getAllRestaurants, getCategoryCounts } from '../services/restaurant-service.js';
import {
  DEFAULT_STATE, QUICK_FILTERS, SORT_OPTIONS, applyAll, hasActiveFilters, normaliseState,
} from '../features/filters.js';
import { getMarqueeItems, getRails, getStats, getTopRestaurants } from '../features/curation.js';
import { readQueryState, writeQueryState } from '../features/navigation.js';
import { getFavouriteIds, initFavouriteToggles } from '../features/favourites.js';
import { createRestaurantCard } from '../../components/restaurant-card/restaurant-card.js';
import { initCarousel } from '../../components/carousel/carousel.js';
import { initMarquee } from '../../components/marquee/marquee.js';
import { createRail } from '../../components/rail/rail.js';
import { createRankedList } from '../../components/ranked-list/ranked-list.js';
import { renderCategoryNavigation, setActiveCategory } from '../../components/category-navigation/category-navigation.js';

function renderStats(all) {
  const stats = getStats(all);
  const set = (key, value, format) => {
    const node = qs(`[data-stat="${key}"]`);
    if (node) countUp(node, value, { format });
  };
  set('restaurants', stats.restaurants, (n) => String(n));
  set('dishes', stats.dishes, (n) => n.toLocaleString('en-US'));
  set('delivery', stats.delivery, (n) => String(n));
}

function renderQuickFilters(container, state, onToggle) {
  container.replaceChildren(...QUICK_FILTERS.map((filter) => createEl('button', {
    className: 'chip', text: filter.label,
    attrs: { type: 'button', 'data-quick': filter.id, 'aria-pressed': String(state.quick.includes(filter.id)) },
  })));
  container.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-quick]');
    if (chip) onToggle(chip.dataset.quick);
  });
}

export function init() {
  const all = getAllRestaurants();
  const els = {
    heroCount: qs('[data-hero-count]'),
    categoryNav: qs('[data-category-nav]'),
    grid: qs('[data-restaurant-grid]'),
    count: qs('[data-result-count]'),
    sort: qs('[data-sort]'),
    clear: qs('[data-clear-filters]'),
    empty: qs('[data-empty]'),
    emptyClear: qs('[data-empty-clear]'),
    headerSearch: qs('[data-header-search] input'),
    chips: qs('[data-chips]'),
    curated: qs('[data-curated]'),
    rails: qs('[data-rails]'),
    topList: qs('[data-top-list]'),
    marquee: qs('[data-marquee]'),
  };
  if (Object.values(els).some((node) => !node)) {
    console.error('Homepage is missing expected elements.');
    return;
  }

  qs('[data-hero-media]')?.prepend(createImage({ src: imageUrl('hero', 1400, 1000), alt: 'A fresh, colourful plate of food', fallbackLabel: 'RestaurantHub', className: 'hero__img', eager: true }));

  const query = readQueryState();
  const state = normaliseState({ query: query.q, category: query.category, sort: query.sort, quick: query.quick });

  els.heroCount.textContent = `${Math.floor(all.length / 10) * 10}+ campus food spots`;
  SORT_OPTIONS.forEach((option) => els.sort.append(createEl('option', { text: option.label, attrs: { value: option.id } })));
  els.sort.value = state.sort;

  // Static discovery content (hidden while the visitor is searching or filtering)
  const saved = new Set(getFavouriteIds());
  getRails(all).forEach((rail) => els.rails.append(createRail({ ...rail, restaurants: rail.items, favourites: saved })));
  els.topList.append(createRankedList(getTopRestaurants(all, 10)));
  initMarquee(els.marquee, getMarqueeItems(all));
  initCarousel(qs('[data-promo-carousel]'), PROMOS);
  renderStats(all);

  renderCategoryNavigation(els.categoryNav, {
    categories: CATEGORIES, counts: getCategoryCounts(), activeId: state.category,
    onSelect(categoryId) { state.category = categoryId; render(); },
  });
  renderQuickFilters(els.chips, state, (id) => {
    state.quick = state.quick.includes(id) ? state.quick.filter((item) => item !== id) : [...state.quick, id];
    render();
  });

  let firstRender = true;

  function render() {
    const favourites = new Set(getFavouriteIds());
    const results = applyAll(all, state);
    const cards = results.map((restaurant) => createRestaurantCard(restaurant, { favourite: favourites.has(restaurant.id) }));
    els.grid.replaceChildren(...cards);
    if (!firstRender) staggerIn(cards, { y: 12, gap: 0.03, duration: 0.35, limit: 12 });
    firstRender = false;

    els.grid.hidden = results.length === 0;
    els.empty.hidden = results.length > 0;
    els.curated.hidden = hasActiveFilters(state);
    els.count.textContent = pluralise(results.length, 'restaurant') + (state.query.trim() ? ` for "${state.query.trim()}"` : '');
    els.clear.hidden = !hasActiveFilters(state);
    setActiveCategory(els.categoryNav, state.category);
    els.chips.querySelectorAll('[data-quick]').forEach((chip) => chip.setAttribute('aria-pressed', String(state.quick.includes(chip.dataset.quick))));
    els.sort.value = state.sort;
    writeQueryState({
      q: state.query.trim(),
      category: state.category === DEFAULT_STATE.category ? '' : state.category,
      sort: state.sort === DEFAULT_STATE.sort ? '' : state.sort,
      quick: state.quick.join(','),
    });
  }

  function clearAll() {
    Object.assign(state, { ...DEFAULT_STATE, quick: [] });
    els.headerSearch.value = '';
    render();
  }

  document.addEventListener('rh:search', (event) => {
    state.query = String(event.detail?.query ?? '').slice(0, 80);
    render();
  });
  els.sort.addEventListener('change', () => {
    state.sort = normaliseState({ sort: els.sort.value }).sort;
    render();
  });
  els.clear.addEventListener('click', clearAll);
  els.emptyClear.addEventListener('click', clearAll);

  initFavouriteToggles();
  render();
}
