import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';

export default function RouteError() {
  const error = useRouteError();
  const isResponse = isRouteErrorResponse(error);
  const status = isResponse ? error.status : 500;
  const title = isResponse
    ? error.statusText || 'Request failed'
    : 'Something went wrong';
  const message = isResponse
    ? typeof error.data === 'string'
      ? error.data
      : 'The requested resource could not be loaded.'
    : error?.message || 'An unexpected error occurred.';

  return (
    <div className="page not-found">
      <span className="not-found__code" aria-hidden="true">
        {status}
      </span>
      <span className="eyebrow">Route error</span>
      <h1>{title}</h1>
      <p>{message}</p>

      <div className="hero__actions">
        <Link className="button button--primary" to="/users">
          Back to users
        </Link>
        <Link className="button button--ghost" to="/">
          Go home
        </Link>
      </div>
    </div>
  );
}
