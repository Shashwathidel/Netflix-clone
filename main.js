/**
 * Main application - Home page with Netflix-style movie browser
 * Protected route - redirects to login if not authenticated
 */
import { isAuthenticated, logout } from './auth/auth.js';
import { searchMovies } from './services/omdbService.js';
import { debounce } from './utils/helpers.js';
import {
  createMovieCard,
  createMovieRow,
  openMovieModal,
  showLoading,
  showError,
} from './utils/ui.js';
import { escapeHtml } from './utils/helpers.js';

// --- Auth guard ---
if (!isAuthenticated()) {
  window.location.href = 'login.html';
}

// --- DOM elements ---
const movieRowsContainer = document.getElementById('movie-rows');
const heroSection = document.getElementById('hero-section');
const searchInput = document.getElementById('search-input');
const searchResultsSection = document.getElementById('search-results');
const searchResultsContainer = document.getElementById('search-results');
const logoutBtn = document.getElementById('logout-btn');

// Default categories for movie rows
const CATEGORIES = ['batman', 'avengers', 'superman', 'marvel', 'action'];

/**
 * Load and display hero (featured movie)
 */
async function loadHero() {
  const result = await searchMovies('batman');
  if (!result.success || !result.data?.length) {
    heroSection.innerHTML = `
      <div class="hero__fallback">
        <h1>Welcome to Netflix Clone</h1>
        <p>Discover movies and shows</p>
      </div>
    `;
    return;
  }

  const featured = result.data[0];
  const poster =
    featured.Poster && featured.Poster !== 'N/A'
      ? featured.Poster
      : 'https://via.placeholder.com/1920x1080/1a1a1a/666?text=No+Poster';

  heroSection.innerHTML = `
    <div class="hero__bg" style="background-image: url('${escapeHtml(poster)}')"></div>
    <div class="hero__overlay"></div>
    <div class="hero__content">
      <h1 class="hero__title">${escapeHtml(featured.Title || '')}</h1>
      <p class="hero__meta">${escapeHtml(featured.Year || '')} · ${escapeHtml(featured.Type || '')}</p>
      <button type="button" class="btn btn--primary hero__btn" data-imdb-id="${escapeHtml(featured.imdbID || '')}">
        More Info
      </button>
    </div>
  `;

  const btn = heroSection.querySelector('.hero__btn');
  if (btn?.dataset.imdbId) {
    btn.addEventListener('click', () => openMovieModal(btn.dataset.imdbId));
  }
}

/**
 * Load movie rows for each category
 */
async function loadMovieRows() {
  showLoading(movieRowsContainer);

  const rows = [];
  for (const category of CATEGORIES) {
    const result = await searchMovies(category);
    if (result.success && result.data?.length) {
      const title = category.charAt(0).toUpperCase() + category.slice(1);
      rows.push(createMovieRow(title, result.data.slice(0, 6)));
    }
  }

  movieRowsContainer.innerHTML = '';
  if (rows.length === 0) {
    showError(
      movieRowsContainer,
      'Unable to load movies. Check your API key in .env (VITE_OMDB_API_KEY).'
    );
    return;
  }

  rows.forEach((row) => movieRowsContainer.appendChild(row));
}

/**
 * Handle debounced search
 */
async function handleSearch(term) {
  if (!term.trim()) {
    searchResultsSection.hidden = true;
    movieRowsContainer.hidden = false;
    return;
  }

  searchResultsSection.hidden = false;
  movieRowsContainer.hidden = true;

  const container = searchResultsSection;
  container.innerHTML = '';
  const wrapper = document.createElement('div');
  wrapper.className = 'search-results__inner';
  container.appendChild(wrapper);

  const result = await searchMovies(term);

  if (!result.success) {
    showError(wrapper, result.error || 'Search failed');
    return;
  }

  if (!result.data?.length) {
    wrapper.innerHTML = '<p class="no-results">No movies found</p>';
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'movie-grid';
  result.data.forEach((movie) => {
    grid.appendChild(createMovieCard(movie));
  });
  wrapper.innerHTML = '';
  wrapper.appendChild(grid);
}

const debouncedSearch = debounce(handleSearch, 400);

// --- Event listeners ---
logoutBtn?.addEventListener('click', () => {
  logout();
  window.location.href = 'login.html';
});

searchInput?.addEventListener('input', (e) => {
  debouncedSearch(e.target.value);
});

searchInput?.addEventListener('search', (e) => {
  if (!e.target.value.trim()) {
    searchResultsSection.hidden = true;
    movieRowsContainer.hidden = false;
  }
});

// Navbar scroll effect
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar?.classList.toggle('scrolled', window.scrollY > 50);
});

// --- Init ---
loadHero();
loadMovieRows();
