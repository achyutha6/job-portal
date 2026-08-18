const API_BASE = '/api';

async function apiRequest(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = localStorage.getItem('token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

const Api = {
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload, auth: false }),

  getJobs: (query = '') => apiRequest('/jobs' + query, { auth: false }),
  getJob: (id) => apiRequest(`/jobs/${id}`, { auth: false }),
  createJob: (payload) => apiRequest('/jobs', { method: 'POST', body: payload }),
  updateJob: (id, payload) => apiRequest(`/jobs/${id}`, { method: 'PUT', body: payload }),
  deleteJob: (id) => apiRequest(`/jobs/${id}`, { method: 'DELETE' }),
  myJobs: () => apiRequest('/jobs/mine/list'),

  applyJob: (payload) => apiRequest('/applications', { method: 'POST', body: payload }),
  myApplications: () => apiRequest('/applications/mine'),
  withdrawApplication: (id) => apiRequest(`/applications/${id}`, { method: 'DELETE' }),
  jobApplications: (jobId) => apiRequest(`/applications/job/${jobId}`),
  updateApplicationStatus: (id, status) => apiRequest(`/applications/${id}/status`, { method: 'PUT', body: { status } }),

  adminStats: () => apiRequest('/admin/stats'),
  adminUsers: () => apiRequest('/admin/users'),
  adminUpdateRole: (id, role) => apiRequest(`/admin/users/${id}/role`, { method: 'PUT', body: { role } }),
  adminDeleteUser: (id) => apiRequest(`/admin/users/${id}`, { method: 'DELETE' }),
};
