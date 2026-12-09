// Frontend Admin Service connecting React to Java Spring Boot Admin REST API
// Backend Base URL: http://localhost:8080/api/admin

import { getAuthHeaders, handleUnauthorizedSession } from './authService';

const ADMIN_BASE_URL =
  typeof window !== 'undefined' && window.location.hostname !== 'localhost'
    ? `http://${window.location.hostname}:8080/api/admin`
    : 'http://localhost:8080/api/admin';

function createHeaders(extra = {}) {
  return {
    ...getAuthHeaders(),
    ...extra,
  };
}

async function handleResponse(response) {
  if (response.ok) {
    if (response.status === 204) {
      return { success: true };
    }
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    return await response.text();
  }

  let errorMessage = 'An unexpected error occurred while communicating with the server.';
  try {
    const errorData = await response.json();
    if (errorData && errorData.message) {
      errorMessage = errorData.message;
    }
  } catch {
    // response not JSON
  }

  if (response.status === 401) {
    handleUnauthorizedSession();
    throw new Error('Your session has expired. Please log in again.');
  } else if (response.status === 403) {
    throw new Error(errorMessage || 'Access denied: Administrator privileges required.');
  } else if (response.status === 404) {
    throw new Error(errorMessage || 'Student record was not found.');
  } else if (response.status === 409) {
    throw new Error(errorMessage || 'A record with these details already exists.');
  }

  throw new Error(errorMessage || `Request failed with status code ${response.status}`);
}

function handleNetworkError(err) {
  if (err.name === 'TypeError' && err.message.toLowerCase().includes('fetch')) {
    throw new Error('Unable to connect to Java backend at port 8080. Please ensure Spring Boot is running.');
  }
  throw err;
}

/**
 * GET /api/admin/dashboard/stats - Fetch aggregated admin statistics
 */
export async function getAdminStats() {
  try {
    const response = await fetch(`${ADMIN_BASE_URL}/dashboard/stats`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return await handleResponse(response);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * GET /api/admin/students - Fetch regular students with search and filter
 */
export async function getAdminStudents(filters = {}) {
  try {
    const params = new URLSearchParams();
    if (filters.search && filters.search.trim()) {
      params.append('search', filters.search.trim());
    }
    if (filters.course && filters.course !== 'All') {
      params.append('course', filters.course.trim());
    }
    if (filters.branch && filters.branch !== 'All') {
      params.append('branch', filters.branch.trim());
    }

    const queryString = params.toString();
    const url = queryString ? `${ADMIN_BASE_URL}/students?${queryString}` : `${ADMIN_BASE_URL}/students`;

    const response = await fetch(url, {
      method: 'GET',
      headers: createHeaders(),
    });
    return await handleResponse(response);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * GET /api/admin/students/{id} - Fetch single student detail
 */
export async function getAdminStudentById(id) {
  try {
    const response = await fetch(`${ADMIN_BASE_URL}/students/${id}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return await handleResponse(response);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * PUT /api/admin/students/{id} - Update student as administrator
 */
export async function updateAdminStudent(id, studentData) {
  try {
    const response = await fetch(`${ADMIN_BASE_URL}/students/${id}`, {
      method: 'PUT',
      headers: createHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(studentData),
    });
    return await handleResponse(response);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * DELETE /api/admin/students/{id} - Delete student as administrator
 */
export async function deleteAdminStudent(id) {
  try {
    const response = await fetch(`${ADMIN_BASE_URL}/students/${id}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return await handleResponse(response);
  } catch (err) {
    handleNetworkError(err);
  }
}

export default {
  getAdminStats,
  getAdminStudents,
  getAdminStudentById,
  updateAdminStudent,
  deleteAdminStudent,
};
