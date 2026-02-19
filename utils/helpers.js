/**
 * Helper utilities - debounce, error handling, DOM helpers
 */

/**
 * Debounce function - delays execution until after wait ms of inactivity
 * @param {Function} fn - Function to debounce
 * @param {number} wait - Milliseconds to wait
 * @returns {Function} Debounced function
 */
export function debounce(fn, wait = 300) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), wait);
  };
}

/**
 * Centralized error handler - displays user-friendly error messages
 * @param {string} message - Error message to display
 * @param {HTMLElement} container - Optional container to show error in
 */
export function handleError(message, container = null) {
  console.error('[Netflix Clone Error]', message);

  if (container) {
    container.innerHTML = `
      <div class="error-message">
        <p>${escapeHtml(message)}</p>
      </div>
    `;
    container.classList.add('has-error');
  }
}

/**
 * Escape HTML to prevent XSS
 * @param {string} str - String to escape
 * @returns {string}
 */
export function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Create loading spinner element
 * @returns {HTMLElement}
 */
export function createSpinner() {
  const spinner = document.createElement('div');
  spinner.className = 'spinner';
  spinner.setAttribute('aria-label', 'Loading');
  spinner.innerHTML = '<div class="spinner-inner"></div>';
  return spinner;
}

/**
 * Create element with optional classes and children
 * @param {string} tag - HTML tag name
 * @param {Object} options - { className, attributes, children, textContent }
 * @returns {HTMLElement}
 */
export function createElement(tag, options = {}) {
  const el = document.createElement(tag);
  if (options.className) el.className = options.className;
  if (options.textContent) el.textContent = options.textContent;
  if (options.attributes) {
    Object.entries(options.attributes).forEach(([key, value]) => {
      el.setAttribute(key, value);
    });
  }
  if (options.children) {
    options.children.forEach((child) => {
      el.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
  }
  return el;
}
