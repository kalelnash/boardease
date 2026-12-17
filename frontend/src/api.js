let csrfToken = null;
let onUnauthorized = null;

export function setCsrfToken(token) {
  csrfToken = token;
}

export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

export async function api(path, { method = 'GET', body, formData } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET' && csrfToken) headers['X-CSRF-Token'] = csrfToken;

  const res = await fetch('/api/' + path, {
    method,
    headers,
    credentials: 'same-origin',
    body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });

  if (res.status === 401 && onUnauthorized) onUnauthorized();

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

let listingsCache = null;

export function getListings() {
  if (!listingsCache) {
    listingsCache = api('listings/list.php').catch((e) => {
      listingsCache = null;
      throw e;
    });
  }
  return listingsCache;
}

export function invalidateListings() {
  listingsCache = null;
}

export function photoUrl(path) {
  return '/api/' + path;
}
