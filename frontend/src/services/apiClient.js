const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const API_PREFIX = '/api';

async function handleResponse(response) {
  const contentType = response.headers.get("content-type");
  let data = null;
  if (contentType && contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = { message: await response.text() };
  }

  if (!response.ok) {
    const error = new Error(data && data.message ? data.message : `HTTP error! status: ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const apiClient = {
  async post(endpoint, body) {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(body),
    });
    return handleResponse(response);
  },

  async get(endpoint) {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}${endpoint}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });
    return handleResponse(response);
  },

  async postWithForm(endpoint, formData) {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}${endpoint}`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });
    return handleResponse(response);
  },
};