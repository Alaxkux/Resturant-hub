import { createEl, createImage } from '../../js/utils/dom.js';
import { createIcon } from '../../js/utils/icons.js';
import { formatNaira } from '../../js/utils/formatters.js';
import { imageUrl } from '../../js/data/images.js';

export function createStepper(item, quantity) {
  return createEl('div', { className: 'stepper' }, [
    createEl('button', { className: 'stepper__btn', attrs: { type: 'button', 'data-action': 'decrease', 'aria-label': `Remove one ${item.name}` } }, [createIcon('minus', 16)]),
    createEl('span', { className: 'stepper__value', text: String(quantity), attrs: { 'aria-live': 'polite' } }),
    createEl('button', { className: 'stepper__btn', attrs: { type: 'button', 'data-action': 'increase', 'aria-label': `Add one more ${item.name}` } }, [createIcon('plus', 16)]),
  ]);
}

function createControl(item, quantity, orderable) {
  if (!item.available) return createEl('span', { className: 'fcard__soldout', text: 'Sold out' });
  if (!orderable) return createEl('span', { className: 'fcard__soldout', text: 'Not taking orders' });
  if (quantity > 0) return createStepper(item, quantity);
  return createEl('button', { className: 'btn btn--primary btn--sm', attrs: { type: 'button', 'data-action': 'add', 'aria-label': `Add ${item.name} to cart` } }, [createIcon('plus', 16), createEl('span', { text: 'Add' })]);
}

/** Menu item card. Clicks are handled by one delegated listener on the menu (see pages/restaurant.js). */
export function createFoodCard(item, { quantity = 0, orderable = true } = {}) {
  const control = createEl('div', { className: 'fcard__control', attrs: { 'data-control': '' } }, [createControl(item, quantity, orderable)]);
  return createEl('article', {
    className: `fcard${item.available ? '' : ' fcard--soldout'}`,
    attrs: { 'data-food-card': '', 'data-item-id': item.id, 'data-orderable': String(orderable) },
  }, [
    createEl('div', { className: 'fcard__media' }, [createImage({ src: imageUrl(item.image, 320, 320), alt: '', fallbackLabel: item.name })]),
    createEl('div', { className: 'fcard__body' }, [
      createEl('h3', { className: 'fcard__name', text: item.name }),
      createEl('p', { className: 'fcard__desc', text: item.description }),
      createEl('div', { className: 'fcard__foot' }, [createEl('span', { className: 'fcard__price', text: formatNaira(item.price) }), control]),
    ]),
  ]);
}

/** Swaps just the add button / stepper on an existing card after the cart changes. */
export function updateFoodCardQuantity(card, item, quantity) {
  const control = card.querySelector('[data-control]');
  const orderable = card.dataset.orderable === 'true';
  control.replaceChildren(createControl(item, quantity, orderable));
}
