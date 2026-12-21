// Authentication Service connecting React to Java Spring Boot Auth REST API
import { buildApiUrl, getBackendConnectionErrorMessage } from './apiConfig';

const AUTH_BASE_URL = buildApiUrl('/auth');

const AUTH_STORAGE_KEY = 'student_portal_auth_user';
const AUTH_TOKEN_KEY = 'student_portal_auth_token';
const HEALTH_CHECK_URL = buildApiUrl('/courses');

export const REQUEST_TIMEOUT_MS = 60000;
export const WAKE_UP_TIMEOUT_MS = 210000;
export const WAKE_UP_POLL_TIMEOUT_MS = 20000;
export const WAKE_UP_POLL_INTERVAL_MS = 3000;
export const WARM_CACHE_TTL_MS = 60000;
export const COLD_START_HINT_DELAY_MS = 3000;

const TRANSIENT_GATEWAY_STATUSES = new Set([502, 503, 504, 520, 522, 524]);

let lastBackendConfirmedAt = 0;
let activeWarmUpPromise = null;

function isNetworkFailureError(err) {
  return Boolean(
    err &&
    err.name === 'TypeError' &&
    typeof err.message === 'string' &&
    /fetch|load failed|networkerror|network request failed/i.test(err.message)
  );
}

function isTransientWakeError(err) {
  return Boolean(err && (err.name === 'AbortError' || isNetworkFailureError(err) || err.isTransientGateway));
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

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
    lastBackendConfirmedAt = Date.now();
    return includeStatus ? { ...data, httpStatus: response.status } : data;
  }

  if (TRANSIENT_GATEWAY_STATUSES.has(response.status)) {
    const gatewayErr = new Error('The backend server is currently waking up or restarting. Please wait a moment and try again.');
    gatewayErr.isTransientGateway = true;
    throw gatewayErr;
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
  if (err && err.isTransientGateway) {
    throw err;
  }
  if (isNetworkFailureError(err)) {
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
  const startedAt = Date.now();
  const slowTimer =
    typeof onSlowRequest === 'function'
      ? setTimeout(() => {
          onSlowRequest(Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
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

/**
 * Wake up Render Free backend safely using an idempotent GET request with short
 * per-attempt timeouts so proxy drops during 2–3 minute cold starts never abort auth.
 */
export async function ensureBackendAwake(options = {}) {
  const maxWaitMs =
    typeof options.maxWaitMs === 'number' && options.maxWaitMs > 0
      ? options.maxWaitMs
      : WAKE_UP_TIMEOUT_MS;
  const pollTimeoutMs =
    typeof options.pollTimeoutMs === 'number' && options.pollTimeoutMs > 0
      ? options.pollTimeoutMs
      : WAKE_UP_POLL_TIMEOUT_MS;
  const pollIntervalMs =
    typeof options.pollIntervalMs === 'number' && options.pollIntervalMs >= 0
      ? options.pollIntervalMs
      : WAKE_UP_POLL_INTERVAL_MS;
  const onSlowRequest = options.onSlowRequest;
  const forceCheck = Boolean(options.forceCheck);

  if (!forceCheck && lastBackendConfirmedAt > 0 && Date.now() - lastBackendConfirmedAt < WARM_CACHE_TTL_MS) {
    return true;
  }

  const startTime = Date.now();
  const deadline = startTime + maxWaitMs;
  const slowHintTimer =
    typeof onSlowRequest === 'function'
      ? setTimeout(() => {
          onSlowRequest(Math.max(1, Math.round((Date.now() - startTime) / 1000)));
        }, COLD_START_HINT_DELAY_MS)
      : null;

  const progressInterval =
    typeof onSlowRequest === 'function'
      ? setInterval(() => {
          const elapsed = Math.round((Date.now() - startTime) / 1000);
          if (elapsed * 1000 >= COLD_START_HINT_DELAY_MS) {
            onSlowRequest(elapsed);
          }
        }, 1000)
      : null;

  try {
    while (Date.now() < deadline) {
      const remainingMs = deadline - Date.now();
      const attemptTimeoutMs = Math.max(1, Math.min(pollTimeoutMs, remainingMs));
      try {
        const response = await fetchWithTimeout(
          HEALTH_CHECK_URL,
          {
            method: 'GET',
            headers: { 'Accept': 'application/json' },
            cache: 'no-store',
          },
          { timeoutMs: attemptTimeoutMs }
        );
        if (response.ok) {
          lastBackendConfirmedAt = Date.now();
          return true;
        }
        if (!TRANSIENT_GATEWAY_STATUSES.has(response.status)) {
          lastBackendConfirmedAt = Date.now();
          return true;
        }
      } catch (err) {
        if (!isTransientWakeError(err)) {
          throw err;
        }
      }

      const waitLeft = deadline - Date.now();
      if (waitLeft <= 0) {
        break;
      }
      await sleep(Math.min(pollIntervalMs, waitLeft));
    }

    throw new Error('The server is still waking up after waiting over 3 minutes. Please wait a few seconds and try again.');
  } finally {
    if (slowHintTimer !== null) {
      clearTimeout(slowHintTimer);
    }
    if (progressInterval !== null) {
      clearInterval(progressInterval);
    }
  }
}

/**
 * Fire-and-forget pre-warm when a user visits Login or Register so Render starts
 * waking up while they fill out the form. Never throws.
 */
export function warmUpBackend() {
  if (lastBackendConfirmedAt > 0 && Date.now() - lastBackendConfirmedAt < WARM_CACHE_TTL_MS) {
    return Promise.resolve(true);
  }
  if (!activeWarmUpPromise) {
    activeWarmUpPromise = ensureBackendAwake({ maxWaitMs: 180000 })
      .catch(() => false)
      .finally(() => {
        activeWarmUpPromise = null;
      });
  }
  return activeWarmUpPromise;
}

export function resetWarmCacheForTests() {
  lastBackendConfirmedAt = 0;
  activeWarmUpPromise = null;
}

export const AUTH_EXPIRED_EVENT = 'portal:auth-expired';

/**
 * Register a new student via Java Spring Boot (POST /api/auth/register).
 * Ensures the backend is awake first via idempotent GET polling, then sends POST once
 * to prevent duplicate registrations during Render cold starts.
 */
export async function registerStudent(registrationData, options = {}) {
  try {
    if (!options.skipWakeUp) {
      await ensureBackendAwake(options);
    }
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
    if (isTransientWakeError(err)) {
      lastBackendConfirmedAt = 0;
    }
    handleNetworkError(err);
  }
}

/**
 * Login student via Java Spring Boot (POST /api/auth/login).
 * Ensures the backend is awake first and retries once if a transient gateway drop
 * occurs right as the container wakes up.
 */
export async function loginStudent(credentials, options = {}) {
  const maxAttempts = options.skipWakeUp ? 1 : 2;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      if (!options.skipWakeUp) {
        await ensureBackendAwake({
          ...options,
          forceCheck: attempt > 1,
        });
      }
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
      if (isTransientWakeError(err)) {
        lastBackendConfirmedAt = 0;
        if (attempt < maxAttempts) {
          continue;
        }
      }
      handleNetworkError(err);
    }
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
