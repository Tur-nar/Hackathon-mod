import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for better-auth to send cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

// Optionally, you can add response interceptors here to handle global errors (like 401s)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle global errors if needed
    return Promise.reject(error);
  }
);
