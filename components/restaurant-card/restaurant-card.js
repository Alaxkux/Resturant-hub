import { createEl, createImage } from '../../js/utils/dom.js';
import { createIcon } from '../../js/utils/icons.js';
import { pageUrl } from '../../js/utils/paths.js';
import { formatDeliveryFee } from '../../js/utils/formatters.js';
import { imageUrl } from '../../js/data/images.js';
import { getCategory } from '../../js/data/categories.js';

/** One restaurant card. The heart button is wired by the delegated listener in features/favourites.js. */
export function createRestaurantCard(restaurant, { favourite = false, compact = false } = {}) {
  const href = pageUrl('restaurant', { id: restaurant.id });
  const classes = ['rcard'];
  if (restaurant.featured && !compact) classes.push('rcard--featured');
  if (!restaurant.available) classes.push('rcard--closed');

  const media = createEl('a', { className: 'rcard__media', attrs: { href, 'aria-hidden': 'true', tabindex: '-1' } }, [
    createImage({ src: imageUrl(restaurant.image, 720, 540), alt: '', fallbackLabel: restaurant.name }),
  ]);
  if (!restaurant.available) media.append(createEl('span', { className: 'rcard__flag rcard__flag--closed', text: 'Closed for now' }));
  else if (restaurant.promo) media.append(createEl('span', { className: 'rcard__flag', text: restaurant.promo }));

  const heart = createEl('button', {
    className: 'rcard__fav',
    attrs: {
      type: 'button', 'data-fav-toggle': '', 'data-id': restaurant.id, 'data-name': restaurant.name,
      'aria-pressed': String(favourite), 'aria-label': favourite ? `Remove ${restaurant.name} from favourites` : `Save ${restaurant.name} to favourites`,
    },
  }, [createIcon('heart', 20)]);

  const rating = createEl('span', { className: 'rating', attrs: { 'aria-label': `Rated ${restaurant.rating.toFixed(1)} out of 5` } }, [
    createIcon('star', 14), createEl('span', { text: restaurant.rating.toFixed(1) }),
  ]);

  const fee = createEl('span', { className: restaurant.deliveryFee === 0 ? 'rcard__fee rcard__fee--free' : 'rcard__fee', text: formatDeliveryFee(restaurant.deliveryFee) });
  const time = createEl('span', { className: 'rcard__time' }, [createIcon('clock', 14), createEl('span', { text: `${restaurant.deliveryTime} min` })]);
  const place = createEl('p', { className: 'rcard__place' }, [createIcon('pin', 14), createEl('span', { text: restaurant.location })]);

  const body = createEl('div', { className: 'rcard__body' }, [
    createEl('div', { className: 'rcard__top' }, [
      createEl('h3', { className: 'rcard__name' }, [createEl('a', { text: restaurant.name, attrs: { href } })]),
      rating,
    ]),
    createEl('p', { className: 'rcard__cuisine', text: `${restaurant.cuisine} · ${getCategory(restaurant.category)?.label ?? ''}` }),
    createEl('p', { className: 'rcard__desc', text: restaurant.description }),
    place,
    createEl('div', { className: 'rcard__foot' }, [time, fee]),
  ]);

  return createEl('article', { className: classes.join(' '), attrs: { 'data-restaurant-id': restaurant.id } }, [media, heart, body]);
}
