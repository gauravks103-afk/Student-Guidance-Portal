// Frontend Service connecting React to Java Spring Boot REST API
// Backend API Base URL: http://localhost:8080/api/students

import { getAuthHeaders, handleUnauthorizedSession } from './authService';

const API_BASE_URL =
  typeof window !== 'undefined' && window.location.hostname !== 'localhost'
    ? `http://${window.location.hostname}:8080/api/students`
    : 'http://localhost:8080/api/students';

function createHeaders(extra = {}) {
  return {
    ...getAuthHeaders(),
    ...extra,
  };
}

/**
 * Helper to handle HTTP errors and format user-friendly error messages
 */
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

  // Handle specific HTTP error status codes with friendly messages
  let errorMessage = 'An unexpected error occurred while communicating with the server.';
  try {
    const errorData = await response.json();
    if (errorData && errorData.message) {
      errorMessage = errorData.message;
    }
  } catch {
    // Response body wasn't JSON
  }

  if (response.status === 401) {
    handleUnauthorizedSession();
    throw new Error('Your session has expired or authentication is required. Please log in again.');
  } else if (response.status === 403) {
    throw new Error(errorMessage || 'Access denied: You do not have permission to access or modify this student record.');
  } else if (response.status === 409) {
    throw new Error(errorMessage || 'A student with this email address already exists in MySQL.');
  } else if (response.status === 404) {
    throw new Error(errorMessage || 'Student record was not found in MySQL.');
  } else if (response.status === 400) {
    throw new Error(errorMessage || 'Invalid student data submitted. Please check all fields.');
  } else {
    throw new Error(errorMessage || `Request failed with status code ${response.status}`);
  }
}

/**
 * Handle network or server connection failures
 */
function handleNetworkError(err) {
  if (err.name === 'TypeError' && err.message.toLowerCase().includes('fetch')) {
    throw new Error(
      'Unable to connect to the Java Spring Boot backend at http://localhost:8080. Please ensure MySQL and Spring Boot are running.'
    );
  }
  throw err;
}

/**
 * GET /api/students/me - Retrieve current authenticated student's own profile
 */
export async function getMyProfile() {
  try {
    const response = await fetch(`${API_BASE_URL}/me`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return await handleResponse(response);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * PUT /api/students/me - Update current authenticated student's own permitted fields
 */
export async function updateMyProfile(studentData) {
  try {
    const response = await fetch(`${API_BASE_URL}/me`, {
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
 * GET /api/students - Retrieve all students from MySQL (ADMIN role only)
 */
export async function getStudents() {
  try {
    const response = await fetch(API_BASE_URL, {
      method: 'GET',
      headers: createHeaders(),
    });
    return await handleResponse(response);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * GET /api/students/{id} - Retrieve student by ID (Self or ADMIN)
 */
export async function getStudentById(id) {
  try {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return await handleResponse(response);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * POST /api/students - Create a new student (ADMIN role only)
 */
export async function createStudent(student) {
  try {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: createHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(student),
    });
    return await handleResponse(response);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * PUT /api/students/{id} - Update an existing student in MySQL (Self or ADMIN)
 */
export async function updateStudent(id, student) {
  try {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: createHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(student),
    });
    return await handleResponse(response);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * DELETE /api/students/{id} - Delete a student from MySQL (ADMIN role only)
 */
export async function deleteStudent(id) {
  try {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return await handleResponse(response);
  } catch (err) {
    handleNetworkError(err);
  }
}

export default {
  getMyProfile,
  updateMyProfile,
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
