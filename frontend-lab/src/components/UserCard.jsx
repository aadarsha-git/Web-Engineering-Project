import { Link } from 'react-router-dom';
import { getInitials } from '../utils/format.js';

export default function UserCard({ user }) {
  return (
    <article className="user-card">
      <div className="user-card__top">
        <span
          className="avatar"
          style={{ '--avatar-hue': user.hue }}
          aria-hidden="true"
        >
          {getInitials(user.name)}
        </span>
        <span className="badge">{user.role}</span>
      </div>

      <h3>
        <Link to={`/users/${user.id}`}>{user.name}</Link>
      </h3>
      <p className="user-card__email">{user.email}</p>
      <p className="user-card__meta">
        {user.company} · {user.city}
      </p>

      <div className="user-card__footer">
        <span>{user.skills.slice(0, 2).join(' · ')}</span>
        <Link className="text-link" to={`/users/${user.id}`}>
          View profile <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
