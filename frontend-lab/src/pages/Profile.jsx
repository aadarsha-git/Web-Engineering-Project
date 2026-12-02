import { Link } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getInitials } from '../utils/format.js';

export default function Profile() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <span className="eyebrow">Protected route</span>
          <h1>Your profile</h1>
          <p>
            This page is wrapped in ProtectedRoute. Signing out redirects back
            to /login because the user becomes null.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <div className="profile-layout">
        <section className="profile-card">
          <span
            className="avatar avatar--large"
            style={{ '--avatar-hue': 238 }}
            aria-hidden="true"
          >
            {getInitials(user.name)}
          </span>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <span className="badge badge--accent">Auth stub user</span>

          <div className="form-actions">
            <Link className="button button--ghost" to="/users">
              Browse users
            </Link>
            <button
              type="button"
              className="button button--danger"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        </section>

        <section className="panel">
          <h2>Account snapshot</h2>
          <dl className="detail-list">
            <div>
              <dt>User ID</dt>
              <dd>{user.id}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>AuthContext (local stub)</dd>
            </div>
            <div>
              <dt>Next step</dt>
              <dd>Unit 2 users-api integration</dd>
            </div>
          </dl>

          <p className="fine-print">
            Theme and the users search persist across reloads. Auth is
            intentionally not persisted yet, so refreshing signs you out.
          </p>
        </section>
      </div>
    </div>
  );
}
