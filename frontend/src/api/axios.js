import axios from "axios";

import {
  getAccessToken,
  getRefreshToken,
  updateAccessToken,
  removeTokens,
} from "../utils/tokens";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 15000,
});

// Public authentication endpoints
const publicEndpoints = [
  "accounts/login/",
  "accounts/register/",
  "accounts/token/refresh/",
];

// Shared refresh request
let refreshPromise = null;

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (!publicEndpoints.includes(config.url)) {
      config._session = getRefreshToken();

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },

  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      !originalRequest ||
      error.response?.status !== 401 ||
      originalRequest._retry ||
      publicEndpoints.includes(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const refreshToken = getRefreshToken();

    // Prevent retrying requests from a previous session
    if (originalRequest._session !== refreshToken) {
      return Promise.reject(error);
    }

    if (!refreshToken) {
      removeTokens();

      window.dispatchEvent(new Event("auth:expired"));

      return Promise.reject(error);
    }

    try {
      // Another request may have already refreshed the token
      const currentAccessToken = getAccessToken();

      if (
        currentAccessToken &&
        originalRequest.headers.Authorization !==
        `Bearer ${currentAccessToken}`
      ) {
        return api(originalRequest);
      }

      // Avoid multiple refresh requests
      if (
        !refreshPromise ||
        refreshPromise.session !== refreshToken
      ) {
        const pending = {
          session: refreshToken,
          promise: null,
        };

        pending.promise = api
          .post("accounts/token/refresh/", {
            refresh: refreshToken,
          })
          .then((response) => {
            if (getRefreshToken() !== refreshToken) {
              throw new Error("Authentication session changed.");
            }

            const newAccessToken = response.data.access;

            updateAccessToken(newAccessToken);

            return newAccessToken;
          })
          .finally(() => {
            if (refreshPromise === pending) {
              refreshPromise = null;
            }
          });

        refreshPromise = pending;
      }

      const newAccessToken = await refreshPromise.promise;

      if (getRefreshToken() !== refreshToken) {
        return Promise.reject(error);
      }

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      // Retry the original API request
      return api(originalRequest);

    } catch (refreshError) {

      // Only clear tokens if Django rejects the refresh token
      if (
        getRefreshToken() === refreshToken &&
        [400, 401].includes(refreshError.response?.status)
      ) {
        removeTokens();

        window.dispatchEvent(new Event("auth:expired"));
      }

      return Promise.reject(refreshError);
    }
  }
);

export default api;