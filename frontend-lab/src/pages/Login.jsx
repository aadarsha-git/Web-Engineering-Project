import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const requestedPath = location.state?.from;
  const redirectTo =
    typeof requestedPath === 'string' &&
    requestedPath.startsWith('/') &&
    !requestedPath.startsWith('//')
      ? requestedPath
      : '/profile';

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedEmail = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await login(trimmedEmail);
      setSubmitting(false);
      navigate(redirectTo, { replace: true });
    } catch {
      setSubmitting(false);
      setError('Could not sign in. Please try again.');
    }
  }

  if (user) {
    return (
      <div className="page narrow-page">
        <div className="auth-card">
          <span className="eyebrow">Auth stub</span>
          <h1>You are signed in.</h1>
          <p>
            Signed in as <strong>{user.name}</strong> ({user.email}).
          </p>

          <div className="form-actions">
            <Link className="button button--primary" to="/profile">
              Open profile
            </Link>
            <button
              type="button"
              className="button button--ghost"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page narrow-page">
      <div className="auth-card">
        <span className="eyebrow">Auth stub</span>
        <h1>Sign in to the lab</h1>
        <p>
          No backend yet. Enter any email to create a temporary local user and
          visit the protected profile page.
        </p>

        {requestedPath && (
          <p className="form-notice" role="status">
            You were redirected here because <code>{redirectTo}</code> is
            protected. Sign in to continue.
          </p>
        )}

        <form className="form" onSubmit={handleSubmit}>
          <label className="field" htmlFor="email">
            <span>Email</span>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="button button--primary"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="fine-print">
          TODO Unit 2: replace this stub with POST /auth/login. Logging out or
          refreshing resets the user because the auth state is in memory only.
        </p>
      </div>
    </div>
  );
}
