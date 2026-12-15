const API = 'http://localhost:4000/api/users';

async function request(url, options) {
  const res = await fetch(url, options);

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? `Request failed (${res.status})`);
  }

  if (res.status === 204) return null;
  return res.json();
}

const json = (method, data) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});

export function getUsers({ page = 1, pageSize = 10, name = '' } = {}) {
  const params = new URLSearchParams({ page, pageSize });
  if (name) params.set('name', name);
  return request(`${API}?${params}`);
}

export function getUser(id) {
  return request(`${API}/${id}`);
}

export function createUser(data) {
  return request(API, json('POST', data));
}

export function updateUser({ id, ...data }) {
  return request(`${API}/${id}`, json('PUT', data));
}

export function deleteUser(id) {
  return request(`${API}/${id}`, { method: 'DELETE' });
}
