const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const API_PREFIX = '/api';

const BUSY_MESSAGE = 'The AI service is busy right now. Please try again in a minute.';
const NETWORK_MESSAGE = "Can't reach the server.";

/**
 * Turn any thrown API/network error into a safe, human-readable message.
 * Never renders raw HTML, status codes or internal error classes.
 */
export function getErrorMessage(err) {
  if (!err) return NETWORK_MESSAGE;

  const status = err.status ?? err.response?.status ?? err.code;

  // our server sends a `code` together with a message that is already written for users
  if (typeof err.data?.code === 'string' && typeof err.data?.message === 'string' && status !== 500) {
    return err.data.message;
  }

  if (err.name === 'TypeError' || err.name === 'NetworkError' || err instanceof TypeError) {
    return NETWORK_MESSAGE;
  }

  if (typeof status === 'number') {
    if (status === 429 || status === 502 || status === 503 || status === 504) return BUSY_MESSAGE;
    if (status === 500) return 'Something went wrong on our side. Please try again.';
    if (status === 401) return 'Your session has expired. Please log in again.';
    if (status === 403) return "You don't have permission to do that.";
    if (status === 404) return "We couldn't find what you were looking for.";
  }

  const raw = typeof err === 'string' ? err : err.data?.message ?? err.message ?? err.detail;

  if (typeof raw !== 'string' || raw.length === 0) return NETWORK_MESSAGE;

  let message = raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/<\/?([a-zA-Z][^>]*)>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

  if (/<[^>]+>/i.test(message) || /\bApiError\b/i.test(message)) {
    return NETWORK_MESSAGE;
  }
  if (message.startsWith('at ') || message.includes('at Object')) {
    return NETWORK_MESSAGE;
  }

  return message;
}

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

  async postBlob(endpoint, options = {}) {
    return this._fetchBlob(endpoint, { ...options, method: 'POST' });
  },

  async getBlob(endpoint, options = {}) {
    return this._fetchBlob(endpoint, { ...options, method: 'GET' });
  },

  async _fetchBlob(endpoint, options = {}) {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}${endpoint}`, {
      method: options.method || 'GET',
      credentials: 'include',
      headers: options.headers,
      body: options.body,
    });
    if (!response.ok) {
      let msg = `HTTP error! status: ${response.status}`;
      try {
        const text = await response.text();
        if (text) msg = text;
      } catch {}
      const error = new Error(msg);
      error.status = response.status;
      throw error;
    }
    return response;
  },

  async delete(endpoint) {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}${endpoint}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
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