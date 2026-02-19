/**
 * Signup page - registers new users
 */
import { isAuthenticated, signup } from './auth/auth.js';

// Redirect if already logged in
if (isAuthenticated()) {
  window.location.href = 'index.html';
}

const form = document.getElementById('signup-form');
const emailInput = document.getElementById('signup-email');
const passwordInput = document.getElementById('signup-password');
const confirmInput = document.getElementById('signup-confirm');
const errorEl = document.getElementById('signup-error');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  errorEl.hidden = true;
  errorEl.textContent = '';

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirm = confirmInput.value;

  if (!email || !password || !confirm) {
    showError('Please fill in all fields');
    return;
  }

  if (password.length < 6) {
    showError('Password must be at least 6 characters');
    return;
  }

  if (password !== confirm) {
    showError('Passwords do not match');
    return;
  }

  const result = signup(email, password);

  if (result.success) {
    window.location.href = 'index.html';
  } else {
    showError(result.message || 'Signup failed');
  }
});

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.hidden = false;
}
