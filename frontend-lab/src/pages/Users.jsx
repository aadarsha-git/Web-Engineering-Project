import { useMemo } from 'react';
import UserCard from '../components/UserCard.jsx';
import { users } from '../data/users.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

export default function Users() {
  const [query, setQuery] = useLocalStorage('frontend-lab.users-search', '');
  const normalizedQuery = query.trim().toLowerCase();

  const filteredUsers = useMemo(() => {
    if (!normalizedQuery) return users;

    return users.filter((user) =>
      [user.name, user.email, user.role, user.company, user.city]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <span className="eyebrow">People</span>
          <h1>Users directory</h1>
          <p>
            Search by name, role, company or city. The query is persisted with
            the custom useLocalStorage hook.
          </p>
        </div>
        <span className="count-pill">
          {filteredUsers.length} of {users.length}
        </span>
      </header>

      <div className="toolbar">
        <label className="search-field">
          <span className="search-field__icon" aria-hidden="true">
            ⌕
          </span>
          <span className="sr-only">Search users</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, role, company or city…"
          />
        </label>

        {query && (
          <button
            type="button"
            className="button button--ghost button--small"
            onClick={() => setQuery('')}
          >
            Clear search
          </button>
        )}

        <span className="persist-note">Saved in localStorage</span>
      </div>

      {filteredUsers.length > 0 ? (
        <div className="user-grid">
          {filteredUsers.map((user) => (
            <UserCard key={user.id} user={user} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">
            ⌕
          </span>
          <h2>No users match “{query.trim()}”</h2>
          <p>Try a different name, role, company or city.</p>
          <button
            type="button"
            className="button button--primary"
            onClick={() => setQuery('')}
          >
            Reset search
          </button>
        </div>
      )}
    </div>
  );
}
