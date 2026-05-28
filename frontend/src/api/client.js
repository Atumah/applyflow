const API = '/api';

function headers() {
  const token = localStorage.getItem('applyflow_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, { ...options, headers: headers() });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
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
