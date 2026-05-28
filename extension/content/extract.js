function collectFormLabels() {
  const fields = [];
  const seen = new Set();

  document.querySelectorAll('input, textarea, select').forEach((el) => {
    if (el.type === 'hidden' || el.type === 'submit' || el.type === 'button') return;

    let label = '';
    if (el.id) {
      const forLabel = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (forLabel) label = forLabel.textContent?.trim() || '';
    }
    if (!label && el.labels?.length) label = el.labels[0].textContent?.trim() || '';
    if (!label) label = el.getAttribute('aria-label') || el.placeholder || el.name || el.id || '';

    label = label.replace(/\s+/g, ' ').trim();
    if (!label || seen.has(label)) return;
    seen.add(label);
    fields.push(label);
  });

  return fields;
}

function getPageText() {
  const clone = document.body.cloneNode(true);
  clone.querySelectorAll('script, style, noscript').forEach((n) => n.remove());
  return (clone.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 20000);
}

window.__applyflowExtract = function applyflowExtract() {
  return {
    pageText: getPageText(),
    fields: collectFormLabels(),
    url: window.location.href,
  };
};
