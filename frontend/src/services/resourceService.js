// Frontend API Service for Learning Resources (Java Spring Boot + MySQL)
// Base URL: http://localhost:8080/api/resources

import { getAuthHeaders } from './authService';

const BASE_URL =
  typeof window !== 'undefined' && window.location.hostname !== 'localhost'
    ? `http://${window.location.hostname}:8080/api/resources`
    : 'http://localhost:8080/api/resources';

async function handleResponse(response) {
  if (response.ok) {
    if (response.status === 204) return { success: true };
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    return await response.text();
  }

  let errorMessage = 'Request failed with status code ' + response.status;
  try {
    const errorData = await response.json();
    if (errorData && errorData.message) {
      errorMessage = errorData.message;
    }
  } catch {
    // response not JSON
  }

  if (response.status === 401) {
    throw new Error('Please sign in to create, edit, or delete learning resources.');
  } else if (response.status === 403) {
    throw new Error(errorMessage || 'Access denied: You do not have permission to modify this resource.');
  } else if (response.status === 400) {
    throw new Error(errorMessage || 'Please provide valid resource title, category, URL, and description.');
  } else if (response.status === 404) {
    throw new Error(errorMessage || 'Resource not found.');
  }
  throw new Error(errorMessage);
}

function handleNetworkError(err) {
  if (err.name === 'TypeError' && err.message.toLowerCase().includes('fetch')) {
    throw new Error('Unable to connect to Java backend at port 8080. Please ensure Spring Boot is running.');
  }
  throw err;
}

/**
 * GET /api/resources (optional category query)
 */
export async function getResources(category = null) {
  try {
    const url = category && category !== 'All'
      ? `${BASE_URL}?category=${encodeURIComponent(category)}`
      : BASE_URL;

    const res = await fetch(url, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });
    return await handleResponse(res);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * GET /api/resources/{id}
 */
export async function getResourceById(id) {
  try {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });
    return await handleResponse(res);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * POST /api/resources
 */
export async function createResource(resourceData) {
  try {
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(resourceData),
    });
    return await handleResponse(res);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * PUT /api/resources/{id}
 */
export async function updateResource(id, resourceData) {
  try {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(resourceData),
    });
    return await handleResponse(res);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * DELETE /api/resources/{id}
 */
export async function deleteResource(id) {
  try {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return await handleResponse(res);
  } catch (err) {
    handleNetworkError(err);
  }
}
