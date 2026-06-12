// src/api/api.js
// Axios instance yang otomatis menambahkan Cognito JWT token ke setiap request

import axios from "axios";
import { CognitoUserPool } from "amazon-cognito-identity-js";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Konfigurasi Cognito User Pool
export const cognitoUserPool = new CognitoUserPool({
  UserPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID,
  ClientId:   import.meta.env.VITE_COGNITO_CLIENT_ID,
});

/**
 * Ambil token JWT dari Cognito session yang aktif
 * @returns {Promise<string>} ID Token
 */
export const getAuthToken = () =>
  new Promise((resolve, reject) => {
    const user = cognitoUserPool.getCurrentUser();
    if (!user) return reject(new Error("No user session"));

    user.getSession((err, session) => {
      if (err || !session.isValid()) {
        return reject(err || new Error("Session tidak valid"));
      }
      resolve(session.getIdToken().getJwtToken());
    });
  });

// Axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await getAuthToken();
      config.headers.Authorization = `Bearer ${token}`;
    } catch {
      // Tidak ada session aktif, biarkan request berjalan tanpa token
      // (akan ditolak oleh API Gateway dengan 401)
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 (session expired)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Session expired → redirect ke login
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;

// =============================================
// API Methods
// =============================================

// --- Habits ---
export const habitsApi = {
  getAll: () => api.get("/habits"),
  create: (data) => api.post("/habits", data),
  delete: (habitId) => api.delete(`/habits/${habitId}`),
  checkIn: (habitId) => api.post(`/habits/${habitId}/checkin`),
  getHistory: (habitId) => api.get(`/habits/${habitId}/history`),
};

// --- Tasks ---
export const tasksApi = {
  getAll: (status) =>
    api.get("/tasks", status ? { params: { status } } : {}),
  create: (data) => api.post("/tasks", data),
  update: (taskId, data) => api.put(`/tasks/${taskId}`, data),
  delete: (taskId) => api.delete(`/tasks/${taskId}`),
};

// --- Upload ---
export const uploadApi = {
  /**
   * Upload file ke S3 via presigned URL
   * @param {File} file - File object dari input
   * @param {'task'|'habit'|'general'} context
   * @returns {Promise<string>} fileUrl yang disimpan di DynamoDB
   */
  uploadFile: async (file, context = "general") => {
    // Step 1: Minta presigned URL dari Lambda
    const { data } = await api.post("/upload/presigned-url", {
      fileName: file.name,
      fileType: file.type,
      context,
    });

    // Step 2: Upload langsung ke S3 (tidak melalui API Gateway)
    await axios.put(data.uploadUrl, file, {
      headers: { "Content-Type": file.type },
    });

    return data.fileUrl;
  },
};
