import * as SecureStore from 'expo-secure-store';

const BASE_URL = 'http://localhost:3000/api';

async function getToken() {
  return await SecureStore.getItemAsync('auth_token');
}

async function request(path, options = {}) {
  const token = await getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { ...headers, ...options.headers },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json();
  if (!response.ok) {
    throw Object.assign(new Error(data.message || 'Request failed'), { status: response.status, data });
  }
  return data;
}

export const authApi = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  register: (name, email, password) => request('/auth/register', { method: 'POST', body: { name, email, password } }),
  me: () => request('/auth/me'),
};

export const eventsApi = {
  featured: () => request('/events/featured'),
  live: () => request('/events/live'),
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/events${query ? '?' + query : ''}`);
  },
  getById: (id) => request(`/events/${id}`),
  sports: () => request('/events/sports'),
};

export const betsApi = {
  place: (betData) => request('/bets', { method: 'POST', body: betData }),
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/bets${query ? '?' + query : ''}`);
  },
  getById: (id) => request(`/bets/${id}`),
  stats: () => request('/bets/stats'),
};

export const walletApi = {
  get: () => request('/wallet'),
  deposit: (amount) => request('/wallet/deposit', { method: 'POST', body: { amount } }),
  withdraw: (amount) => request('/wallet/withdraw', { method: 'POST', body: { amount } }),
  transactions: () => request('/wallet/transactions'),
};
