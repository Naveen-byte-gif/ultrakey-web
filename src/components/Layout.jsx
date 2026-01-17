import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname.startsWith(path);
  const isAdmin = user?.role === 'super_admin';

  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h2>Invoice System</h2>
          <div className="user-role-badge">
            {isAdmin ? '👑 Admin' : '👤 Client'}
          </div>
        </div>
        <ul className="sidebar-menu">
          <li>
            <Link to="/dashboard" className={isActive('/dashboard') ? 'active' : ''}>
              📊 Dashboard
            </Link>
          </li>
          <li>
            <Link to="/invoices" className={isActive('/invoices') ? 'active' : ''}>
              📄 Invoices
            </Link>
          </li>
          <li>
            <Link to="/quotes" className={isActive('/quotes') ? 'active' : ''}>
              📋 Quotes
            </Link>
          </li>
          {isAdmin ? (
            <>
              <li>
                <Link to="/clients" className={isActive('/clients') ? 'active' : ''}>
                  👥 Clients
                </Link>
              </li>
              <li>
                <Link to="/settings" className={isActive('/settings') ? 'active' : ''}>
                  ⚙️ Settings
                </Link>
              </li>
            </>
          ) : (
            <li>
              <Link to="/client-profile" className={isActive('/client-profile') ? 'active' : ''}>
                👤 My Profile
              </Link>
            </li>
          )}
          <li>
            <Link to="/user-settings" className={isActive('/user-settings') ? 'active' : ''}>
              👤 My Account
            </Link>
          </li>
        </ul>
        <div className="sidebar-footer">
          <div className="user-info">
            <p><strong>{user?.firstName || user?.username || 'User'}</strong></p>
            <p className="user-email">{user?.email}</p>
            <button onClick={handleLogout} className="logout-btn">🚪 Logout</button>
          </div>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

