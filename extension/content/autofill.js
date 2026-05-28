const KEY_ALIASES = {
  firstname: 'firstName',
  fname: 'firstName',
  lastname: 'lastName',
  lname: 'lastName',
  name: 'fullName',
  email: 'email',
  mail: 'email',
  phone: 'phone',
  tel: 'phone',
  linkedin: 'linkedin',
  website: 'website',
  url: 'website',
  location: 'location',
  city: 'city',
  country: 'country',
};

function normalizeKey(raw) {
  const s = String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  return KEY_ALIASES[s] || raw;
}

function matchFieldKey(el, fieldMap) {
  const parts = [
    el.name,
    el.id,
    el.getAttribute('aria-label'),
    el.placeholder,
    el.labels?.[0]?.textContent,
  ]
    .filter(Boolean)
    .join(' ');

  const hay = parts.toLowerCase();

  for (const [key, value] of Object.entries(fieldMap)) {
    if (!value) continue;
    const k = key.toLowerCase();
    if (hay.includes(k) || hay.includes(k.replace(/([A-Z])/g, ' $1').trim())) {
      return value;
    }
  }

  for (const token of hay.split(/[\s_-]+/)) {
    const mapped = normalizeKey(token);
    if (fieldMap[mapped]) return fieldMap[mapped];
  }

  return null;
}

function setFieldValue(el, value) {
  if (!value || el.disabled || el.readOnly) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === 'select') {
    const opt = [...el.options].find(
      (o) => o.text.toLowerCase().includes(String(value).toLowerCase().slice(0, 20)),
    );
    if (opt) {
      el.value = opt.value;
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
    return false;
  }
  el.focus();
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}

window.__applyflowAutofill = function applyflowAutofill(fieldMap) {
  if (!fieldMap || typeof fieldMap !== 'object') return { filled: 0 };

  let filled = 0;
  document.querySelectorAll('input, textarea, select').forEach((el) => {
    if (el.type === 'hidden' || el.type === 'submit' || el.type === 'button') return;
    const value = matchFieldKey(el, fieldMap);
    if (value && setFieldValue(el, value)) filled += 1;
  });
  return { filled };
};

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === 'AUTOFILL' && msg.fieldMap) {
    const result = window.__applyflowAutofill(msg.fieldMap);
    sendResponse({ ok: true, ...result });
  }
  return true;
});
