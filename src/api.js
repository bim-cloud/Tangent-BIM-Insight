// Flask API client — proxied via vite.config.js → http://141.145.153.32:5000
const BASE = '/api';

let _adminToken = null;
export const setAdminToken = (t) => { _adminToken = t; };

function headers(extra = {}) {
  const h = { 'Content-Type': 'application/json', ...extra };
  if (_adminToken) h['X-Admin-Token'] = _adminToken;
  return h;
}

async function req(method, path, body) {
  const opts = { method, headers: headers() };
  if (body !== undefined) opts.body = JSON.stringify(body);
  const res = await fetch(BASE + path, opts);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `${res.status} ${res.statusText}`);
  }
  // Blob for file downloads
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('text/csv') || ct.includes('application/octet-stream')) {
    return res.blob();
  }
  return res.json();
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const api = {
  // Health
  health: () => req('GET', '/health'),

  // Auth
  adminLogin: (password) => req('POST', '/admin/login', { password }),

  // Profiles
  getProfiles:    ()           => req('GET',    '/profiles'),
  createProfile:  (data)       => req('POST',   '/profiles', data),
  updateProfile:  (id, data)   => req('PUT',    `/profiles/${id}`, data),
  deleteProfile:  (id)         => req('DELETE', `/profiles/${id}`),

  // Sessions
  getSessions: () => req('GET', '/sessions'),

  // History
  getHistory: (date, event) => {
    const params = new URLSearchParams();
    if (date)              params.set('date', date);
    if (event && event !== 'ALL') params.set('event', event);
    const qs = params.toString();
    return req('GET', `/history${qs ? '?' + qs : ''}`);
  },
  clearHistory: (date) => {
    const qs = date ? `?date=${date}` : '';
    return req('DELETE', `/history${qs}`);
  },

  // Tracking
  getTracking:    (date) => req('GET',    `/tracking${date ? '?date=' + date : ''}`),
  deleteTracking: (date) => req('DELETE', `/tracking${date ? '?date=' + date : ''}`),

  // Exports — download CSV files
  exportProfiles: async () => {
    const blob = await req('GET', '/export/profiles');
    downloadBlob(blob, 'profiles.csv');
  },
  exportHistory: async (date) => {
    const blob = await req('GET', `/export/history${date ? '?date=' + date : ''}`);
    downloadBlob(blob, `history${date ? '-' + date : ''}.csv`);
  },
  exportTracking: async (date) => {
    const blob = await req('GET', `/export/tracking${date ? '?date=' + date : ''}`);
    downloadBlob(blob, `tracking-${date || 'today'}.csv`);
  },
};
