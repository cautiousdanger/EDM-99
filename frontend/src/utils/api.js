// Utility to get the API URL based on current host
// This ensures API calls work from both localhost and network IP
const getApiUrl = () => {
  // Check if we have an environment variable set
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }

  // Get current hostname and port
  const hostname = window.location.hostname;
  const port = '5000'; // Backend port

  // If accessing via network IP, use network IP for API
  if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
    return `http://${hostname}:${port}/api`;
  }

  // Default to localhost for local development
  return `http://localhost:${port}/api`;
};

export const API_URL = getApiUrl();


