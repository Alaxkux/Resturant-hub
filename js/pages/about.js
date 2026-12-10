import { qs, setFormMessage, showFormErrors } from '../utils/dom.js';
import { hasErrors, validateEmail, validateFullName, validateRequired } from '../utils/validators.js';

/** The contact form is a demo: it validates, then confirms on screen. Nothing is sent. */
export function init() {
  const form = qs('[data-contact-form]');
  if (!form) return;
  const message = qs('[data-form-message]', form);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const errors = {
      fullName: validateFullName(data.get('fullName')),
      email: validateEmail(data.get('email')),
      message: validateRequired(data.get('message'), 'Write a short message.', { min: 5, max: 500 }),
    };
    showFormErrors(form, errors);
    if (hasErrors(errors)) { setFormMessage(message, ''); return; }
    form.reset();
    setFormMessage(message, 'Thanks! This is a demo, so your message was not sent anywhere.', 'success');
  });
}
