import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { GraduationCap, Home, LogIn, UserPlus, Layers, LogOut, Menu, X, CheckCircle2 } from 'lucide-react';
import { ROUTES } from '../routes/routeConfig';

function PublicLayout({ isAuthenticated, isAdmin, onLogout }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  function closeMenu() {
    setMobileMenuOpen(false);
  }

  function handleDashboardClick() {
    closeMenu();
    navigate(isAdmin ? ROUTES.ADMIN_DASHBOARD : ROUTES.DASHBOARD);
  }

  function handleLogoutClick() {
    closeMenu();
    if (onLogout) onLogout();
  }

  return (
    <div className="container">
      <header className="portal-navbar">
        <div className="portal-navbar-inner">
          <NavLink
            to={ROUTES.HOME}
            onClick={closeMenu}
            className="nav-brand"
            style={{ textDecoration: 'none' }}
          >
            <div className="brand-icon">
              <GraduationCap size={20} />
            </div>
            <div className="brand-text-group">
              <span className="brand-title">Student Guidance</span>
              <span className="brand-subtitle">Academic &amp; Career Portal</span>
            </div>
          </NavLink>

          <div className="nav-desktop-menu">
            <nav className="nav-links-group" aria-label="Public Navigation">
              <NavLink
                to={ROUTES.HOME}
                end
                className={({ isActive }) => `nav-link-btn ${isActive ? 'active' : ''}`}
                style={{ textDecoration: 'none' }}
              >
                <Home size={15} />
                <span>Home</span>
              </NavLink>

              {!isAuthenticated && (
                <>
                  <NavLink
                    to={ROUTES.LOGIN}
                    className={({ isActive }) => `nav-link-btn ${isActive ? 'active' : ''}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <LogIn size={15} />
                    <span>Login</span>
                  </NavLink>
                  <NavLink
                    to={ROUTES.REGISTER}
                    className={({ isActive }) => `nav-link-btn ${isActive ? 'active' : ''}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <UserPlus size={15} />
                    <span>Register</span>
                  </NavLink>
                </>
              )}
            </nav>

            <div className="nav-auth-group">
              {!isAuthenticated ? (
                <>
                  <button type="button" className="btn-secondary btn-sm" onClick={() => navigate(ROUTES.LOGIN)}>
                    Sign In
                  </button>
                  <button type="button" className="btn-primary btn-sm" onClick={() => navigate(ROUTES.REGISTER)}>
                    Register
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="btn-primary btn-sm" onClick={handleDashboardClick}>
                    <Layers size={14} /> Open Dashboard
                  </button>
                  <button type="button" className="btn-danger btn-sm" onClick={handleLogoutClick}>
                    <LogOut size={14} /> Logout
                  </button>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            className="nav-toggle-btn"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(prev => !prev)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <div className={`nav-mobile-drawer ${mobileMenuOpen ? 'open' : ''}`}>
          <NavLink
            to={ROUTES.HOME}
            end
            onClick={closeMenu}
            className={({ isActive }) => `nav-link-btn ${isActive ? 'active' : ''}`}
            style={{ textDecoration: 'none' }}
          >
            <Home size={16} />
            <span>Home</span>
          </NavLink>

          {!isAuthenticated ? (
            <>
              <NavLink
                to={ROUTES.LOGIN}
                onClick={closeMenu}
                className={({ isActive }) => `nav-link-btn ${isActive ? 'active' : ''}`}
                style={{ textDecoration: 'none' }}
              >
                <LogIn size={16} />
                <span>Login</span>
              </NavLink>
              <NavLink
                to={ROUTES.REGISTER}
                onClick={closeMenu}
                className={({ isActive }) => `nav-link-btn ${isActive ? 'active' : ''}`}
                style={{ textDecoration: 'none' }}
              >
                <UserPlus size={16} />
                <span>Register</span>
              </NavLink>
            </>
          ) : (
            <div className="nav-mobile-auth">
              <button type="button" className="btn-primary" onClick={handleDashboardClick}>
                <Layers size={15} /> Open Dashboard
              </button>
              <button type="button" className="btn-danger" onClick={handleLogoutClick}>
                <LogOut size={15} /> Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </main>

      <footer className="portal-footer">
        <div className="portal-footer-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="brand-icon" style={{ width: '32px', height: '32px' }}>
              <GraduationCap size={17} />
            </div>
            <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '15px', color: 'var(--text-main)' }}>
              Student Guidance Portal
            </span>
          </div>

          <div className="footer-links">
            <button type="button" onClick={() => navigate(ROUTES.HOME)}>Home</button>
            <button type="button" onClick={() => navigate(ROUTES.LOGIN)}>Login</button>
            <button type="button" onClick={() => navigate(ROUTES.REGISTER)}>Register</button>
          </div>

          <span className="pill-badge sage">
            <CheckCircle2 size={13} /> Academic Portal Active
          </span>
        </div>
        <div className="footer-bottom-note">
          © 2026 Student Guidance &amp; Information Portal. Built with React, Spring Boot &amp; MySQL.
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
