import { qs, setFormMessage, showFormErrors } from '../utils/dom.js';
import { createEl } from '../utils/dom.js';
import { DEMO_ACCOUNT, getCurrentUser, loginUser, registerUser } from '../services/auth-service.js';
import { popReturnUrl } from '../features/navigation.js';
import { openModal } from '../../components/modal/modal.js';

function formValues(form) {
  const data = new FormData(form);
  return {
    fullName: data.get('fullName') ?? '',
    email: data.get('email') ?? '',
    phone: data.get('phone') ?? '',
    password: data.get('password') ?? '',
    confirmPassword: data.get('confirmPassword') ?? '',
    remember: data.get('remember') === 'on',
  };
}

function bindSubmit(form, submitAction, successMessage) {
  const message = qs('[data-form-message]', form);
  const button = qs('[type="submit"]', form);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setFormMessage(message, '');
    button.disabled = true;
    try {
      const result = await submitAction(formValues(form));
      if (!result.ok) {
        showFormErrors(form, result.errors);
        if (result.errors.form) setFormMessage(message, result.errors.form, 'error');
        button.disabled = false;
        return;
      }
      showFormErrors(form, {});
      setFormMessage(message, successMessage, 'success');
      window.setTimeout(() => window.location.assign(popReturnUrl()), 700);
    } catch (error) {
      console.error(error);
      setFormMessage(message, 'Something went wrong. Please try again.', 'error');
      button.disabled = false;
    }
  });
}

function initLogin(form) {
  const hint = qs('[data-demo-fill]');
  if (hint) {
    qs('[data-demo-email]', hint).textContent = DEMO_ACCOUNT.email;
    qs('[data-demo-password]', hint).textContent = DEMO_ACCOUNT.password;
    qs('button', hint).addEventListener('click', () => {
      form.elements.email.value = DEMO_ACCOUNT.email;
      form.elements.password.value = DEMO_ACCOUNT.password;
      form.elements.password.focus();
    });
  }
  const forgot = qs('[data-forgot]');
  if (forgot) {
    forgot.addEventListener('click', (event) => {
      event.preventDefault();
      openModal({
        title: 'Forgot your password?',
        body: createEl('p', { text: 'Password reset needs a server that can send emails, and this demo runs entirely in your browser. You can create a new account, or use the demo account shown on the login page.' }),
      });
    });
  }
  bindSubmit(form, loginUser, 'Welcome back! Taking you there now...');
}

export function init() {
  if (getCurrentUser()) {
    window.location.replace(popReturnUrl());
    return;
  }
  const form = qs('[data-auth-form]');
  if (!form) return;
  if (document.body.dataset.page === 'login') initLogin(form);
  else bindSubmit(form, registerUser, 'Account created! Taking you to the app...');
}
