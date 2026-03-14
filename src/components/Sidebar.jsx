import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navConfig = {
  ADMIN: [
    { to: '/admin', label: 'Overview', icon: '📊' },
    { to: '/admin/students', label: 'Student Records', icon: '🎓' },
    { to: '/admin/faculty', label: 'Faculty Details', icon: '👨‍🏫' },
    { to: '/admin/departments', label: 'Departments & Subjects', icon: '🏢' },
    { to: '/admin/reports', label: 'Analytics & Reports', icon: '📈' },
  ],
  FACULTY: [
    { to: '/faculty', label: 'Dashboard', icon: '🎯' },
    { to: '/faculty/records', label: 'Academic Records', icon: '📝' },
    { to: '/faculty/interventions', label: 'Alerts & Interventions', icon: '🔔' },
  ],
  STUDENT: [
    { to: '/student', label: 'My Overview', icon: '📉' },
    { to: '/student/records', label: 'Academic Records', icon: '📋' },
    { to: '/student/alerts', label: 'Alerts & Interventions', icon: '🤝' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = navConfig[user?.role] || [];
  const initials = user?.username?.slice(0, 2).toUpperCase() || 'U';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">🎓</div>
        <div>
          <div className="logo-text">AcademiQ</div>
          <div className="logo-sub">Risk Intelligence</div>
        </div>
      </div>

      <div className="nav-label">Navigation</div>
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <span className="nav-icon">{link.icon}</span>
          {link.label}
        </NavLink>
      ))}

      <div className="sidebar-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.75rem', marginBottom: '0.5rem' }}>
          <div className="avatar">{initials}</div>
          <div>
            <div style={{ fontSize: '0.825rem', fontWeight: 600 }}>{user?.username}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              <span className="tag purple" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>{user?.role}</span>
            </div>
          </div>
        </div>
        <button className="nav-item" onClick={handleLogout}>
          <span className="nav-icon">🚪</span> Logout
        </button>
      </div>
    </aside>
  );
}
