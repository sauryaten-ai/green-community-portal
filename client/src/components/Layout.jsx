
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Sun, LayoutDashboard, Calculator, BookOpen,
  History, ShieldCheck, LogOut, Menu, Leaf
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to sign out?')) {
      logout();
      setOpen(false);
      navigate('/login');
    }
  };

  const links = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/estimator', label: 'Savings estimator', icon: Calculator },
    { to: '/awareness', label: 'Awareness hub', icon: BookOpen },
    { to: '/history', label: 'My estimates', icon: History }
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Leaf size={21} /></div>
          <div>
            <strong>Renewable</strong>
            <span>COMMUNITY PORTAL</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <NavLink to="/admin" onClick={() => setOpen(false)}>
              <ShieldCheck size={18} />
              Admin panel
            </NavLink>
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-mini">
            <div className="avatar">
              {user?.name?.[0]?.toUpperCase() || 'G'}
            </div>
            <div>
              <b>{user?.name || 'Guest'}</b>
              <small>{user?.role || 'Visitor'}</small>
            </div>
          </div>

          {user && (
            <button className="logout-btn" onClick={handleLogout}>
              <LogOut size={16} /> Sign out
            </button>
          )}
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setOpen(!open)}
          >
            <Menu />
          </button>

          <div>
            <span className="eyebrow">COMMUNITY ENERGY • INDIA</span>
            <b>Clean energy, shared progress.</b>
          </div>

          <div className="topbar-right">
            <span className="status-dot" />
            {user?.community || 'Explore the portal'}

            <div className="avatar small">
              {user?.name?.[0]?.toUpperCase() || 'G'}
            </div>

            {user ? (
              <button
                onClick={handleLogout}
                title="Sign out"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '9px 13px',
                  border: '1px solid #dc6b6b',
                  borderRadius: '8px',
                  background: 'transparent',
                  color: '#dc6b6b',
                  cursor: 'pointer',
                  fontWeight: 600,
                  whiteSpace: 'nowrap'
                }}
              >
                <LogOut size={16} />
                Sign out
              </button>
            ) : (
              <button
                className="logout-btn"
                onClick={() => navigate('/login')}
              >
                Sign in
              </button>
                        )}

            <img
              src="/KSIT.png"
              alt="KSIT Logo"
              style={{
                width: '48px',
                height: '48px',
                objectFit: 'contain',
                marginLeft: '10px'
              }}
            />
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>

        <footer>
          Community Renewable Energy Awareness & Management Portal
          <span>Built for informed, sustainable communities</span>
        </footer>
      </main>
    </div>
  );
}
