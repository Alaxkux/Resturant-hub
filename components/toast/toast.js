import { createEl } from '../../js/utils/dom.js';
import { canAnimate, play } from '../../js/utils/motion.js';

let region = null;
const MAX_VISIBLE = 3;

function getRegion() {
  if (!region || !region.isConnected) {
    region = createEl('div', { className: 'toast-region', attrs: { role: 'status', 'aria-live': 'polite' } });
    document.body.append(region);
  }
  return region;
}

/** type: 'info' | 'success' | 'error'. Optional action button: { actionLabel, onAction }. */
export function showToast(message, { type = 'info', actionLabel, onAction, duration = 4000 } = {}) {
  const container = getRegion();
  while (container.children.length >= MAX_VISIBLE) container.firstElementChild.remove();

  const toast = createEl('div', { className: `toast toast--${type}` }, [createEl('p', { className: 'toast__message', text: message })]);
  let leaving = false;
  const dismiss = () => {
    if (leaving) return;
    leaving = true;
    if (canAnimate() && toast.isConnected) play(toast, { opacity: [1, 0], y: [0, 10] }, { duration: 0.18 }).then(() => toast.remove());
    else toast.remove();
  };

  if (actionLabel && typeof onAction === 'function') {
    const action = createEl('button', { className: 'toast__action', text: actionLabel, attrs: { type: 'button' } });
    action.addEventListener('click', () => {
      onAction();
      dismiss();
    });
    toast.append(action);
  }
  container.append(toast);
  play(toast, { opacity: [0, 1], y: [16, 0] }, { duration: 0.28 });
  window.setTimeout(dismiss, duration);
  return dismiss;
}
