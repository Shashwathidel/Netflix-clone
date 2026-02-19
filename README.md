# Netflix Clone

A Netflix-style frontend web application built with Vite, Vanilla JavaScript (ES6 modules), HTML, and CSS. Features authentication, movie search, and OMDB API integration.

## How to Run the Project

1. **Install dependencies**
   ```bash
   cd netflix-clone
   npm install
   ```

2. **Set up environment variables**
   - Copy `.env.example` to `.env`
   - Add your OMDB API key (get one free at https://www.omdbapi.com/apikey.aspx)

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   npm run preview
   ```

## Where to Place the .env File

Place the `.env` file in the **root of the project** (same directory as `package.json`):

```
netflix-clone/
├── .env          ← HERE
├── .env.example
├── package.json
├── index.html
├── ...
```

**Important:** The `.env` file is listed in `.gitignore` and should never be committed. Use `.env.example` as a template and share it (without real API keys) with your team.

## How Authentication Works

Authentication is **frontend-only** and uses `localStorage`:

1. **Signup:** Users register with email and password (min 6 chars). Emails are stored in `localStorage` under `netflix_clone_users`. Duplicate emails are rejected.

2. **Login:** Validates credentials against stored users. On success, a session token is stored in `localStorage` under `netflix_clone_auth_token`.

3. **Protected Routes:** The home page (`index.html`) checks `isAuthenticated()` on load. If no valid token exists, the user is redirected to `login.html`.

4. **Logout:** Clears the auth token and user data from `localStorage`, then redirects to the login page.

**Note:** This is not secure for production—passwords are stored in plain text. For a real app, use a backend with proper auth (e.g., JWT, bcrypt).

## How API Calls Work

1. **Configuration:** `config/apiConfig.js` reads `VITE_OMDB_API_KEY` and `VITE_OMDB_BASE_URL` from `import.meta.env`. Vite injects these at build time from `.env`.

2. **Service Layer:** `services/omdbService.js` handles all OMDB API requests:
   - `searchMovies(term)` – search by title
   - `getMovieDetails(imdbId)` – fetch full details for a movie

3. **Usage Example:**
   ```
   GET ${VITE_OMDB_BASE_URL}?apikey=${VITE_OMDB_API_KEY}&s=batman
   ```

4. **Error Handling:** The service returns `{ success, data?, error? }`. UI components handle loading, errors, and empty results.

## Project Structure

```
netflix-clone/
├── index.html
├── signup.html
├── login.html
├── style.css
├── main.js
├── login.js
├── signup.js
├── .env
├── .env.example
├── config/
│   └── apiConfig.js
├── auth/
│   └── auth.js
├── services/
│   └── omdbService.js
└── utils/
    ├── helpers.js
    └── ui.js
```

## Features

- Signup / Login with validation
- Protected home page
- Netflix-style hero and movie rows
- Debounced search
- Movie detail modal (Plot, Actors, Director, IMDB rating)
- Loading spinner and error handling
- Responsive design (mobile + desktop)
- Dark theme with red accents
