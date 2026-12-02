# Frontend Lab

Assignment 1.2 — a Vite + React 19 single-page application with React Router, theme and auth context, a protected route, and a custom persistence hook.

This is a **CSR-only** lab. It is the frontend foundation for the Unit 2 `users-api`.

## Quick start

```bash
cd frontend-lab
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # preview the production build
```

Requires Node.js 20+ (developed on Node 22) and npm. No backend is needed.

## Stack

| Tool | Version |
| --- | --- |
| React / React DOM | 19 |
| React Router DOM | 7 |
| Vite | 7 |
| ESLint | 9 |

## Structure

```text
frontend-lab/
├── index.html                  # app shell + no-flash theme script
├── public/favicon.svg
├── src/
│   ├── main.jsx                # StrictMode + ThemeProvider + AuthProvider
│   ├── App.jsx                 # RouterProvider
│   ├── router.jsx              # createBrowserRouter route table (bonus loader)
│   ├── styles.css              # design tokens, light/dark themes, layout
│   ├── context/
│   │   ├── ThemeContext.jsx    # React 19 context-as-provider, localStorage
│   │   └── AuthContext.jsx     # login/logout stub, ready for POST /auth/login
│   ├── components/
│   │   ├── Layout.jsx          # header, nav, <Outlet />, footer
│   │   ├── ProtectedRoute.jsx  # <Navigate to="/login" replace />
│   │   ├── ThemeToggle.jsx
│   │   └── UserCard.jsx
│   ├── hooks/
│   │   ├── useLocalStorage.js  # persisted state used by the Users search
│   │   └── useViewportWidth.js # resize listener with cleanup
│   ├── data/users.js           # hard-coded users + userDetailLoader
│   ├── utils/format.js
│   └── pages/
│       ├── Home.jsx
│       ├── Users.jsx
│       ├── UserDetail.jsx      # useLoaderData + useParams
│       ├── Login.jsx
│       ├── Profile.jsx         # protected
│       ├── NotFound.jsx        # 404
│       └── RouteError.jsx      # loader/errorElement boundary
└── docs/                       # screenshots for submission
```

## Routes

| Path | Page | Notes |
| --- | --- | --- |
| `/` | Home | Overview of the lab |
| `/users` | Users | Search persisted with `useLocalStorage` |
| `/users/:id` | User detail | Loader-based, shows route param |
| `/login` | Login | Auth stub, redirects back after sign-in |
| `/profile` | Profile | Protected; signed-out visitors are redirected |
| `*` | NotFound | 404 page |
| `/users/:id` when id is unknown | RouteError | Loader throws a `Response` with status 404 |

## Assignment coverage

- **Part A — scaffold:** Vite + React 19, `react-router-dom`, default demo content and logos removed.
- **Part B — routing and layout:** `Layout` with nav and `<Outlet />`, nested routes, route params, 404 route.
- **Part C — context:** `ThemeContext` (light/dark, persisted, applied to `document.documentElement`) and `AuthContext` (in-memory stub) with guarded `useTheme`/`useAuth` hooks. `ProtectedRoute` guards `/profile`.
- **Part D — hooks:** `useLocalStorage` powers the persisted Users search; `useViewportWidth` registers a resize listener and removes it on cleanup.
- **Bonus (+2):** React Router **data router** (`createBrowserRouter`) with a `loader` for `/users/:id`, a pending state in the header, and an `errorElement` for unknown users.

## Screenshots

Screenshots live in [`docs/`](./docs/):

| File | Shows |
| --- | --- |
| `01-home-light.png` | Home route in light theme |
| `02-users-dark.png` | Users route in dark theme, with persisted search |
| `03-user-detail-dark.png` | `/users/:id` loaded through the data-router loader |
| `04-protected-redirect.png` | Signed-out `/profile` redirect to `/login` |
| `05-profile-signed-in.png` | Protected profile page after signing in |

Additional captures from the automated run: `home.png`, `users.png`, `user-detail.png`, `theme-light.png`, `theme-dark.png`, `protected-redirect.png`, `not-found.png`, and `user-not-found.png` (loader 404).

## Notes and short answers

See [`NOTES.md`](./NOTES.md) for:

- CSR vs SSR vs SSG, with one use case each
- what hydration is
- when Context is the wrong tool
- what StrictMode's double-invoked effects demonstrated

## Verification

```bash
npm run build
# ✓ built in ~1.4s
```
