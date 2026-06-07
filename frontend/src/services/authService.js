import api from "../api/client";

export const authService = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (payload) => api.post("/auth/register", payload),
  me: () => api.get("/auth/me")
};
