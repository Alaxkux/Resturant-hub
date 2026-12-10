import { qs, setFormMessage, showFormErrors } from '../utils/dom.js';
import { formatDate } from '../utils/formatters.js';
import { logout, getCurrentUser } from '../services/auth-service.js';
import { getInitials, updateProfile } from '../services/user-service.js';
import { getOrdersForUser } from '../services/order-service.js';
import { STORAGE_EVENT } from '../services/storage-service.js';
import { pageUrl } from '../utils/paths.js';
import { requireLogin } from '../features/navigation.js';
import { getFavouriteIds } from '../features/favourites.js';
import { showToast } from '../../components/toast/toast.js';

export function init() {
  if (!requireLogin()) return;
  let leaving = false;
  const el = {
    avatar: qs('[data-profile-avatar]'), name: qs('[data-profile-name]'), email: qs('[data-profile-email]'),
    phone: qs('[data-profile-phone]'), since: qs('[data-profile-since]'),
    view: qs('[data-profile-view]'), form: qs('[data-profile-form]'),
    edit: qs('[data-edit-profile]'), cancel: qs('[data-cancel-edit]'), logout: qs('[data-logout-button]'),
    favCount: qs('[data-profile-favourites-count]'), orderCount: qs('[data-profile-orders-count]'),
  };
  if (Object.values(el).some((node) => !node)) {
    console.error('Profile page is missing expected elements.');
    return;
  }

  function render() {
    const user = getCurrentUser();
    if (!user) {
      if (!leaving) window.location.assign(pageUrl('login'));
      return;
    }
    el.avatar.textContent = getInitials(user.fullName);
    el.name.textContent = user.fullName;
    el.email.textContent = user.email;
    el.phone.textContent = user.phone;
    el.since.textContent = formatDate(user.createdAt);
    el.favCount.textContent = String(getFavouriteIds().length);
    el.orderCount.textContent = String(getOrdersForUser(user.id).length);
  }

  function setEditing(editing) {
    el.view.hidden = editing;
    el.form.hidden = !editing;
    if (editing) {
      const user = getCurrentUser();
      el.form.elements.fullName.value = user.fullName;
      el.form.elements.email.value = user.email;
      el.form.elements.phone.value = user.phone;
      showFormErrors(el.form, {});
      setFormMessage(qs('[data-form-message]', el.form), '');
      el.form.elements.fullName.focus();
    } else {
      el.edit.focus();
    }
  }

  el.edit.addEventListener('click', () => setEditing(true));
  el.cancel.addEventListener('click', () => setEditing(false));
  el.logout.addEventListener('click', () => {
    leaving = true;
    logout();
    window.location.assign(pageUrl('home'));
  });
  el.form.addEventListener('submit', (event) => {
    event.preventDefault();
    const user = getCurrentUser();
    if (!user) return;
    const data = new FormData(el.form);
    const result = updateProfile(user.id, {
      fullName: String(data.get('fullName') ?? ''), email: String(data.get('email') ?? ''), phone: String(data.get('phone') ?? ''),
    });
    if (!result.ok) {
      showFormErrors(el.form, result.errors);
      if (result.errors.form) setFormMessage(qs('[data-form-message]', el.form), result.errors.form);
      return;
    }
    showToast('Profile updated.', { type: 'success' });
    setEditing(false);
  });

  window.addEventListener(STORAGE_EVENT, render);
  render();
}
