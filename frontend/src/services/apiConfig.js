function resolveApiBaseUrl() {
  const configured = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (!configured) {
    return 'http://localhost:8080/api';
  }
  return configured.endsWith('/api') ? configured : `${configured}/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();

export function buildApiUrl(path = '') {
  if (!path) {
    return API_BASE_URL;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

export function getBackendConnectionErrorMessage() {
  return `Unable to connect to the backend API (${API_BASE_URL}). Please verify that the server is running and reachable.`;
}
