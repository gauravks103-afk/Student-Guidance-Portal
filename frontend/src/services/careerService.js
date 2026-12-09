// Frontend API Service for Career Guidance & Quiz Persistence (Java Spring Boot + MySQL)
// Base URL: http://localhost:8080/api/careers

import { getAuthHeaders, handleUnauthorizedSession } from './authService';

const BASE_URL =
  typeof window !== 'undefined' && window.location.hostname !== 'localhost'
    ? `http://${window.location.hostname}:8080/api/careers`
    : 'http://localhost:8080/api/careers';

function createHeaders(extra = {}) {
  return {
    ...getAuthHeaders(),
    ...extra,
  };
}

async function handleResponse(response) {
  if (response.ok) {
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

  if (response.status === 401) {
    handleUnauthorizedSession();
    throw new Error('Authentication required. Please sign in to save or view career guidance data.');
  } else if (response.status === 403) {
    throw new Error(errorMessage || 'Access denied.');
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
 * GET /api/careers - Retrieve all normalized career tracks from MySQL
 */
export async function getCareerPaths() {
  try {
    const res = await fetch(BASE_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    return await handleResponse(res);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * GET /api/careers/recommendations - Personalized MySQL career recommendations for logged-in student
 */
export async function getCareerRecommendations() {
  try {
    const res = await fetch(`${BASE_URL}/recommendations`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return await handleResponse(res);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * POST /api/careers/quiz-results - Persist completed AI career quiz match into MySQL quiz_results
 */
export async function saveQuizResult(quizData) {
  try {
    const res = await fetch(`${BASE_URL}/quiz-results`, {
      method: 'POST',
      headers: createHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(quizData),
    });
    return await handleResponse(res);
  } catch (err) {
    handleNetworkError(err);
  }
}

/**
 * GET /api/careers/quiz-results/me - Fetch student's past saved quiz results from MySQL
 */
export async function getMyQuizHistory() {
  try {
    const res = await fetch(`${BASE_URL}/quiz-results/me`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return await handleResponse(res);
  } catch (err) {
    handleNetworkError(err);
  }
}

export default {
  getCareerPaths,
  getCareerRecommendations,
  saveQuizResult,
  getMyQuizHistory,
};
