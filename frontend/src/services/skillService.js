// Frontend API Service for Skills (Java Spring Boot + MySQL)
// Base URL: http://localhost:8080/api/students/{studentId}/skills

import { getAuthHeaders, handleUnauthorizedSession } from './authService';

const BASE_URL =
  typeof window !== 'undefined' && window.location.hostname !== 'localhost'
    ? `http://${window.location.hostname}:8080/api`
    : 'http://localhost:8080/api';

function createHeaders(extra = {}) {
  return {
    ...getAuthHeaders(),
    ...extra,
  };
}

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
    // response was not JSON
  }

  if (response.status === 409) {
    throw new Error(errorMessage || 'This skill is already added for the student.');
  } else if (response.status === 403) {
    throw new Error(errorMessage || 'Access denied: You cannot modify skills for this student.');
  } else if (response.status === 401) {
    handleUnauthorizedSession();
    throw new Error('Authentication required. Please log in.');
  } else if (response.status === 404) {
    throw new Error(errorMessage || 'Skill or student not found.');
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
 * GET /api/students/{studentId}/skills
 */
export async function getStudentSkills(studentId) {
  try {
    const res = await fetch(`${BASE_URL}/students/${studentId}/skills`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return await handleResponse(res);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * POST /api/students/{studentId}/skills
 */
export async function addStudentSkill(studentId, skillData) {
  try {
    const res = await fetch(`${BASE_URL}/students/${studentId}/skills`, {
      method: 'POST',
      headers: createHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(skillData),
    });
    return await handleResponse(res);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * PUT /api/students/{studentId}/skills/{skillId}
 */
export async function updateStudentSkill(studentId, skillId, skillData) {
  try {
    const res = await fetch(`${BASE_URL}/students/${studentId}/skills/${skillId}`, {
      method: 'PUT',
      headers: createHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(skillData),
    });
    return await handleResponse(res);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * DELETE /api/students/{studentId}/skills/{skillId}
 */
export async function removeStudentSkill(studentId, skillId) {
  try {
    const res = await fetch(`${BASE_URL}/students/${studentId}/skills/${skillId}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return await handleResponse(res);
  } catch (err) {
    handleNetworkError(err);
  }
}

export default {
  getStudentSkills,
  addStudentSkill,
  updateStudentSkill,
  removeStudentSkill,
};
