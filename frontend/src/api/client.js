const API = import.meta.env.VITE_API_URL || '/api';

function authHeaders(json = true) {
  const token = localStorage.getItem('applyflow_token');
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers['Content-Type'] = 'application/json';
  return headers;
}

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { ...authHeaders(), ...options.headers },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || res.statusText);
    if (data.code) err.code = data.code;
    throw err;
  }
  return data;
}

export const api = {
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
  stats: () => request('/dashboard/stats'),
  pipeline: () => request('/applications/pipeline'),
  applications: (status) =>
    request(status ? `/applications?status=${status}` : '/applications'),
  updateStatus: (id, body) =>
    request(`/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) }),
  refreshMatch: (id) => request(`/applications/${id}/match`, { method: 'POST' }),
  jobs: () => request('/jobs'),
  createJob: (body) => request('/jobs', { method: 'POST', body: JSON.stringify(body) }),
  importJob: (body) => request('/jobs/import', { method: 'POST', body: JSON.stringify(body) }),
  ollamaHealth: () =>
    fetch(`${API}/health/ollama`).then((r) => r.json()),
  uploadResume: async (file, isPrimary = true) => {
    const form = new FormData();
    form.append('file', file);
    if (!isPrimary) form.append('isPrimary', 'false');
    const res = await fetch(`${API}/resumes/upload`, {
      method: 'POST',
      headers: authHeaders(false),
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || res.statusText);
    return data;
  },
  generateDossier: (applicationId) =>
    request(`/applications/${applicationId}/dossier`, { method: 'POST' }),
  downloadDossier: async (applicationId, exportId, filename = 'dossier.zip') => {
    const res = await fetch(`${API}/applications/${applicationId}/dossier/${exportId}`, {
      headers: authHeaders(false),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || res.statusText);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },
  resumes: () => request('/resumes'),
  followUps: () => request('/follow-ups'),
  completeFollowUp: (id) => request(`/follow-ups/${id}/complete`, { method: 'PATCH' }),
  generateCoverLetter: (applicationId) =>
    request(`/applications/${applicationId}/cover-letters/generate`, { method: 'POST' }),
  getConsent: () => request('/auto-apply/consent'),
  setConsent: (mode) =>
    request('/auto-apply/consent', { method: 'PUT', body: JSON.stringify({ mode }) }),
  audits: () => request('/auto-apply/audits'),
  queueAutoApply: (applicationId) =>
    request(`/auto-apply/queue/${applicationId}`, { method: 'POST' }),
  approveAudit: (auditId) => request(`/auto-apply/approve/${auditId}`, { method: 'POST' }),
  rejectAudit: (auditId, reason) =>
    request(`/auto-apply/reject/${auditId}`, { method: 'POST', body: JSON.stringify({ reason }) }),
  getInterview: (applicationId) => request(`/applications/${applicationId}/interview`),
};
