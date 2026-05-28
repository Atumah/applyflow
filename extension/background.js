const API_BASE = 'http://localhost:4005/api';

async function apiRequest(path, { method = 'GET', token, body, blob } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });

  if (blob) {
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || res.statusText);
    }
    return res.blob();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    try {
      const { token } = await chrome.storage.local.get('token');

      if (msg.type === 'ANALYZE') {
        const data = await apiRequest('/extension/analyze', {
          method: 'POST',
          token,
          body: {
            pageText: msg.pageText,
            url: msg.url,
            fields: msg.fields || [],
            jobId: msg.jobId,
          },
        });
        sendResponse({ ok: true, data });
        return;
      }

      if (msg.type === 'MOTIVATION_PDF') {
        const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
        const res = await fetch(`${API_BASE}/extension/motivation`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            pageText: msg.pageText,
            url: msg.url,
            jobId: msg.jobId,
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || res.statusText);
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const company = (msg.company || 'company').replace(/[^\w.-]+/g, '_');
        await chrome.downloads.download({
          url,
          filename: `motivation-${company}.pdf`,
          saveAs: true,
        });
        sendResponse({ ok: true });
        return;
      }

      if (msg.type === 'UPLOAD_RESUME') {
        const form = new FormData();
        const bytes = new Uint8Array(msg.arrayBuffer);
        const blob = new Blob([bytes], { type: msg.mimeType || 'application/octet-stream' });
        form.append('file', blob, msg.fileName || 'resume.pdf');
        const data = await apiRequest('/resumes/upload', {
          method: 'POST',
          token,
          body: form,
        });
        sendResponse({ ok: true, data });
        return;
      }

      sendResponse({ ok: false, error: 'Unknown message type' });
    } catch (err) {
      sendResponse({ ok: false, error: err.message });
    }
  })();
  return true;
});
