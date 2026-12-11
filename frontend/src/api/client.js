const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'http://localhost:3000/api';

const TOKEN_STORAGE_KEY = 'nutrify_token';

let onUnauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorizedHandler = handler;
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request(path, options = {}) {
  const { method = 'GET', body, auth = true, signal } = options;
  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const token = getStoredToken();
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  const contentType = response.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    if (response.status === 401 && auth && onUnauthorizedHandler) {
      onUnauthorizedHandler();
    }
    const message =
      (data && typeof data === 'object' && data.message) ||
      `Request failed (${response.status})`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

export const authApi = {
  register(payload) {
    return request('/users/register', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  },

  login(payload) {
    return request('/users/login', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  },

  getProfile() {
    return request('/users/me', {
      method: 'GET',
      auth: true,
    });
  },

  updateCalorieGoal(dailyCalorieGoal) {
    return request('/users/calorie-goal', {
      method: 'PATCH',
      body: { dailyCalorieGoal },
      auth: true,
    });
  },
};

export const foodApi = {
  getAllFoods(signal) {
    return request('/foods/foods', {
      method: 'GET',
      auth: false,
      signal,
    });
  },

  searchFoods(query, signal) {
    const encoded = encodeURIComponent(query.trim());
    return request(`/foods/foods/${encoded}`, {
      method: 'GET',
      auth: false,
      signal,
    });
  },
};

export const trackApi = {
  getTracksByDate(isoDate, userId, signal) {
    return request(`/tracks/myTrack/${encodeURIComponent(isoDate)}/${encodeURIComponent(userId)}`, {
      method: 'GET',
      auth: true,
      signal,
    });
  },

  getAllTracks(userId, signal) {
    return request(`/tracks/myTrack/${encodeURIComponent(userId)}`, {
      method: 'GET',
      auth: true,
      signal,
    });
  },

  addFoodTrack({ foodId, quantity, mealType, date }) {
    return request('/tracks/addfoodtrack', {
      method: 'POST',
      body: { foodId, quantity, mealType, date },
      auth: true,
    });
  },

  deleteFoodTrack(trackId) {
    return request(`/tracks/${encodeURIComponent(trackId)}`, {
      method: 'DELETE',
      auth: true,
    });
  },
};
