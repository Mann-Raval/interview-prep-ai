const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const API_PREFIX = '/api';

async function handleResponse(response) {
  const contentType = response.headers.get("content-type");
  let data = null;
  let text = await response.text();

  // If response is HTML (e.g. Express error page / 429 / 500 HTML), extract clean message or title
  if (text && text.trim().startsWith("<!DOCTYPE") || text.includes("<pre>")) {
    const match = text.match(/<pre>([\s\S]*?)<\/pre>/i);
    if (match && match[1]) {
      // Clean HTML tags inside pre
      let clean = match[1].replace(/<[^>]*>/g, '').trim();
      // Remove stack trace if present
      if (clean.includes("at ")) {
        clean = clean.split("at ")[0].trim();
      }
      data = { message: clean || `Server Error (${response.status})` };
    } else {
      data = { message: `Server Error (${response.status}): Too many requests or backend error. Please try again later.` };
    }
  } else if (contentType && contentType.includes("application/json")) {
    try {
      data = JSON.parse(text);
    } catch (e) {
      data = { message: text };
    }
  } else {
    data = { message: text };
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