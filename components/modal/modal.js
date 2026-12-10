import { createEl, qsa } from '../../js/utils/dom.js';
import { createIcon } from '../../js/utils/icons.js';
import { canAnimate, play } from '../../js/utils/motion.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
let counter = 0;

/** Opens an accessible dialog. `body` is a DOM node. Returns { close, element }. */
export function openModal({ title, body, onClose, variant = 'dialog' } = {}) {
  const isDrawer = variant === 'drawer';
  const previouslyFocused = document.activeElement;
  counter += 1;
  const titleId = `modal-title-${counter}`;

  const closeButton = createEl('button', { className: 'modal__close', attrs: { type: 'button', 'aria-label': 'Close dialog' } }, [createIcon('close', 20)]);
  const dialog = createEl('div', { className: `modal${isDrawer ? ' modal--drawer' : ''}`, attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId, tabindex: '-1' } }, [
    createEl('div', { className: 'modal__head' }, [createEl('h2', { className: 'modal__title', text: title, attrs: { id: titleId } }), closeButton]),
    createEl('div', { className: 'modal__body' }, [body]),
  ]);
  const backdrop = createEl('div', { className: `modal-backdrop${isDrawer ? ' modal-backdrop--drawer' : ''}` }, [dialog]);

  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKeydown);
    if (canAnimate()) {
      backdrop.style.pointerEvents = 'none';
      play(backdrop, { opacity: [1, 0] }, { duration: 0.15 }).then(() => backdrop.remove());
      play(dialog, isDrawer ? { x: [0, 60], opacity: [1, 0] } : { opacity: [1, 0], y: [0, 10], scale: [1, 0.98] }, { duration: 0.18 });
    } else {
      backdrop.remove();
    }
    document.body.classList.remove('modal-open');
    if (previouslyFocused && typeof previouslyFocused.focus === 'function') previouslyFocused.focus();
    if (typeof onClose === 'function') onClose();
  }

  function onKeydown(event) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = qsa(FOCUSABLE, dialog);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  closeButton.addEventListener('click', close);
  backdrop.addEventListener('mousedown', (event) => {
    if (event.target === backdrop) close();
  });
  document.addEventListener('keydown', onKeydown);
  document.body.append(backdrop);
  document.body.classList.add('modal-open');
  play(backdrop, { opacity: [0, 1] }, { duration: 0.18 });
  play(dialog, isDrawer ? { x: [80, 0], opacity: [0, 1] } : { opacity: [0, 1], y: [18, 0], scale: [0.97, 1] }, { duration: isDrawer ? 0.32 : 0.28 });
  (qsa(FOCUSABLE, dialog)[1] ?? closeButton).focus();
  return { close, element: dialog };
}

/** Yes/no dialog. Resolves true when confirmed, false when cancelled or dismissed. */
export function confirmDialog({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    let answer = false;
    const confirmButton = createEl('button', { className: `btn ${danger ? 'btn--danger' : 'btn--primary'}`, text: confirmLabel, attrs: { type: 'button' } });
    const cancelButton = createEl('button', { className: 'btn btn--ghost', text: cancelLabel, attrs: { type: 'button' } });
    const body = createEl('div', { className: 'confirm' }, [
      createEl('p', { text: message }),
      createEl('div', { className: 'confirm__actions' }, [cancelButton, confirmButton]),
    ]);
    const modal = openModal({ title, body, onClose: () => resolve(answer) });
    confirmButton.addEventListener('click', () => { answer = true; modal.close(); });
    cancelButton.addEventListener('click', () => modal.close());
    confirmButton.focus();
  });
}
