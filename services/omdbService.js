/**
 * OMDB API Service - handles all movie API calls
 * API key and base URL from environment variables
 */
import { apiConfig } from '../config/apiConfig.js';

/**
 * Build the full API URL with params
 * @param {Object} params - Query parameters
 * @returns {string} Full API URL
 */
function buildApiUrl(params = {}) {
  const url = new URL(apiConfig.baseUrl);
  url.searchParams.set('apikey', apiConfig.apiKey);

  Object.entries(params).forEach(([key, value]) => {
    if (value) url.searchParams.set(key, value);
  });

  return url.toString();
}

/**
 * Fetch movies by search term
 * @param {string} searchTerm - Movie search query
 * @returns {Promise<{ success: boolean, data?: Array, error?: string }>}
 */
export async function searchMovies(searchTerm) {
  if (!apiConfig.apiKey) {
    return { success: false, error: 'API key not configured. Add VITE_OMDB_API_KEY to .env' };
  }

  if (!searchTerm || !searchTerm.trim()) {
    return { success: false, error: 'Search term is required' };
  }

  try {
    const url = buildApiUrl({ s: searchTerm.trim() });
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.Response === 'False') {
      return {
        success: false,
        error: data.Error || 'No results found',
        data: [],
      };
    }

    return {
      success: true,
      data: data.Search || [],
    };
  } catch (error) {
    console.error('OMDB API Error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch movies',
      data: [],
    };
  }
}

/**
 * Fetch single movie details by IMDB ID
 * @param {string} imdbId - IMDB movie ID
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export async function getMovieDetails(imdbId) {
  if (!apiConfig.apiKey) {
    return { success: false, error: 'API key not configured' };
  }

  if (!imdbId) {
    return { success: false, error: 'Movie ID is required' };
  }

  try {
    const url = buildApiUrl({ i: imdbId, plot: 'full' });
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.Response === 'False') {
      return { success: false, error: data.Error || 'Movie not found' };
    }

    return { success: true, data };
  } catch (error) {
    console.error('OMDB API Error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch movie details',
    };
  }
}
