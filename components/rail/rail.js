import { createEl } from '../../js/utils/dom.js';
import { createIcon } from '../../js/utils/icons.js';
import { prefersReducedMotion } from '../../js/utils/motion.js';
import { createRestaurantCard } from '../restaurant-card/restaurant-card.js';

const DRAG_THRESHOLD = 6;

/**
 * A horizontal rail: native scroll + snap (smooth on touch), arrow buttons, and click-and-drag with the mouse.
 * Cards use the normal restaurant card, so hearts and links behave exactly like the main grid.
 */
export function createRail({ id, title, subtitle, restaurants, favourites = new Set() }) {
  const track = createEl('div', {
    className: 'rail__track', attrs: { tabindex: '0', role: 'group', 'aria-label': `${title}: ${restaurants.length} restaurants` },
  }, restaurants.map((restaurant) => createRestaurantCard(restaurant, { favourite: favourites.has(restaurant.id), compact: true })));

  const prev = createEl('button', { className: 'rail__btn', attrs: { type: 'button', 'aria-label': `Scroll ${title} left` } }, [createIcon('chevron-left', 20)]);
  const next = createEl('button', { className: 'rail__btn', attrs: { type: 'button', 'aria-label': `Scroll ${title} right` } }, [createIcon('chevron-right', 20)]);
  const headingId = `rail-${id}`;
  const section = createEl('section', { className: 'rail', attrs: { 'aria-labelledby': headingId } }, [
    createEl('header', { className: 'rail__head' }, [
      createEl('div', {}, [createEl('h2', { className: 'rail__title', text: title, attrs: { id: headingId } }), createEl('p', { className: 'rail__sub', text: subtitle })]),
      createEl('div', { className: 'rail__arrows' }, [prev, next]),
    ]),
    track,
  ]);

  const updateArrows = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
  };
  const scrollByPage = (direction) => track.scrollBy({ left: direction * track.clientWidth * 0.85, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => scrollByPage(-1));
  next.addEventListener('click', () => scrollByPage(1));
  track.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows);
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(updateArrows);
  else updateArrows();

  track.addEventListener('keydown', (event) => {
    if (event.target !== track) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); scrollByPage(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); scrollByPage(-1); }
  });

  // Mouse drag (touch and pen already scroll natively).
  let startX = 0;
  let startScroll = 0;
  let pressing = false;
  let dragged = false;
  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    pressing = true; dragged = false; startX = event.clientX; startScroll = track.scrollLeft;
  });
  track.addEventListener('pointermove', (event) => {
    if (!pressing) return;
    const delta = event.clientX - startX;
    if (!dragged && Math.abs(delta) > DRAG_THRESHOLD) {
      dragged = true;
      track.classList.add('is-dragging');
      track.setPointerCapture?.(event.pointerId);
    }
    if (dragged) track.scrollLeft = startScroll - delta;
  });
  const stop = () => {
    if (!pressing) return;
    pressing = false;
    track.classList.remove('is-dragging');
    setTimeout(() => { dragged = false; }, 0);
  };
  track.addEventListener('pointerup', stop);
  track.addEventListener('pointercancel', stop);
  track.addEventListener('click', (event) => { if (dragged) { event.preventDefault(); event.stopPropagation(); } }, true);
  track.addEventListener('dragstart', (event) => event.preventDefault());

  return section;
}
