/**
 * DEMO AUTHENTICATION: for learning and demonstration only.
 * Accounts live in this browser's localStorage. Passwords are salted and hashed (SHA-256 via the Web Crypto API)
 * so plain text is never stored, but a real app must hash on a SERVER with a slow algorithm (bcrypt, scrypt or Argon2)
 * and use secure, HttpOnly session cookies. Anyone with access to this browser can read or edit this data.
 */
import { STORAGE_KEYS, readJSON, writeJSON, removeKey, readSessionJSON, writeSessionJSON, removeSessionKey } from './storage-service.js';
import { uid } from '../utils/helpers.js';
import {
  hasErrors, normaliseEmail, normalisePhone, validateConfirmPassword, validateEmail,
  validateFullName, validatePassword, validatePhone,
} from '../utils/validators.js';

export const DEMO_ACCOUNT = Object.freeze({
  fullName: 'Demo Student',
  email: 'demo@restauranthub.test',
  phone: '08012345678',
  password: 'Demo1234',
});

const isUserList = (value) => Array.isArray(value) && value.every((user) => user && typeof user.id === 'string' && typeof user.email === 'string' && typeof user.passwordHash === 'string');
const isSession = (value) => value && typeof value.userId === 'string';

export function getStoredUsers() {
  return readJSON(STORAGE_KEYS.users, [], isUserList);
}

export function saveUsers(users) {
  return writeJSON(STORAGE_KEYS.users, users);
}

export function toPublicUser(user) {
  return { id: user.id, fullName: user.fullName, email: user.email, phone: user.phone, createdAt: user.createdAt };
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function fallbackHash(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

async function hashPassword(password, salt, algorithm) {
  const input = `${salt}:${password}`;
  if (algorithm === 'sha256-demo' && globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
    return toHex(digest);
  }
  return fallbackHash(input);
}

function preferredAlgorithm() {
  // Web Crypto only exists in secure contexts (https or localhost). The weaker fallback is for demo continuity only.
  return globalThis.crypto?.subtle ? 'sha256-demo' : 'fnv1a-demo';
}

async function buildUser({ fullName, email, phone, password }) {
  const salt = uid('salt');
  const algorithm = preferredAlgorithm();
  return {
    id: uid('user'),
    fullName: fullName.trim(),
    email: normaliseEmail(email),
    phone: normalisePhone(phone),
    createdAt: new Date().toISOString(),
    passwordSalt: salt,
    passwordAlgorithm: algorithm,
    passwordHash: await hashPassword(password, salt, algorithm),
  };
}

function startSession(userId, remember) {
  const session = { userId, startedAt: new Date().toISOString(), remember: Boolean(remember) };
  if (remember) {
    removeSessionKey(STORAGE_KEYS.session);
    return writeJSON(STORAGE_KEYS.session, session);
  }
  removeKey(STORAGE_KEYS.session);
  return writeSessionJSON(STORAGE_KEYS.session, session);
}

export async function registerUser(fields) {
  const errors = {
    fullName: validateFullName(fields.fullName),
    email: validateEmail(fields.email),
    phone: validatePhone(fields.phone),
    password: validatePassword(fields.password),
    confirmPassword: validateConfirmPassword(fields.password, fields.confirmPassword),
  };
  const users = getStoredUsers();
  if (!errors.email && users.some((user) => user.email === normaliseEmail(fields.email))) {
    errors.email = 'An account with this email already exists. Try logging in.';
  }
  if (hasErrors(errors)) return { ok: false, errors };

  const user = await buildUser(fields);
  if (!saveUsers([...users, user])) return { ok: false, errors: { form: 'Your browser blocked saving the account. Check your storage settings.' } };
  startSession(user.id, false);
  return { ok: true, user: toPublicUser(user) };
}

export async function loginUser({ email, password, remember }) {
  const errors = { email: validateEmail(email), password: password ? '' : 'Enter your password.' };
  if (hasErrors(errors)) return { ok: false, errors };

  const user = getStoredUsers().find((candidate) => candidate.email === normaliseEmail(email));
  if (!user) return { ok: false, errors: { email: 'No account found with that email. Check the spelling or create an account.' } };

  const hash = await hashPassword(password, user.passwordSalt, user.passwordAlgorithm);
  if (hash !== user.passwordHash) return { ok: false, errors: { password: 'That password is not correct. Try again.' } };

  if (!startSession(user.id, remember)) return { ok: false, errors: { form: 'Your browser blocked saving your session. Check your storage settings.' } };
  return { ok: true, user: toPublicUser(user) };
}

export function logout() {
  removeSessionKey(STORAGE_KEYS.session);
  removeKey(STORAGE_KEYS.session);
}

/** Returns the signed-in user (without password data) or null. */
export function getCurrentUser() {
  const session = readSessionJSON(STORAGE_KEYS.session, null, isSession) ?? readJSON(STORAGE_KEYS.session, null, isSession);
  if (!session) return null;
  const user = getStoredUsers().find((candidate) => candidate.id === session.userId);
  return user ? toPublicUser(user) : null;
}

/** Creates the demo account on first run so the app can be tested without registering. */
export async function ensureDemoUser() {
  if (getStoredUsers().some((user) => user.email === DEMO_ACCOUNT.email)) return;
  const user = await buildUser(DEMO_ACCOUNT);
  saveUsers([...getStoredUsers(), user]);
}
