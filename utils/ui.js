/**
 * Reusable UI functions - modal, cards, movie rows
 */
import { escapeHtml, createSpinner, handleError } from './helpers.js';
import { getMovieDetails } from '../services/omdbService.js';

/**
 * Create movie card element
 * @param {Object} movie - Movie object from API
 * @returns {HTMLElement}
 */
export function createMovieCard(movie) {
  const card = document.createElement('article');
  card.className = 'movie-card';
  card.dataset.imdbId = movie.imdbID || '';

  const poster = movie.Poster && movie.Poster !== 'N/A'
    ? movie.Poster
    : 'https://via.placeholder.com/300x450/1a1a1a/666?text=No+Poster';

  card.innerHTML = `
    <img src="${escapeHtml(poster)}" alt="${escapeHtml(movie.Title || '')}" class="movie-card__poster" loading="lazy" />
    <div class="movie-card__info">
      <h3 class="movie-card__title">${escapeHtml(movie.Title || 'Unknown')}</h3>
      <p class="movie-card__meta">${escapeHtml(movie.Year || '')} · ${escapeHtml(movie.Type || '')}</p>
    </div>
  `;

  card.addEventListener('click', () => openMovieModal(movie.imdbID));
  return card;
}

/**
 * Create movie row section
 * @param {string} title - Row title (category name)
 * @param {Array} movies - Array of movie objects
 * @returns {HTMLElement}
 */
export function createMovieRow(title, movies) {
  const section = document.createElement('section');
  section.className = 'movie-row';

  const heading = document.createElement('h2');
  heading.className = 'movie-row__title';
  heading.textContent = title;

  const slider = document.createElement('div');
  slider.className = 'movie-row__slider';

  movies.forEach((movie) => {
    slider.appendChild(createMovieCard(movie));
  });

  section.appendChild(heading);
  section.appendChild(slider);
  return section;
}

/**
 * Open modal with movie details
 * @param {string} imdbId - IMDB movie ID
 */
export async function openMovieModal(imdbId) {
  const existingModal = document.querySelector('.modal');
  if (existingModal) existingModal.remove();

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'modal-title');

  const modal = document.createElement('div');
  modal.className = 'modal';

  modal.innerHTML = `
    <div class="modal__content">
      <button class="modal__close" aria-label="Close modal">&times;</button>
      <div class="modal__body">
        <div class="modal__loading">
          ${createSpinner().outerHTML}
          <p>Loading...</p>
        </div>
      </div>
    </div>
  `;

  overlay.appendChild(modal);
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  const closeModal = () => {
    overlay.remove();
    document.body.style.overflow = '';
  };

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.closest('.modal__close')) {
      closeModal();
    }
  });

  document.addEventListener('keydown', function escHandler(e) {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', escHandler);
    }
  });

  const result = await getMovieDetails(imdbId);
  const bodyEl = modal.querySelector('.modal__body');

  if (!result.success) {
    bodyEl.innerHTML = `
      <div class="error-message">
        <p>${escapeHtml(result.error || 'Failed to load movie details')}</p>
      </div>
    `;
    return;
  }

  const m = result.data;
  const poster = m.Poster && m.Poster !== 'N/A' ? m.Poster : 'https://via.placeholder.com/300x450/1a1a1a/666?text=No+Poster';

  bodyEl.innerHTML = `
    <div class="modal__movie">
      <img src="${escapeHtml(poster)}" alt="${escapeHtml(m.Title || '')}" class="modal__poster" />
      <div class="modal__details">
        <h2 id="modal-title" class="modal__title">${escapeHtml(m.Title || 'Unknown')}</h2>
        <p class="modal__year">${escapeHtml(m.Year || '')} · ${escapeHtml(m.Type || '')}</p>
        ${m.imdbRating && m.imdbRating !== 'N/A' ? `<p class="modal__rating">⭐ ${escapeHtml(m.imdbRating)} / 10</p>` : ''}
        ${m.Plot && m.Plot !== 'N/A' ? `<p class="modal__plot">${escapeHtml(m.Plot)}</p>` : ''}
        ${m.Director && m.Director !== 'N/A' ? `<p class="modal__detail"><strong>Director:</strong> ${escapeHtml(m.Director)}</p>` : ''}
        ${m.Actors && m.Actors !== 'N/A' ? `<p class="modal__detail"><strong>Actors:</strong> ${escapeHtml(m.Actors)}</p>` : ''}
      </div>
    </div>
  `;
}

/**
 * Create loading state container
 * @param {HTMLElement} container - Container to show spinner in
 */
export function showLoading(container) {
  container.innerHTML = '';
  const wrapper = document.createElement('div');
  wrapper.className = 'loading-container';
  wrapper.appendChild(createSpinner());
  const p = document.createElement('p');
  p.textContent = 'Loading movies...';
  wrapper.appendChild(p);
  container.appendChild(wrapper);
}

/**
 * Show error in container
 * @param {HTMLElement} container - Container element
 * @param {string} message - Error message
 */
export function showError(container, message) {
  handleError(message, container);
}
