import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const features = [
  {
    icon: '🧭',
    title: 'Nested routing',
    text: 'A shared Layout renders the header, footer and <Outlet /> while each page owns its content.',
  },
  {
    icon: '🎨',
    title: 'Theme context',
    text: 'A React 19 context provider persists light/dark mode in localStorage and updates the document root.',
  },
  {
    icon: '🔐',
    title: 'Guarded auth stub',
    text: 'ProtectedRoute redirects signed-out visitors to /login, then returns them to /profile after sign-in.',
  },
  {
    icon: '⚡',
    title: 'Data router loader',
    text: 'The bonus loader resolves a user before /users/:id renders and turns a missing user into a 404 error boundary.',
  },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero__copy">
          <span className="eyebrow">ITEX 320 · Assignment 1.2</span>
          <h1>
            Build a <span className="gradient-text">solid frontend foundation.</span>
          </h1>
          <p className="lead">
            A small but complete React 19 SPA with Vite, nested routes, context,
            a protected profile page, and a data-router loader.
          </p>

          <div className="hero__actions">
            <Link className="button button--primary" to="/users">
              Browse users
            </Link>
            <Link
              className="button button--ghost"
              to={user ? '/profile' : '/login'}
            >
              {user ? 'Open profile' : 'Try the auth stub'}
            </Link>
          </div>

          <ul className="hero__checks">
            <li>React Router data router</li>
            <li>Theme + auth context</li>
            <li>Cleanup-safe effects</li>
          </ul>
        </div>

        <div className="hero__panel" aria-label="Frontend Lab preview">
          <div className="preview-window">
            <div className="preview-window__bar">
              <span />
              <span />
              <span />
              <em>frontend-lab</em>
            </div>
            <div className="preview-window__body">
              <div className="preview-row">
                <span className="preview-dot" />
                <span>Layout</span>
                <span className="preview-pill">always on</span>
              </div>
              <div className="preview-row">
                <span className="preview-dot preview-dot--accent" />
                <span>Home / Users / Profile</span>
              </div>
              <div className="preview-row">
                <span className="preview-dot preview-dot--accent" />
                <span>ThemeContext</span>
                <span className="preview-pill">light / dark</span>
              </div>
              <div className="preview-row">
                <span className="preview-dot preview-dot--accent" />
                <span>AuthContext</span>
                <span className="preview-pill">stub</span>
              </div>
              <div className="preview-row">
                <span className="preview-dot preview-dot--warm" />
                <span>User detail loader</span>
                <span className="preview-pill">bonus</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <span className="eyebrow">What is inside</span>
          <h2>Built for the next assignment.</h2>
        </div>

        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <span className="feature-icon" aria-hidden="true">
                {feature.icon}
              </span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="callout">
        <div>
          <span className="eyebrow">Try it</span>
          <h2>Search persists. Theme persists. Auth resets on refresh.</h2>
        </div>
        <p>
          The users search uses a custom useLocalStorage hook. The auth context
          is intentionally a stub until the Unit 2 users-api is connected.
        </p>
        <Link className="button button--primary" to="/users">
          Open the users directory
        </Link>
      </section>
    </div>
  );
}
