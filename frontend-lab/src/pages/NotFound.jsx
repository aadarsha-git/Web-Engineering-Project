import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page not-found">
      <span className="not-found__code" aria-hidden="true">
        404
      </span>
      <span className="eyebrow">Route not found</span>
      <h1>That page is not in this lab.</h1>
      <p>
        The URL did not match Home, Users, User detail, Login or Profile. Use
        one of the links below to get back on track.
      </p>

      <div className="hero__actions">
        <Link className="button button--primary" to="/">
          Back to home
        </Link>
        <Link className="button button--ghost" to="/users">
          Browse users
        </Link>
      </div>
    </div>
  );
}
