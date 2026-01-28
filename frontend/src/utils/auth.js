/**
 * Authentication utility functions
 * Handles token storage and API calls with authentication
 */

import { API_ENDPOINTS } from '../config/api.js';

const TOKEN_KEY = 'edm_auth_token';
const USER_KEY = 'edm_user';

/**
 * Get stored auth token
 */
export const getToken = () => {
    return localStorage.getItem(TOKEN_KEY);
};

/**
 * Get stored user info
 */
export const getUser = () => {
    const userStr = localStorage.getItem(USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
    const token = getToken();
    return !!token;
};

/**
 * Store auth token and user info
 */
export const setAuth = (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
};

/**
 * Clear auth token and user info
 */
export const clearAuth = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
};

/**
 * Login user
 */
export const login = async (username, password) => {
    const response = await fetch(API_ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || data.error || 'Login failed');
    }

    setAuth(data.token, data.user);
    return data;
};

/**
 * Logout user
 */
export const logout = async () => {
    try {
        await fetch(API_ENDPOINTS.LOGOUT, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getToken()}`,
            },
        });
    } catch (error) {
        console.error('Logout error:', error);
    }
    clearAuth();
};

/**
 * Verify token validity
 */
export const verifyToken = async () => {
    const token = getToken();
    if (!token) return false;

    try {
        const response = await fetch(API_ENDPOINTS.VERIFY, {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            clearAuth();
            return false;
        }

        return true;
    } catch (error) {
        clearAuth();
        return false;
    }
};

/**
 * Make authenticated API request
 */
export const authFetch = async (url, options = {}) => {
    const token = getToken();

    const headers = {
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    // Add Content-Type for JSON requests
    if (options.body && !(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(url, {
        ...options,
        headers,
    });

    // Handle 401 - redirect to login
    if (response.status === 401) {
        clearAuth();
        window.location.href = '/login';
        throw new Error('Session expired. Please login again.');
    }

    return response;
};

/**
 * Upload file with authentication
 */
export const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await authFetch(API_ENDPOINTS.UPLOAD, {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Upload failed');
    }

    return response.json();
};

/**
 * Generate link with authentication
 */
export const generateLink = async (fileUrl, fileName) => {
    const response = await authFetch(API_ENDPOINTS.GENERATE_LINK, {
        method: 'POST',
        body: JSON.stringify({ fileUrl, fileName }),
    });

    if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Link generation failed');
    }

    return response.json();
};

/**
 * Get leads with authentication
 */
export const getLeads = async () => {
    const response = await authFetch(API_ENDPOINTS.LEADS);

    if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to fetch leads');
    }

    return response.json();
};

/**
 * Get files with authentication
 */
export const getFiles = async () => {
    const response = await authFetch(API_ENDPOINTS.FILES);

    if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to fetch files');
    }

    return response.json();
};

export default {
    getToken,
    getUser,
    isAuthenticated,
    setAuth,
    clearAuth,
    login,
    logout,
    verifyToken,
    authFetch,
    uploadFile,
    generateLink,
    getLeads,
    getFiles,
};
