import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("quoran_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

export function setSession(token, user) {
  if (token) {
    localStorage.setItem("quoran_token", token);
  }

  if (user) {
    localStorage.setItem("quoran_user", JSON.stringify(user));
  }
}

export function setStoredUser(user) {
  if (!user) {
    localStorage.removeItem("quoran_user");
    return;
  }

  localStorage.setItem("quoran_user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("quoran_token");
  localStorage.removeItem("quoran_user");
}

export function getStoredUser() {
  if (typeof window === "undefined") {
    return null;
  }

  const user = localStorage.getItem("quoran_user");
  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user);
  } catch (_error) {
    clearSession();
    return null;
  }
}

export default api;
