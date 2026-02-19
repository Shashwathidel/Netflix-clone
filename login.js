/**
 * Login page - handles user authentication
 */
import { isAuthenticated, login } from './auth/auth.js';

// Redirect if already logged in
if (isAuthenticated()) {
  window.location.href = 'index.html';
}

const form = document.getElementById('login-form');
const emailInput = document.getElementById('login-email');
const passwordInput = document.getElementById('login-password');
const errorEl = document.getElementById('login-error');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  errorEl.hidden = true;
  errorEl.textContent = '';

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showError('Please fill in all fields');
    return;
  }

  if (password.length < 6) {
    showError('Password must be at least 6 characters');
    return;
  }

  const result = login(email, password);

  if (result.success) {
    window.location.href = 'index.html';
  } else {
    showError(result.message || 'Login failed');
  }
});

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.hidden = false;
}
