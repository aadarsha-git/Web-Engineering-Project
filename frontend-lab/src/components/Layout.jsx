import { NavLink, Outlet, useNavigation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useViewportWidth } from '../hooks/useViewportWidth.js';
import ThemeToggle from './ThemeToggle.jsx';

const navClassName = ({ isActive }) =>
  isActive ? 'nav-link is-active' : 'nav-link';

export default function Layout() {
  const { user, logout } = useAuth();
  const viewportWidth = useViewportWidth();
  const navigation = useNavigation();
  const isNavigating = navigation.state !== 'idle';

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <NavLink to="/" className="brand" end>
            <span className="brand-mark" aria-hidden="true">
              ✦
            </span>
            <span>Frontend Lab</span>
          </NavLink>

          <nav className="nav-links" aria-label="Primary">
            <NavLink to="/" end className={navClassName}>
              Home
            </NavLink>
            <NavLink to="/users" className={navClassName}>
              Users
            </NavLink>

            {user ? (
              <>
                <NavLink to="/profile" className={navClassName}>
                  Profile
                </NavLink>
                <button
                  type="button"
                  className="nav-action"
                  onClick={logout}
                  title={`Logout ${user.name}`}
                >
                  Logout ({user.name})
                </button>
              </>
            ) : (
              <NavLink to="/login" className={navClassName}>
                Login
              </NavLink>
            )}

            <ThemeToggle />
          </nav>
        </div>

        {isNavigating && (
          <div className="route-progress" role="status" aria-live="polite">
            <span className="sr-only">Loading page</span>
          </div>
        )}
      </header>

      <main id="main-content" className="container main-content">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>Frontend Lab · ITEX 320 Assignment 1.2</span>
          <span>CSR-only Vite + React 19 SPA</span>
          <span>Viewport: {viewportWidth}px</span>
        </div>
      </footer>
    </div>
  );
}
