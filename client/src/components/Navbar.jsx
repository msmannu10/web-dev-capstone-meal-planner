import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChefHat,
  Calendar,
  Bookmark,
  PlusCircle,
  ShieldAlert,
  LogOut,
  User as UserIcon,
  Database,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [dbStatus, setDbStatus] = useState({ connected: false, loading: true });
  const [reportedCount, setReportedCount] = useState(0);

  useEffect(() => {
    // Poll API status & DB info
    const checkStatus = async () => {
      try {
        const res = await apiFetch('/status');
        if (res.success && res.database) {
          setDbStatus({
            connected: res.database.status === 'connected',
            host: res.database.host,
            port: res.database.port,
            loading: false,
          });
        }
      } catch (err) {
        setDbStatus({ connected: false, loading: false });
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  // If Admin, check reported count
  useEffect(() => {
    if (isAdmin) {
      apiFetch('/admin/stats')
        .then((res) => {
          if (res.success && res.data) {
            setReportedCount(res.data.reportedCount || 0);
          }
        })
        .catch(() => {});
    }
  }, [isAdmin]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/" className="nav-brand">
          <ChefHat size={32} />
          <span>RecipeHub</span>
        </Link>

        {/* Nav Links */}
        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Explore
          </NavLink>
          <NavLink to="/meal-planner" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Calendar size={18} />
            Meal Planner
          </NavLink>
          {user && (
            <NavLink to="/my-recipes" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Bookmark size={18} />
              My Recipes
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ShieldAlert size={18} />
              <span>Admin Moderation</span>
              {reportedCount > 0 && (
                <span className="badge badge-red" style={{ fontSize: '0.7rem', padding: '1px 6px' }}>
                  {reportedCount}
                </span>
              )}
            </NavLink>
          )}
        </nav>

        {/* Right Actions */}
        <div className="nav-actions">
          {/* MongoDB Connection Status indicator */}
          <div
            title={
              dbStatus.connected
                ? `Connected to MongoDB: ${dbStatus.host || 'localhost'}:${dbStatus.port || 27017}`
                : 'MongoDB: Local Storage Mode (Ready to connect)'
            }
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 10px',
              borderRadius: 20,
              fontSize: '0.78rem',
              fontWeight: 700,
              background: dbStatus.connected ? '#dcfce7' : '#fef3c7',
              color: dbStatus.connected ? '#166534' : '#92400e',
              border: `1px solid ${dbStatus.connected ? '#86efac' : '#fde68a'}`,
            }}
          >
            <Database size={14} />
            <span>{dbStatus.connected ? 'MongoDB Live' : 'MongoDB Ready'}</span>
          </div>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Link to="/create-recipe" className="btn btn-primary btn-sm">
                <PlusCircle size={16} />
                <span>New Recipe</span>
              </Link>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Link
                  to="/profile"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '4px 8px',
                    borderRadius: 8,
                    background: '#f1f5f9',
                  }}
                >
                  <img
                    src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                    alt={user.name}
                    style={{ width: 26, height: 26, borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user.name.split(' ')[0]}</span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="btn btn-secondary btn-sm"
                  title="Log out"
                  style={{ padding: '6px 10px' }}
                >
                  <LogOut size={16} />
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
