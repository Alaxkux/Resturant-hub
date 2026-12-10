import { createEl, createImage } from '../../js/utils/dom.js';
import { createIcon } from '../../js/utils/icons.js';
import { pageUrl } from '../../js/utils/paths.js';
import { imageUrl } from '../../js/data/images.js';

/** Numbered "Top 10" list. Each row is one link to the restaurant. */
export function createRankedList(restaurants) {
  return createEl('ol', { className: 'ranked' }, restaurants.map((restaurant, index) => createEl('li', { className: 'ranked__item' }, [
    createEl('a', { className: 'ranked__link', attrs: { href: pageUrl('restaurant', { id: restaurant.id }) } }, [
      createEl('span', { className: 'ranked__num', text: String(index + 1).padStart(2, '0'), attrs: { 'aria-hidden': 'true' } }),
      createEl('span', { className: 'ranked__img' }, [createImage({ src: imageUrl(restaurant.image, 160, 160), alt: '', fallbackLabel: restaurant.name })]),
      createEl('span', { className: 'ranked__text' }, [
        createEl('strong', { className: 'ranked__name', text: restaurant.name }),
        createEl('span', { className: 'ranked__meta', text: `${restaurant.cuisine} · ${restaurant.location}` }),
      ]),
      createEl('span', { className: 'rating ranked__rating', attrs: { 'aria-label': `Rated ${restaurant.rating.toFixed(1)} out of 5, number ${index + 1}` } }, [createIcon('star', 14), createEl('span', { text: restaurant.rating.toFixed(1) })]),
    ]),
  ])));
}
