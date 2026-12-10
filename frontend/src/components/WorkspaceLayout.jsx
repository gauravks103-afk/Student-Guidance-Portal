import { useState } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  Layers,
  User,
  Compass,
  BookOpen,
  Code2,
  ShieldCheck,
  Users,
  LogOut,
  Menu,
  X,
  Home,
  Sparkles,
  LifeBuoy,
} from 'lucide-react';
import { ROUTES } from '../routes/routeConfig';
import { AlertBanner } from './ui/PortalUI';

function getInitials(name) {
  const parts = (name || 'Student').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return (parts[0] || 'ST').slice(0, 2).toUpperCase();
}

const STUDENT_NAV_ITEMS = [
  { to: ROUTES.DASHBOARD, label: 'Student Dashboard', shortLabel: 'Dash', icon: Layers, end: true, mobilePrimary: true },
  { to: ROUTES.PROFILE, label: 'My Profile', shortLabel: 'Profile', icon: User, mobilePrimary: false },
  { to: ROUTES.SKILLS, label: 'My Skills', shortLabel: 'Skills', icon: Code2, mobilePrimary: true },
  { to: ROUTES.CAREER, label: 'Career Guidance', shortLabel: 'Career', icon: Compass, end: true, mobilePrimary: true },
  { to: ROUTES.CAREER_QUIZ, label: 'Career Quiz', shortLabel: 'Quiz', icon: Sparkles, mobilePrimary: false },
  { to: ROUTES.RESOURCES, label: 'Learning Resources', shortLabel: 'Library', icon: BookOpen, mobilePrimary: true },
  { to: ROUTES.ACADEMIC, label: 'Academic Support', shortLabel: 'Support', icon: LifeBuoy, mobilePrimary: false },
];

const ADMIN_NAV_ITEMS = [
  { to: ROUTES.ADMIN_DASHBOARD, label: 'Admin Dashboard', shortLabel: 'Dash', icon: ShieldCheck, end: true, mobilePrimary: true },
  { to: ROUTES.ADMIN_STUDENTS, label: 'Manage Students', shortLabel: 'Students', icon: Users, mobilePrimary: true },
  { to: ROUTES.RESOURCES, label: 'Learning Resources', shortLabel: 'Library', icon: BookOpen, mobilePrimary: true },
];

function WorkspaceLayout({ isAdmin, userName, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navItems = isAdmin ? ADMIN_NAV_ITEMS : STUDENT_NAV_ITEMS;
  const routeNotice = location.state?.notice || '';

  const activeItem = navItems.find(item =>
    item.end
      ? location.pathname === item.to
      : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
  );

  const pageTitle = activeItem
    ? activeItem.label
    : location.pathname === ROUTES.ACADEMIC
      ? 'Academic Support'
      : 'Student Guidance';

  function closeSidebar() {
    setSidebarOpen(false);
  }

  function handleLogout() {
    closeSidebar();
    if (onLogout) onLogout();
  }

  return (
    <div className="workspace-shell">
      {/* Backdrop overlay for mobile drawer */}
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
        aria-hidden={!sidebarOpen}
      />

      {/* Role-based Sidebar Navigation */}
      <aside className={`workspace-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Portal Navigation">
        <div>
          <div className="sidebar-header">
            <NavLink
              to={ROUTES.HOME}
              onClick={closeSidebar}
              className="nav-brand"
              style={{ textDecoration: 'none' }}
            >
              <div className="brand-icon">
                <GraduationCap size={20} />
              </div>
              <div className="brand-text-group">
                <span className="brand-title">Student Guidance</span>
                <span className="brand-subtitle">{isAdmin ? 'Admin Console' : 'Student Portal'}</span>
              </div>
            </NavLink>

            <button
              type="button"
              className="sidebar-close-btn"
              onClick={closeSidebar}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          </div>

          <div className="sidebar-section-label">
            {isAdmin ? 'Administration' : 'Student Menu'}
          </div>

          <nav className="sidebar-nav">
            {navItems.map(item => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={Boolean(item.end)}
                  onClick={closeSidebar}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Account Summary & Logout */}
        <div className="sidebar-footer">
          <div className="sidebar-user-card">
            <div className="nav-user-avatar" style={{ width: '34px', height: '34px', fontSize: '12.5px' }}>
              {getInitials(userName)}
            </div>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name" title={userName}>{userName}</div>
              <div className="sidebar-user-role">
                {isAdmin ? 'Administrator' : 'Student Account'}
              </div>
            </div>
          </div>

          <button type="button" className="btn-danger btn-sm" style={{ width: '100%' }} onClick={handleLogout}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="workspace-main">
        {/* Desktop Workspace Top Bar */}
        <header className="workspace-topbar">
          <div className="workspace-breadcrumb">
            <span>{isAdmin ? 'Administration' : 'Student Portal'}</span>
            <span>/</span>
            <strong>{pageTitle}</strong>
          </div>

          <div className="workspace-topbar-right">
            <span className={`pill-badge ${isAdmin ? 'yellow' : 'sage'}`}>
              {isAdmin ? 'ROLE_ADMIN' : 'Active Student'}
            </span>
            <Link to={ROUTES.HOME} className="btn btn-secondary btn-sm">
              <Home size={14} /> Public Home
            </Link>
          </div>
        </header>

        {/* Mobile / Tablet Compact Header Bar */}
        <header className="workspace-mobile-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div className="brand-icon" style={{ width: '32px', height: '32px' }}>
              <GraduationCap size={17} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '15px', lineHeight: 1.15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {pageTitle}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                {isAdmin ? 'Admin Portal' : 'Student Portal'}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="nav-toggle-btn"
            aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(prev => !prev)}
          >
            {sidebarOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </header>

        <main style={{ flex: 1 }}>
          {routeNotice && (
            <div style={{ maxWidth: '1220px', margin: '18px auto 0', padding: '0 24px' }}>
              <AlertBanner variant="error" message={routeNotice} />
            </div>
          )}
          <Outlet />
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav className="mobile-bottom-nav" aria-label="Mobile Quick Navigation">
          {navItems
            .filter(item => item.mobilePrimary)
            .map(item => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={Boolean(item.end)}
                  onClick={closeSidebar}
                  className={({ isActive }) => `mobile-bottom-item ${isActive ? 'active' : ''}`}
                >
                  <Icon size={18} />
                  <span>{item.shortLabel}</span>
                </NavLink>
              );
            })}
          <button
            type="button"
            className="mobile-bottom-item"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open full portal menu"
          >
            <Menu size={18} />
            <span>Menu</span>
          </button>
        </nav>
      </div>
    </div>
  );
}

export default WorkspaceLayout;
