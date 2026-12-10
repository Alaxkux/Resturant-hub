/** Each validator returns an error message, or '' when the value is valid. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^(?:\+?234|0)[789][01]\d{8}$/;

export const PASSWORD_MIN_LENGTH = 8;

export function normaliseEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

export function normalisePhone(value) {
  return String(value ?? '').replace(/[\s-]/g, '');
}

export function validateFullName(value) {
  const text = String(value ?? '').trim();
  if (!text) return 'Enter your full name.';
  if (text.length < 2) return 'Your name needs at least 2 characters.';
  if (text.length > 80) return 'Your name is too long (80 characters maximum).';
  return '';
}

export function validateEmail(value) {
  const text = normaliseEmail(value);
  if (!text) return 'Enter your email address.';
  if (!EMAIL_PATTERN.test(text)) return 'Enter a valid email, like name@example.com.';
  return '';
}

export function validatePhone(value) {
  const text = normalisePhone(value);
  if (!text) return 'Enter your phone number.';
  if (!PHONE_PATTERN.test(text)) return 'Enter a valid Nigerian number, like 08012345678.';
  return '';
}

export function validatePassword(value) {
  const text = String(value ?? '');
  if (!text) return 'Enter a password.';
  if (text.length < PASSWORD_MIN_LENGTH) return `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  if (text.length > 128) return 'That password is too long (128 characters maximum).';
  return '';
}

export function validateConfirmPassword(password, confirmation) {
  if (!confirmation) return 'Confirm your password.';
  if (password !== confirmation) return 'The two passwords do not match.';
  return '';
}

export function validateRequired(value, message, { min = 1, max = 200 } = {}) {
  const text = String(value ?? '').trim();
  if (!text) return message;
  if (text.length < min) return `${message.replace(/\.$/, '')} (at least ${min} characters).`;
  if (text.length > max) return `Keep this under ${max} characters.`;
  return '';
}

export function hasErrors(errors) {
  return Object.values(errors).some(Boolean);
}
