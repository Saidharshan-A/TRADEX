const API_URL = 'http://127.0.0.1:8000/api';

// Token management
export const getToken = () => localStorage.getItem('tradex_token');
export const setToken = (token: string) => localStorage.setItem('tradex_token', token);
export const clearToken = () => localStorage.removeItem('tradex_token');

const authHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getToken()}`
});

// Auth API
export const authApi = {
  signup: async (email: string, password: string, name?: string) => {
    const res = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name })
    });
    if (!res.ok) throw new Error((await res.json()).detail || 'Signup failed');
    const data = await res.json();
    setToken(data.access_token);
    return data;
  },

  signin: async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) throw new Error((await res.json()).detail || 'Invalid credentials');
    const data = await res.json();
    setToken(data.access_token);
    return data;
  },

  googleAuth: async (idToken: string) => {
    const res = await fetch(`${API_URL}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_token: idToken })
    });
    if (!res.ok) throw new Error((await res.json()).detail || 'Google auth failed');
    const data = await res.json();
    setToken(data.access_token);
    return data;
  },

  logout: () => clearToken()
};

// Trades API
export const tradesApi = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/trades`, { headers: authHeaders() });
    if (!res.ok) throw new Error('Failed to fetch trades');
    return res.json();
  },

  create: async (trade: any) => {
    const res = await fetch(`${API_URL}/trades`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(trade)
    });
    if (!res.ok) throw new Error('Failed to create trade');
    return res.json();
  },

  update: async (id: string, trade: any) => {
    const res = await fetch(`${API_URL}/trades/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(trade)
    });
    if (!res.ok) throw new Error('Failed to update trade');
    return res.json();
  },

  delete: async (id: string) => {
    const res = await fetch(`${API_URL}/trades/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete trade');
  }
};

// Analytics API
export const analyticsApi = {
  getSummary: async () => {
    const res = await fetch(`${API_URL}/analytics/summary`, { headers: authHeaders() });
    if (!res.ok) throw new Error('Failed to fetch analytics');
    return res.json();
  },

  getEquity: async () => {
    const res = await fetch(`${API_URL}/analytics/equity`, { headers: authHeaders() });
    if (!res.ok) throw new Error('Failed to fetch equity data');
    return res.json();
  }
};
