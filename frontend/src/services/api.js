/**
 * All backend calls live here. Uses fetch with credentials:'include'
 * so the browser sends/receives the HttpOnly auth cookie automatically.
 */
const BASE = import.meta.env.VITE_API_URL || '/api';

/** Error carrying the HTTP status and optional per-field messages from the API. */
export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors || {};
  }
}

// AuthContext registers a callback so any 401 logs the user out in the UI.
let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

async function request(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* response had no JSON body */
  }

  if (!res.ok) {
    // Expired/invalid session on a protected call => force logout in the UI.
    // (Login/register 401s are normal "wrong password" errors, so skip those.)
    const isCredentialCall = path.startsWith('/auth/login') || path.startsWith('/auth/register');
    if (res.status === 401 && onUnauthorized && !isCredentialCall) onUnauthorized();
    throw new ApiError(data?.message || 'Something went wrong', res.status, data?.errors);
  }
  return data;
}

export const authApi = {
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
};

export const employeeApi = {
  list: ({ search = '', sortBy = 'createdAt', order = 'desc' } = {}) => {
    const qs = new URLSearchParams({ search, sortBy, order }).toString();
    return request(`/employees?${qs}`);
  },
  create: (payload) => request('/employees', { method: 'POST', body: payload }),
  update: (id, payload) => request(`/employees/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => request(`/employees/${id}`, { method: 'DELETE' }),
};