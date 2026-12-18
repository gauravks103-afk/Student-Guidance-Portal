// Authentication Service connecting React to Java Spring Boot Auth REST API
import { buildApiUrl, getBackendConnectionErrorMessage } from './apiConfig';

const AUTH_BASE_URL = buildApiUrl('/auth');

const AUTH_STORAGE_KEY = 'student_portal_auth_user';
const AUTH_TOKEN_KEY = 'student_portal_auth_token';

export const REQUEST_TIMEOUT_MS = 150000;
export const COLD_START_HINT_DELAY_MS = 5000;

async function handleAuthResponse(response, { includeStatus = false } = {}) {
  let data = null;
  let parsedJson = false;
  try {
    const rawText = await response.text();
    if (rawText && rawText.trim()) {
      data = JSON.parse(rawText);
      parsedJson = true;
    }
  } catch {
    // response body was not valid JSON
  }

  if (response.ok) {
    if (!parsedJson || !data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('Received an unexpected response from the server. Please try again.');
    }
    return includeStatus ? { ...data, httpStatus: response.status } : data;
  }

  const safeData = data && typeof data === 'object' && !Array.isArray(data) ? data : {};

  if (response.status === 409) {
    throw new Error(safeData.message || 'An account with this email address already exists. Please login instead.');
  } else if (response.status === 401) {
    throw new Error(safeData.message || 'Invalid email or password');
  } else if (response.status === 403) {
    throw new Error(safeData.message || 'Access denied: You do not have permission.');
  } else if (response.status === 400) {
    throw new Error(safeData.message || 'Please fill in all required fields properly.');
  } else if (response.status >= 500) {
    throw new Error(safeData.message || 'The server encountered an error. Please try again later.');
  }

  throw new Error(safeData.message || `Authentication failed with status ${response.status}`);
}

function handleNetworkError(err) {
  if (err && err.name === 'AbortError') {
    throw new Error('The request timed out while waiting for the server. If the server was waking up, please wait a moment and try again.');
  }
  if (
    err &&
    err.name === 'TypeError' &&
    typeof err.message === 'string' &&
    /fetch|load failed|networkerror|network request failed/i.test(err.message)
  ) {
    throw new Error(getBackendConnectionErrorMessage());
  }
  throw err;
}

async function fetchWithTimeout(url, fetchOptions, requestOptions = {}) {
  const timeoutMs =
    typeof requestOptions.timeoutMs === 'number' && requestOptions.timeoutMs > 0
      ? requestOptions.timeoutMs
      : REQUEST_TIMEOUT_MS;
  const onSlowRequest = requestOptions.onSlowRequest;

  const controller = new AbortController();
  const slowTimer =
    typeof onSlowRequest === 'function'
      ? setTimeout(() => {
          onSlowRequest();
        }, COLD_START_HINT_DELAY_MS)
      : null;
  const timeoutTimer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutTimer);
    if (slowTimer !== null) {
      clearTimeout(slowTimer);
    }
  }
}

export const AUTH_EXPIRED_EVENT = 'portal:auth-expired';

/**
 * Register a new student via Java Spring Boot (POST /api/auth/register).
 * Session tokens are issued upon explicit sign-in on the Login page.
 */
export async function registerStudent(registrationData, options = {}) {
  try {
    const response = await fetchWithTimeout(
      `${AUTH_BASE_URL}/register`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(registrationData),
      },
      options
    );
    return await handleAuthResponse(response, { includeStatus: true });
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * Login student via Java Spring Boot (POST /api/auth/login)
 * Receives and stores JWT token upon successful authentication
 */
export async function loginStudent(credentials, options = {}) {
  try {
    const response = await fetchWithTimeout(
      `${AUTH_BASE_URL}/login`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(credentials),
      },
      options
    );
    const result = await handleAuthResponse(response);
    if (result && result.student && result.token) {
      saveAuthSession(result.student, result.token);
    }
    return result;
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * Decode JWT payload safely to inspect expiration claim on the client
 */
function parseJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const payload = parseJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number') {
    return true;
  }
  return payload.exp * 1000 <= Date.now();
}

/**
 * Save authenticated student session and JWT access token in localStorage
 */
export function saveAuthSession(student, token) {
  try {
    if (student) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(student));
      localStorage.setItem('student_session', JSON.stringify({ id: student.id, email: student.email }));
    }
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
  } catch (err) {
    console.warn('Could not save auth session:', err);
  }
}

/**
 * Get JWT access token
 */
export function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

/**
 * Returns Authorization header with Bearer token
 */
export function getAuthHeaders() {
  const token = getAuthToken();
  const headers = {
    'Accept': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Retrieve active authenticated student from local storage
 */
export function getCurrentStudent() {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (err) {
    console.warn('Could not read auth session:', err);
  }
  return null;
}

/**
 * Clear authentication session and JWT token
 */
export function logoutStudent() {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem('student_session');
  } catch (err) {
    console.warn('Could not clear auth session:', err);
  }
}

/**
 * Clear expired/rejected session and notify App state to redirect to Login
 */
export function handleUnauthorizedSession() {
  logoutStudent();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }
}

/**
 * Check if a student is currently authenticated with a non-expired JWT token
 */
export function isAuthenticated() {
  const token = getAuthToken();
  const student = getCurrentStudent();
  if (!token || !student) {
    return false;
  }
  if (isTokenExpired(token)) {
    logoutStudent();
    return false;
  }
  return true;
}
