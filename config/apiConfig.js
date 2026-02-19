/**
 * API configuration - centralized config for OMDB API
 * Uses environment variables - never hardcode API keys
 */
export const apiConfig = {
  baseUrl: import.meta.env.VITE_OMDB_BASE_URL || 'https://www.omdbapi.com/',
  apiKey: import.meta.env.VITE_OMDB_API_KEY || '',
};
