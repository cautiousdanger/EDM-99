// Centralized API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:5000/api`;

export const API_URL = API_BASE_URL;

// API endpoints
export const API_ENDPOINTS = {
  // Auth endpoints
  LOGIN: `${API_BASE_URL}/auth/login`,
  LOGOUT: `${API_BASE_URL}/auth/logout`,
  VERIFY: `${API_BASE_URL}/auth/verify`,

  // File endpoints
  UPLOAD: `${API_BASE_URL}/upload`,
  DOWNLOAD: (fileId) => `${API_BASE_URL}/download/${fileId}`,
  FILES: `${API_BASE_URL}/files`,
  FILE_INFO: (fileId) => `${API_BASE_URL}/download/info/${fileId}`,

  // Lead endpoints
  LEADS: `${API_BASE_URL}/leads`,
  LEADS_EXPORT: `${API_BASE_URL}/leads/export`,

  // Link generator
  GENERATE_LINK: `${API_BASE_URL}/generate-link`,

  // Health check
  HEALTH: `${API_BASE_URL}/health`
};

// Helper function to get full API URL
export const getApiUrl = (endpoint) => {
  return endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
};

export default API_URL;
