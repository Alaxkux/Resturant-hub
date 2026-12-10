import { createEl, createImage, qsa } from '../../js/utils/dom.js';
import { imageUrl } from '../../js/data/images.js';

/** Builds the category tiles once. `onSelect(categoryId)` runs when a tile is pressed. */
export function renderCategoryNavigation(container, { categories, counts, activeId, onSelect }) {
  container.replaceChildren();
  categories.forEach((category) => {
    const isAll = category.id === 'all';
    const children = [];
    if (!isAll) children.push(createImage({ src: imageUrl(category.image, 360, 480), alt: '', fallbackLabel: '', className: 'cat__img' }));
    children.push(
      createEl('span', { className: 'cat__scrim', attrs: { 'aria-hidden': 'true' } }),
      createEl('span', { className: 'cat__text' }, [
        createEl('span', { className: 'cat__label', text: category.label }),
        createEl('span', { className: 'cat__count', text: `${counts[category.id] ?? 0} ${counts[category.id] === 1 ? 'place' : 'places'}` }),
      ]),
    );
    const tile = createEl('button', {
      className: `cat${isAll ? ' cat--all' : ''}`,
      attrs: { type: 'button', 'data-category': category.id, 'aria-pressed': String(category.id === activeId) },
    }, children);
    container.append(tile);
  });
  container.addEventListener('click', (event) => {
    const tile = event.target.closest('[data-category]');
    if (tile && container.contains(tile)) onSelect(tile.dataset.category);
  });
}

/** Moves the highlighted state without rebuilding the tiles (keeps keyboard focus in place). */
export function setActiveCategory(container, activeId) {
  qsa('[data-category]', container).forEach((tile) => {
    tile.setAttribute('aria-pressed', String(tile.dataset.category === activeId));
  });
}
