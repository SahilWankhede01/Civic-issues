import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem("civictrackUser");
  if (stored) {
    const { token } = JSON.parse(stored);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

export const authApi = {
  register: (payload) => api.post("/auth/register", payload),
  login: (payload) => api.post("/auth/login", payload),
};

export const complaintApi = {
  getAll: () => api.get("/complaints"),
  getById: (id) => api.get(`/complaints/${id}`),
  create: (formData) =>
    api.post("/complaints", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, formData) =>
    api.put(`/complaints/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  remove: (id) => api.delete(`/complaints/${id}`),
  toggleUpvote: (id) => api.put(`/complaints/upvote/${id}`),
};

export const commentApi = {
  getByComplaint: (complaintId) => api.get(`/comments/${complaintId}`),
  create: (payload) => api.post("/comments", payload),
};

export const adminApi = {
  updateStatus: (id, payload) => api.put(`/admin/complaint/${id}/status`, payload),
  resolveComplaint: (id, formData) =>
    api.put(`/admin/complaint/${id}/resolve`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  deleteComplaint: (id) => api.delete(`/admin/complaint/${id}`),
};

export default api;
