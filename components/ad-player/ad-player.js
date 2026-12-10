import { createEl } from '../../js/utils/dom.js';
import { createIcon } from '../../js/utils/icons.js';
import { openModal } from '../modal/modal.js';
import { showToast } from '../toast/toast.js';

/** The ad creative itself. Drawn with CSS so the sample ads need no image files. */
export function createAdCreative(ad) {
  return createEl('div', { className: 'adcard', attrs: { style: `--ad-a:${ad.colors[0]};--ad-b:${ad.colors[1]}` } }, [
    createEl('p', { className: 'adcard__tag', text: 'Sample ad · not a real offer' }),
    createEl('span', { className: 'adcard__mark', text: ad.sponsor.slice(0, 1), attrs: { 'aria-hidden': 'true' } }),
    createEl('p', { className: 'adcard__sponsor', text: ad.sponsor }),
    createEl('h3', { className: 'adcard__headline', text: ad.headline }),
    createEl('p', { className: 'adcard__body', text: ad.body }),
    createEl('span', { className: 'adcard__cta', text: ad.cta }),
  ]);
}

/**
 * Plays a (sample) rewarded ad. The countdown only runs while the tab is visible, the ad cannot be skipped,
 * and onComplete() is called only when the person presses Claim after the full time has played.
 */
export function openAdPlayer({ ad, seconds, coins, onComplete }) {
  let elapsed = 0;
  let last = performance.now();
  let finished = false;
  let claimed = false;

  const fill = createEl('span', { className: 'adplayer__fill' });
  const label = createEl('span', { className: 'adplayer__label', text: `Reward in ${seconds}s`, attrs: { role: 'timer', 'aria-live': 'off' } });
  const claim = createEl('button', { className: 'btn btn--primary btn--block', attrs: { type: 'button', disabled: true } }, [createIcon('coin', 18), createEl('span', { text: `Claim ${coins} coins` })]);
  const body = createEl('div', { className: 'adplayer' }, [
    createAdCreative(ad),
    createEl('div', { className: 'adplayer__bar', attrs: { 'aria-hidden': 'true' } }, [fill]),
    label,
    claim,
    createEl('p', { className: 'adplayer__note', text: 'Keep this tab open until the timer ends. Closing early earns nothing.' }),
  ]);

  const modal = openModal({
    title: 'Watch and earn',
    body,
    onClose: () => {
      clearInterval(timer);
      if (!claimed) showToast(finished ? 'Ad closed. Your coins were not claimed.' : 'Ad closed early. No coins this time.');
    },
  });

  const timer = setInterval(() => {
    const now = performance.now();
    if (document.visibilityState === 'visible') elapsed += now - last;
    last = now;
    const share = Math.min(1, elapsed / (seconds * 1000));
    fill.style.transform = `scaleX(${share})`;
    const left = Math.max(0, Math.ceil(seconds - elapsed / 1000));
    label.textContent = share >= 1 ? 'Thanks for watching!' : `Reward in ${left}s`;
    if (share >= 1 && !finished) {
      finished = true;
      clearInterval(timer);
      claim.disabled = false;
      claim.focus();
      label.setAttribute('aria-live', 'polite');
    }
  }, 200);

  claim.addEventListener('click', () => {
    if (!finished || claimed) return;
    claimed = true;
    onComplete();
    modal.close();
  });
  return modal;
}
