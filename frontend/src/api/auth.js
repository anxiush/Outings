import api from "./axios";

// Register a new user
export async function registerUser(userData) {
  const response = await api.post(
    "accounts/register/",
    userData
  );

  return response.data;
}

// Login an existing user
export async function loginUser(credentials) {
  const response = await api.post(
    "accounts/login/",
    credentials
  );

  return response.data;
}

// Fetch authenticated user profile
export async function getUserProfile() {
  const response = await api.get(
    "accounts/profile/"
  );

  return response.data;
}