import { createEl, createImage } from '../../js/utils/dom.js';
import { createIcon } from '../../js/utils/icons.js';
import { pageUrl } from '../../js/utils/paths.js';
import { imageUrl } from '../../js/data/images.js';

function createChip(restaurant, hidden) {
  const link = createEl('a', { className: 'mchip', attrs: { href: pageUrl('restaurant', { id: restaurant.id }), ...(hidden ? { tabindex: '-1' } : {}) } }, [
    createEl('span', { className: 'mchip__img' }, [createImage({ src: imageUrl(restaurant.image, 120, 120), alt: '', fallbackLabel: restaurant.name })]),
    createEl('span', { className: 'mchip__text' }, [
      createEl('strong', { className: 'mchip__name', text: restaurant.name }),
      createEl('span', { className: 'mchip__meta' }, [createIcon('star', 12), createEl('span', { text: `${restaurant.rating.toFixed(1)} · ${restaurant.cuisine}` })]),
    ]),
  ]);
  return link;
}

/**
 * Endless, seamless strip. The list is rendered twice and the track slides by exactly one copy,
 * so the loop never shows a gap. It runs on a CSS transform (smooth, GPU-friendly), pauses on hover,
 * focus and press, has a pause button, and becomes a plain scrollable row for reduced-motion users.
 */
export function initMarquee(root, restaurants, { secondsPerItem = 4.5 } = {}) {
  if (!root || !restaurants.length) return;
  const group = (hidden) => createEl('ul', { className: 'marquee__group', attrs: hidden ? { 'aria-hidden': 'true' } : {} }, restaurants.map((restaurant) => createEl('li', {}, [createChip(restaurant, hidden)])));
  const track = createEl('div', { className: 'marquee__track' }, [group(false), group(true)]);
  const pause = createEl('button', { className: 'marquee__pause', attrs: { type: 'button', 'aria-label': 'Pause the favourites strip', 'aria-pressed': 'false' } }, [createIcon('pause', 16)]);

  root.replaceChildren(createEl('div', { className: 'marquee', attrs: { role: 'region', 'aria-label': 'Student favourites' } }, [track]), pause);
  root.style.setProperty('--marquee-duration', `${Math.round(restaurants.length * secondsPerItem)}s`);
  root.classList.add('marquee-wrap');

  pause.addEventListener('click', () => {
    const paused = root.classList.toggle('is-paused');
    pause.setAttribute('aria-pressed', String(paused));
    pause.setAttribute('aria-label', paused ? 'Play the favourites strip' : 'Pause the favourites strip');
    pause.replaceChildren(createIcon(paused ? 'play' : 'pause', 16));
  });
}
