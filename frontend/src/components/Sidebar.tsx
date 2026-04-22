import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1>FigureShop</h1>
        <p>Admin Dashboard</p>
      </div>

      <nav>
        <ul className="nav-menu">
          <li>
            <NavLink to="/" end>
              <span className="nav-icon">📊</span>
              Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/stocks">
              <span className="nav-icon">📦</span>
              Stock Management
            </NavLink>
          </li>
          <li>
            <NavLink to="/orders">
              <span className="nav-icon">🛒</span>
              Orders
            </NavLink>
          </li>
        </ul>
      </nav>

      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: '20px',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <div style={{ marginBottom: '12px', fontSize: '0.85rem', color: '#8892b0' }}>
          Logged in as: <strong style={{ color: '#fff' }}>{user?.username}</strong>
        </div>
        <button
          onClick={logout}
          style={{
            width: '100%',
            padding: '10px',
            background: 'rgba(255, 255, 255, 0.1)',
            border: 'none',
            borderRadius: '8px',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '0.9rem'
          }}
        >
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
