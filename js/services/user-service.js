import { getStoredUsers, saveUsers, toPublicUser } from './auth-service.js';
import { hasErrors, normaliseEmail, normalisePhone, validateEmail, validateFullName, validatePhone } from '../utils/validators.js';

export function getInitials(fullName) {
  const parts = String(fullName ?? '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

export function getFirstName(fullName) {
  return String(fullName ?? '').trim().split(/\s+/)[0] || 'Account';
}

/** Validates and saves profile changes. Returns { ok, user } or { ok: false, errors }. */
export function updateProfile(userId, { fullName, email, phone }) {
  const errors = { fullName: validateFullName(fullName), email: validateEmail(email), phone: validatePhone(phone) };
  const users = getStoredUsers();
  const index = users.findIndex((user) => user.id === userId);
  if (index === -1) return { ok: false, errors: { form: 'Your account could not be found. Please log in again.' } };

  if (!errors.email && users.some((user) => user.id !== userId && user.email === normaliseEmail(email))) {
    errors.email = 'Another account already uses this email.';
  }
  if (hasErrors(errors)) return { ok: false, errors };

  const updated = { ...users[index], fullName: fullName.trim(), email: normaliseEmail(email), phone: normalisePhone(phone) };
  const next = users.slice();
  next[index] = updated;
  if (!saveUsers(next)) return { ok: false, errors: { form: 'Your browser blocked saving the changes.' } };
  return { ok: true, user: toPublicUser(updated) };
}
