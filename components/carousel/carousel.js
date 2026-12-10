import { createEl, createImage } from '../../js/utils/dom.js';
import { createIcon } from '../../js/utils/icons.js';
import { pageUrl } from '../../js/utils/paths.js';
import { imageUrl } from '../../js/data/images.js';
import { canAnimate, loadMotion, play, prefersReducedMotion, staggerIn } from '../../js/utils/motion.js';

const AUTOPLAY_MS = 5500;
const SWIPE_PX = 50;

/**
 * Promo carousel. Accessible by design: previous/next buttons, dots, a pause button, arrow keys, swipe,
 * it pauses on hover, focus, touch and when the tab is hidden, and it never autoplays for people who
 * ask for reduced motion. `slides` come from js/data/promos.js.
 */
export function initCarousel(root, slides) {
  if (!root || !slides.length) return null;

  let index = 0;
  let animating = false;
  let timer = null;
  const hold = { user: false, hover: false, focus: false, touch: false, hidden: document.hidden };
  const reduced = prefersReducedMotion();
  if (reduced) hold.user = true; // no autoplay when motion is reduced; people can still press play

  const slideEls = slides.map((slide, i) => {
    const link = createEl('a', { className: 'btn btn--primary carousel__cta', text: 'See the menu', attrs: { href: pageUrl('restaurant', { id: slide.restaurantId }) } });
    return createEl('div', {
      className: 'carousel__slide',
      attrs: { role: 'group', 'aria-roledescription': 'slide', 'aria-label': `${i + 1} of ${slides.length}`, 'data-slide': String(i) },
    }, [
      createImage({ src: imageUrl(slide.image, 1600, 700), alt: '', className: 'carousel__img', fallbackLabel: slide.title, eager: i === 0 }),
      createEl('span', { className: 'carousel__scrim', attrs: { 'aria-hidden': 'true' } }),
      createEl('div', { className: 'carousel__content' }, [
        createEl('p', { className: 'carousel__kicker', text: slide.kicker, attrs: { 'data-anim': '' } }),
        createEl('h2', { className: 'carousel__title', text: slide.title, attrs: { 'data-anim': '' } }),
        createEl('p', { className: 'carousel__text', text: slide.text, attrs: { 'data-anim': '' } }),
        createEl('div', { className: 'carousel__action', attrs: { 'data-anim': '' } }, [link]),
      ]),
    ]);
  });

  const viewport = createEl('div', { className: 'carousel__viewport', attrs: { 'aria-live': 'off' } }, slideEls);
  const prev = createEl('button', { className: 'carousel__btn', attrs: { type: 'button', 'aria-label': 'Previous promotion' } }, [createIcon('chevron-left', 20)]);
  const next = createEl('button', { className: 'carousel__btn', attrs: { type: 'button', 'aria-label': 'Next promotion' } }, [createIcon('chevron-right', 20)]);
  const toggle = createEl('button', { className: 'carousel__btn', attrs: { type: 'button' } });
  const dots = slides.map((slide, i) => createEl('button', { className: 'carousel__dot', attrs: { type: 'button', 'aria-label': `Go to promotion ${i + 1}: ${slide.title}`, 'data-dot': String(i) } }));
  const controls = createEl('div', { className: 'carousel__controls' }, [
    createEl('div', { className: 'carousel__dots' }, dots),
    createEl('div', { className: 'carousel__buttons' }, [toggle, prev, next]),
  ]);

  root.replaceChildren(createEl('div', { className: 'carousel', attrs: { role: 'region', 'aria-roledescription': 'carousel', 'aria-label': 'Campus food promotions' } }, [viewport, controls]));
  const carousel = root.firstElementChild;

  const isPaused = () => Object.values(hold).some(Boolean);

  let renderedPaused = null;

  function renderToggle() {
    const paused = hold.user;
    // Only touch the button when its state really changed. Replacing it mid-click makes browsers drop the click.
    if (paused !== renderedPaused) {
      renderedPaused = paused;
      toggle.replaceChildren(createIcon(paused ? 'play' : 'pause', 18));
      toggle.setAttribute('aria-label', paused ? 'Play promotions' : 'Pause promotions');
    }
    viewport.setAttribute('aria-live', isPaused() ? 'polite' : 'off');
  }

  function renderActive() {
    slideEls.forEach((el, i) => {
      const active = i === index;
      el.hidden = !active;
      el.classList.toggle('is-active', active);
    });
    dots.forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  function schedule() {
    clearTimeout(timer);
    renderToggle();
    if (!isPaused()) timer = setTimeout(() => go(index + 1, 1), AUTOPLAY_MS);
  }

  async function go(target, direction = 1) {
    const to = (target + slides.length) % slides.length;
    if (animating || to === index) return;
    animating = true;
    clearTimeout(timer);
    const from = slideEls[index];
    const incoming = slideEls[to];
    index = to;

    if (!canAnimate()) {
      renderActive();
      animating = false;
      schedule();
      return;
    }
    incoming.hidden = false;
    incoming.classList.add('is-active');
    dots.forEach((dot, i) => (i === index ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current')));
    from.classList.add('is-leaving');
    await Promise.all([
      play(incoming, { opacity: [0, 1], x: [direction * 56, 0] }, { duration: 0.7 }),
      play(from, { opacity: [1, 0], x: [0, direction * -56] }, { duration: 0.55 }),
    ]);
    from.classList.remove('is-leaving', 'is-active');
    from.hidden = true;
    [from, incoming].forEach((el) => { el.style.removeProperty('opacity'); el.style.removeProperty('transform'); });
    renderActive();
    animating = false;
    staggerIn(incoming.querySelectorAll('[data-anim]'), { y: 12, gap: 0.07, duration: 0.45, limit: 6 });
    schedule();
  }

  const goNext = () => go(index + 1, 1);
  const goPrev = () => go(index - 1, -1);

  next.addEventListener('click', goNext);
  prev.addEventListener('click', goPrev);
  toggle.addEventListener('click', () => { hold.user = !hold.user; schedule(); });
  controls.addEventListener('click', (event) => {
    const dot = event.target.closest('[data-dot]');
    if (dot) { const to = Number(dot.dataset.dot); go(to, to > index ? 1 : -1); }
  });

  carousel.addEventListener('mouseenter', () => { hold.hover = true; schedule(); });
  carousel.addEventListener('mouseleave', () => { hold.hover = false; schedule(); });
  carousel.addEventListener('focusin', () => { hold.focus = true; schedule(); });
  carousel.addEventListener('focusout', (event) => { if (!carousel.contains(event.relatedTarget)) { hold.focus = false; schedule(); } });
  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); goNext(); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); goPrev(); }
  });
  document.addEventListener('visibilitychange', () => { hold.hidden = document.hidden; schedule(); });

  // Swipe (touch and pen). Vertical scrolling still works because the viewport uses touch-action: pan-y.
  let startX = null;
  let swiped = false;
  viewport.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse') return;
    startX = event.clientX; swiped = false; hold.touch = true; schedule();
  });
  const endSwipe = (event) => {
    if (startX === null) return;
    const delta = event.clientX - startX;
    startX = null; hold.touch = false;
    if (Math.abs(delta) > SWIPE_PX) { swiped = true; delta < 0 ? goNext() : goPrev(); } else schedule();
  };
  viewport.addEventListener('pointerup', endSwipe);
  viewport.addEventListener('pointercancel', () => { startX = null; hold.touch = false; schedule(); });
  viewport.addEventListener('click', (event) => { if (swiped) { event.preventDefault(); swiped = false; } }, true);

  renderActive();
  schedule();
  loadMotion(); // warm the library so the first slide change is smooth
  return { next: goNext, prev: goPrev };
}
