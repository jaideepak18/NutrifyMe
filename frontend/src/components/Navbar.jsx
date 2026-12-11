import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

function getInitials(name) {
  if (!name) return 'N';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/');
  };

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <header className="nav-shell">
      <div className="container nav-inner">
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="nav-wordmark">
          <span className="wordmark-dot" aria-hidden="true" />
          <span>Nutrify</span>
        </Link>

        {isAuthenticated ? (
          <nav className="nav-pill" aria-label="Primary navigation">
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `nav-pill-link ${isActive ? 'is-active' : ''}`}
            >
              Journal
            </NavLink>
            <NavLink
              to="/foods"
              className={({ isActive }) => `nav-pill-link ${isActive ? 'is-active' : ''}`}
            >
              Explore Foods
            </NavLink>
          </nav>
        ) : (
          !isAuthPage && (
            <nav className="nav-pill nav-pill-public" aria-label="Landing navigation">
              <a href="#benefits" className="nav-pill-link">
                Approach
              </a>
              <a href="#preview" className="nav-pill-link">
                Journal Preview
              </a>
              <Link to="/register" className="nav-pill-link">
                Start Free
              </Link>
            </nav>
          )
        )}

        <div className="nav-actions">
          {isAuthenticated ? (
            <div className="account-menu-wrap">
              <button
                type="button"
                className="account-chip"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="account-avatar" aria-hidden="true">
                  {getInitials(user?.name)}
                </span>
                <span className="account-name">{user?.name?.split(' ')[0] || 'Account'}</span>
              </button>

              {menuOpen && (
                <div className="account-dropdown" role="menu">
                  <div className="account-dropdown-meta">
                    <span className="account-dropdown-fullname">{user?.name}</span>
                    <span className="account-dropdown-email">{user?.email}</span>
                  </div>
                  <div className="account-dropdown-divider" />
                  <Link
                    to="/dashboard"
                    className="account-dropdown-item"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                  >
                    Daily Journal
                  </Link>
                  <Link
                    to="/foods"
                    className="account-dropdown-item"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                  >
                    Explore Foods
                  </Link>
                  <button
                    type="button"
                    className="account-dropdown-item account-dropdown-logout"
                    role="menuitem"
                    onClick={handleLogout}
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="public-auth-actions">
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Create account
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile compact pill bar */}
      {isAuthenticated && (
        <nav className="nav-mobile-pill" aria-label="Mobile navigation">
          <NavLink
            to="/dashboard"
            className={({ isActive }) => `nav-pill-link ${isActive ? 'is-active' : ''}`}
          >
            Journal
          </NavLink>
          <NavLink
            to="/foods"
            className={({ isActive }) => `nav-pill-link ${isActive ? 'is-active' : ''}`}
          >
            Explore Foods
          </NavLink>
        </nav>
      )}
    </header>
  );
}
