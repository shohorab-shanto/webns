const API_BASE = import.meta.env.VITE_API_BASE || 'http://webns.test/api';

async function request(path, { method = 'GET', token, body, isForm } = {}) {
  const headers = {};
  if (!isForm) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
}

export const api = {
  register: (payload) => request('/register', { method: 'POST', body: payload }),
  login: (payload) => request('/login', { method: 'POST', body: payload }),
  logout: (token) => request('/logout', { method: 'POST', token }),

  listTickets: (token) => request('/tickets', { token }),
  createTicket: (token, payload) => {
    const form = new FormData();
    Object.entries(payload).forEach(([k, v]) => {
      if (v !== undefined && v !== null) form.append(k, v);
    });
    return request('/tickets', { method: 'POST', token, body: form, isForm: true });
  },
  showTicket: (token, id) => request(`/tickets/${id}`, { token }),
  updateTicket: (token, id, payload) => request(`/tickets/${id}`, { method: 'PUT', token, body: payload }),
  deleteTicket: (token, id) => request(`/tickets/${id}`, { method: 'DELETE', token }),

  listComments: (token, ticketId) => request(`/tickets/${ticketId}/comments`, { token }),
  addComment: (token, ticketId, payload) => request(`/tickets/${ticketId}/comments`, { method: 'POST', token, body: payload }),

  listMessages: (token, ticketId) => request(`/tickets/${ticketId}/messages`, { token }),
  addMessage: (token, ticketId, payload) => request(`/tickets/${ticketId}/messages`, { method: 'POST', token, body: payload }),
};