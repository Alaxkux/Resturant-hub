/**
 * Animation helpers built on Motion (https://motion.dev), the vanilla-JS sibling of Framer Motion.
 * The library lives in js/vendor/motion.js and is loaded lazily. If it fails to load, or the visitor
 * asked their device for reduced motion, every helper quietly does nothing and the UI simply appears.
 * Nothing in the app depends on an animation finishing.
 */
const EASE = [0.22, 1, 0.36, 1];
let libPromise = null;
let libReady = false;

export function loadMotion() {
  if (!libPromise) {
    libPromise = import('../vendor/motion.js')
      .then((lib) => { libReady = true; return lib; })
      .catch((error) => {
        console.warn('Animations are turned off: Motion could not be loaded.', error);
        return null;
      });
  }
  return libPromise;
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches === true;
}

/** True when animations will actually run right now (library loaded, motion allowed). */
export function canAnimate() {
  return libReady && !prefersReducedMotion();
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Animates one element or a list. Resolves when finished (or after a safety timeout). Never throws. */
export async function play(target, keyframes, options = {}) {
  if (!target || prefersReducedMotion()) return;
  const lib = await loadMotion();
  if (!lib) return;
  try {
    const duration = options.duration ?? 0.3;
    const controls = lib.animate(target, keyframes, { duration, ease: EASE, ...options });
    await Promise.race([Promise.resolve(controls.finished ?? controls), wait(duration * 1000 + (options.delayTotal ?? 800))]);
  } catch (error) {
    console.warn('Animation skipped', error);
  }
}

/** Fades and lifts a group of elements in, one after another. */
export async function staggerIn(elements, { y = 14, gap = 0.045, duration = 0.4, limit = 18, delay = 0 } = {}) {
  const list = Array.from(elements).slice(0, limit);
  if (!list.length || prefersReducedMotion()) return;
  const lib = await loadMotion();
  if (!lib) return;
  await play(list, { opacity: [0, 1], y: [y, 0] }, { duration, delay: lib.stagger(gap, { startDelay: delay }), delayTotal: 1500 });
  list.forEach((node) => { node.style.removeProperty('transform'); node.style.removeProperty('opacity'); });
}

/** Fades elements in when they scroll into view. Elements stay visible if anything goes wrong. */
export async function revealOnScroll(elements, { y = 22 } = {}) {
  const list = Array.from(elements);
  if (!list.length || prefersReducedMotion()) return;
  const lib = await loadMotion();
  if (!lib || typeof window.IntersectionObserver !== 'function') return;
  list.forEach((node) => {
    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      play(node, { opacity: [0, 1], y: [y, 0] }, { duration: 0.6 }).then(() => {
        node.style.removeProperty('transform');
        node.style.removeProperty('opacity');
      });
    };
    node.style.opacity = '0';
    lib.inView(node, show, { amount: 0.15 });
    setTimeout(() => { if (!done) { done = true; node.style.removeProperty('opacity'); } }, 4000); // safety net
  });
}

/** Counts a number up from 0 when it scrolls into view. The final value is always what ends up on screen. */
export async function countUp(element, to, { duration = 1.4, format = (value) => String(value) } = {}) {
  element.textContent = format(to);
  if (prefersReducedMotion()) return;
  const lib = await loadMotion();
  if (!lib || typeof window.IntersectionObserver !== 'function') return;
  element.textContent = format(0);
  let started = false;
  lib.inView(element, () => {
    if (started) return;
    started = true;
    lib.animate(0, to, { duration, ease: EASE, onUpdate: (value) => { element.textContent = format(Math.round(value)); } });
    setTimeout(() => { element.textContent = format(to); }, duration * 1000 + 100);
  }, { amount: 0.6 });
  setTimeout(() => { if (!started) element.textContent = format(to); }, 4000); // safety net
}
