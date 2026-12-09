// Authentication Service connecting React to Java Spring Boot Auth REST API
// Backend Base URL: http://localhost:8080/api/auth

const AUTH_BASE_URL =
  typeof window !== 'undefined' && window.location.hostname !== 'localhost'
    ? `http://${window.location.hostname}:8080/api/auth`
    : 'http://localhost:8080/api/auth';

const AUTH_STORAGE_KEY = 'student_portal_auth_user';
const AUTH_TOKEN_KEY = 'student_portal_auth_token';

async function handleAuthResponse(response) {
  let data = {};
  try {
    data = await response.json();
  } catch {
    // response not JSON
  }

  if (response.ok) {
    return data;
  }

  if (response.status === 409) {
    throw new Error(data.message || 'An account with this email address already exists. Please login instead.');
  } else if (response.status === 401) {
    throw new Error(data.message || 'Invalid email or password. Please verify your credentials.');
  } else if (response.status === 403) {
    throw new Error(data.message || 'Access denied: You do not have permission.');
  } else if (response.status === 400) {
    throw new Error(data.message || 'Please fill in all required fields properly.');
  }

  throw new Error(data.message || `Authentication failed with status ${response.status}`);
}

function handleNetworkError(err) {
  if (err.name === 'TypeError' && err.message.toLowerCase().includes('fetch')) {
    throw new Error('Unable to connect to Java backend at port 8080. Please ensure Spring Boot is running.');
  }
  throw err;
}

export const AUTH_EXPIRED_EVENT = 'portal:auth-expired';

/**
 * Register a new student via Java Spring Boot (POST /api/auth/register).
 * Session tokens are issued upon explicit sign-in on the Login page.
 */
export async function registerStudent(registrationData) {
  try {
    const response = await fetch(`${AUTH_BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(registrationData),
    });
    return await handleAuthResponse(response);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * Login student via Java Spring Boot (POST /api/auth/login)
 * Receives and stores JWT token upon successful authentication
 */
export async function loginStudent(credentials) {
  try {
    const response = await fetch(`${AUTH_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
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
