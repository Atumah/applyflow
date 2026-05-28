const statusEl = document.getElementById('status');
let lastFieldMap = null;
let lastJob = null;

function setStatus(text, type = '') {
  statusEl.textContent = text;
  statusEl.className = `status ${type}`;
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function extractFromTab(tabId) {
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId },
    func: () => window.__applyflowExtract?.(),
  });
  return result;
}

document.getElementById('save-token').addEventListener('click', async () => {
  const token = document.getElementById('token').value.trim();
  await chrome.storage.local.set({ token });
  setStatus('Token saved', 'ok');
});

chrome.storage.local.get('token').then(({ token }) => {
  if (token) document.getElementById('token').value = token;
});

document.getElementById('upload-cv').addEventListener('click', async () => {
  const fileInput = document.getElementById('resume-file');
  const file = fileInput.files?.[0];
  if (!file) {
    setStatus('Choose a file first', 'error');
    return;
  }
  const { token } = await chrome.storage.local.get('token');
  if (!token) {
    setStatus('Save your API token first', 'error');
    return;
  }

  setStatus('Uploading…');
  const buffer = await file.arrayBuffer();
  chrome.runtime.sendMessage(
    {
      type: 'UPLOAD_RESUME',
      arrayBuffer: Array.from(new Uint8Array(buffer)),
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
    },
    (res) => {
      if (res?.ok) setStatus('Resume uploaded', 'ok');
      else setStatus(res?.error || 'Upload failed', 'error');
    },
  );
});

document.getElementById('analyze').addEventListener('click', async () => {
  const { token } = await chrome.storage.local.get('token');
  if (!token) {
    setStatus('Save your API token first', 'error');
    return;
  }

  const tab = await getActiveTab();
  if (!tab?.id) return;

  setStatus('Analyzing…');
  const extracted = await extractFromTab(tab.id);
  if (!extracted?.pageText) {
    setStatus('Could not read page', 'error');
    return;
  }

  chrome.runtime.sendMessage(
    {
      type: 'ANALYZE',
      pageText: extracted.pageText,
      url: extracted.url,
      fields: extracted.fields,
    },
    async (res) => {
      if (!res?.ok) {
        setStatus(res?.error || 'Analyze failed', 'error');
        return;
      }
      lastFieldMap = res.data.fieldMap;
      lastJob = res.data.job;
      await chrome.storage.local.set({ fieldMap: lastFieldMap });
      setStatus(
        `Mapped ${Object.keys(lastFieldMap).length} fields (${res.data.source}) — ${lastJob?.company || 'job'}`,
        'ok',
      );
    },
  );
});

document.getElementById('fill').addEventListener('click', async () => {
  const stored = await chrome.storage.local.get('fieldMap');
  const fieldMap = lastFieldMap || stored.fieldMap;
  if (!fieldMap) {
    setStatus('Run Analyze first', 'error');
    return;
  }

  const tab = await getActiveTab();
  if (!tab?.id) return;

  chrome.tabs.sendMessage(tab.id, { type: 'AUTOFILL', fieldMap }, (res) => {
    if (chrome.runtime.lastError) {
      setStatus('Reload the page and try again', 'error');
      return;
    }
    setStatus(`Filled ${res?.filled ?? 0} fields`, 'ok');
  });
});

document.getElementById('motivation').addEventListener('click', async () => {
  const { token } = await chrome.storage.local.get('token');
  if (!token) {
    setStatus('Save your API token first', 'error');
    return;
  }

  const tab = await getActiveTab();
  if (!tab?.id) return;

  setStatus('Generating PDF…');
  const extracted = await extractFromTab(tab.id);

  chrome.runtime.sendMessage(
    {
      type: 'MOTIVATION_PDF',
      pageText: extracted.pageText,
      url: extracted.url,
      company: lastJob?.company,
      jobId: lastJob?.id,
    },
    (res) => {
      if (res?.ok) setStatus('PDF download started', 'ok');
      else setStatus(res?.error || 'PDF failed', 'error');
    },
  );
});
