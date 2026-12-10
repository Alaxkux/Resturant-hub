/** Small DOM helpers. They never parse strings as HTML, so user input cannot inject markup. */
export function qs(selector, scope = document) {
  return scope.querySelector(selector);
}

export function qsa(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector));
}

export function createEl(tag, { className, text, attrs = {} } = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  Object.entries(attrs).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== false) node.setAttribute(key, value === true ? '' : String(value));
  });
  children.forEach((child) => {
    if (child) node.append(child);
  });
  return node;
}

export function clearNode(node) {
  node.replaceChildren();
}

function escapeXml(text) {
  return String(text).replace(/[<>&"']/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[char]));
}

/** A warm placeholder shown when a photo fails to load. */
export function fallbackImage(label = '') {
  const text = escapeXml(String(label).slice(0, 30));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#FFF0E9"/><g fill="none" stroke="#DF552D" stroke-width="3" stroke-linecap="round" opacity="0.55"><path d="M168 96v52a14 14 0 0 0 10 13v43M168 96v30M186 96v30M204 96v52a14 14 0 0 1-10 13"/><path d="M236 96c-12 10-16 28-16 44 0 8 4 14 10 16v48M236 96v108"/></g><text x="200" y="255" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#DF552D">${text}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/** Creates an <img> that swaps to a placeholder if the source fails. */
export function createImage({ src, alt = '', className = '', fallbackLabel = '', width, height, eager = false } = {}) {
  const img = document.createElement('img');
  img.alt = alt;
  img.loading = eager ? 'eager' : 'lazy';
  img.decoding = 'async';
  if (width) img.width = width;
  if (height) img.height = height;
  if (className) img.className = className;
  let failed = false;
  const markLoaded = () => img.classList.add('is-loaded');
  img.addEventListener('load', markLoaded);
  img.addEventListener('error', () => {
    if (failed) return;
    failed = true;
    img.src = fallbackImage(fallbackLabel || alt);
    img.classList.add('is-fallback');
    markLoaded();
  });
  img.src = src || fallbackImage(fallbackLabel || alt);
  return img;
}

/** Shows messages next to fields. `errors` maps field names to messages ('' clears). Focuses the first invalid field. */
export function showFormErrors(form, errors) {
  let firstInvalid = null;
  qsa('[data-error-for]', form).forEach((slot) => {
    const name = slot.dataset.errorFor;
    const message = errors[name] ?? '';
    slot.textContent = message;
    const field = form.elements[name];
    const target = field && typeof field.length === 'number' && !field.tagName ? field[0] : field;
    if (!target) return;
    if (message) {
      target.setAttribute('aria-invalid', 'true');
      firstInvalid = firstInvalid ?? target;
    } else {
      target.removeAttribute('aria-invalid');
    }
  });
  if (firstInvalid) firstInvalid.focus();
}

export function setFormMessage(node, message, type = 'error') {
  if (!node) return;
  node.textContent = message;
  node.hidden = !message;
  node.dataset.type = type;
}
