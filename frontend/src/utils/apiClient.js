import axios from 'axios';

// Relative: the API is on the same host as the frontend (locally, in the
// cluster and on ststas.dev), so one build works everywhere without CORS
export const baseURL = '/mesto/api';

// One configured HTTP client for all API calls (users, cards, auth).
// withCredentials: send the httpOnly `jwt` cookie with every request
export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Turns an axios error into a rejected promise with a readable message
export function processError(error) {
  if (error.response) {
    return Promise.reject(
      new Error(`Status: ${error.response.status}. Data ${error.response.data}`),
    );
  }
  if (error.request) {
    return Promise.reject(new Error(error.request));
  }
  console.log('Error', error.message);
  return Promise.reject(new Error(error.message));
}
