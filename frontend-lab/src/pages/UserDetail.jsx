import { Link, useLoaderData, useParams } from 'react-router-dom';
import { formatJoinDate, getInitials } from '../utils/format.js';

export default function UserDetail() {
  const user = useLoaderData();
  const { id } = useParams();

  return (
    <div className="page">
      <Link className="back-link" to="/users">
        <span aria-hidden="true">←</span> Back to users
      </Link>

      <article className="profile-hero">
        <div className="profile-hero__identity">
          <span
            className="avatar avatar--large"
            style={{ '--avatar-hue': user.hue }}
            aria-hidden="true"
          >
            {getInitials(user.name)}
          </span>

          <div>
            <span className="eyebrow">User detail</span>
            <h1>{user.name}</h1>
            <p className="profile-hero__role">
              {user.role} at {user.company}
            </p>
            <div className="chip-row">
              <span className="badge">{user.city}</span>
              <span className="badge">Joined {formatJoinDate(user.joined)}</span>
            </div>
          </div>
        </div>

        <div className="profile-hero__contact">
          <a className="button button--primary" href={`mailto:${user.email}`}>
            Email {user.name.split(' ')[0]}
          </a>
          <span className="route-param">
            Route param: <code>{id}</code>
          </span>
        </div>
      </article>

      <div className="detail-grid">
        <section className="panel">
          <h2>About</h2>
          <p>{user.bio}</p>

          <h3>Skills</h3>
          <div className="chip-row">
            {user.skills.map((skill) => (
              <span className="badge badge--accent" key={skill}>
                {skill}
              </span>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Details</h2>
          <dl className="detail-list">
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${user.email}`}>{user.email}</a>
              </dd>
            </div>
            <div>
              <dt>Company</dt>
              <dd>{user.company}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{user.city}</dd>
            </div>
            <div>
              <dt>Joined</dt>
              <dd>{formatJoinDate(user.joined)}</dd>
            </div>
            <div>
              <dt>Loaded by</dt>
              <dd>React Router loader (bonus)</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
