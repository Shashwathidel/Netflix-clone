/**
 * Authentication module - handles user signup, login, and session management
 * All auth logic is stored in localStorage (frontend-only auth)
 */

const USERS_KEY = 'netflix_clone_users';
const AUTH_TOKEN_KEY = 'netflix_clone_auth_token';
const AUTH_USER_KEY = 'netflix_clone_auth_user';
const MIN_PASSWORD_LENGTH = 6;

/**
 * Get all registered users from localStorage
 * @returns {Array} Array of user objects
 */
export function getUsers() {
  try {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
  } catch (error) {
    console.error('Error reading users:', error);
    return [];
  }
}

/**
 * Save users to localStorage
 * @param {Array} users - Array of user objects
 */
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/**
 * Generate a simple auth token for session
 * @returns {string} Auth token
 */
function generateToken() {
  return `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Sign up a new user
 * @param {string} email - User email
 * @param {string} password - User password (min 6 chars)
 * @returns {{ success: boolean, message?: string, token?: string }}
 */
export function signup(email, password) {
  if (!email || !password) {
    return { success: false, message: 'Email and password are required' };
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      success: false,
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
    };
  }

  const users = getUsers();
  const emailLower = email.toLowerCase().trim();

  const exists = users.some((u) => u.email.toLowerCase() === emailLower);
  if (exists) {
    return { success: false, message: 'Email already registered' };
  }

  const newUser = {
    id: Date.now().toString(),
    email: emailLower,
    password: password,
  };

  users.push(newUser);
  saveUsers(users);

  const token = generateToken();
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify({ email: emailLower }));

  return { success: true, token };
}

/**
 * Log in existing user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {{ success: boolean, message?: string, token?: string }}
 */
export function login(email, password) {
  if (!email || !password) {
    return { success: false, message: 'Email and password are required' };
  }

  const users = getUsers();
  const emailLower = email.toLowerCase().trim();

  const user = users.find(
    (u) => u.email === emailLower && u.password === password
  );

  if (!user) {
    return { success: false, message: 'Invalid email or password' };
  }

  const token = generateToken();
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify({ email: user.email }));

  return { success: true, token };
}

/**
 * Log out current user
 */
export function logout() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export function isAuthenticated() {
  return !!localStorage.getItem(AUTH_TOKEN_KEY);
}

/**
 * Get current auth token
 * @returns {string|null}
 */
export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}
