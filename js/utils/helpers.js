export function debounce(fn, wait = 200) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

export function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function pluralise(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

const ID_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function randomChars(length) {
  const values = new Uint32Array(length);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(values);
  } else {
    values.forEach((_, i) => { values[i] = Math.floor(Math.random() * 4294967296); });
  }
  return Array.from(values, (value) => ID_ALPHABET[value % ID_ALPHABET.length]).join('');
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}${randomChars(5).toLowerCase()}`;
}

/** Order references look like RH-260412-K7M2Q. `existing` is a Set of references already used. */
export function generateOrderRef(existing = new Set(), now = new Date()) {
  const stamp = [now.getFullYear() % 100, now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('');
  let reference;
  do {
    reference = `RH-${stamp}-${randomChars(5)}`;
  } while (existing.has(reference));
  return reference;
}
