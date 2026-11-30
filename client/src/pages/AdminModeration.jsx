import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  CheckCircle,
  Trash2,
  ExternalLink,
  Users,
  BookOpen,
  MessageSquare,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminModeration() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [reportedRecipes, setReportedRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchModerationData = async () => {
    try {
      setLoading(true);
      const [statsRes, repRes] = await Promise.all([
        apiFetch('/admin/stats'),
        apiFetch('/admin/reported'),
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (repRes.success) setReportedRecipes(repRes.data || []);
    } catch (err) {
      console.error('Error fetching moderation queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) {
      alert('Access restricted to administrators.');
      navigate('/');
      return;
    }
    fetchModerationData();
  }, [isAdmin]);

  const handleDismissReport = async (id) => {
    try {
      const res = await apiFetch(`/admin/recipes/${id}/dismiss`, { method: 'PUT' });
      if (res.success) {
        setReportedRecipes((prev) => prev.filter((r) => r._id !== id));
        if (stats) {
          setStats((prev) => ({ ...prev, reportedCount: Math.max(0, prev.reportedCount - 1) }));
        }
        alert('Report dismissed successfully. Recipe remains live.');
      }
    } catch (err) {
      alert(err.message || 'Failed to dismiss report');
    }
  };

  const handleDeleteRecipe = async (id, title) => {
    if (window.confirm(`Permanently remove recipe "${title}" from RecipeHub?`)) {
      try {
        const res = await apiFetch(`/admin/recipes/${id}`, { method: 'DELETE' });
        if (res.success) {
          setReportedRecipes((prev) => prev.filter((r) => r._id !== id));
          if (stats) {
            setStats((prev) => ({
              ...prev,
              totalRecipes: Math.max(0, prev.totalRecipes - 1),
              reportedCount: Math.max(0, prev.reportedCount - 1),
            }));
          }
          alert('Recipe has been deleted permanently.');
        }
      } catch (err) {
        alert(err.message || 'Failed to delete recipe');
      }
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="main-content">
      {/* Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#fee2e2', color: '#b91c1c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ShieldAlert size={26} />
        </div>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Admin Moderation Dashboard</h1>
          <p style={{ color: '#64748b', fontSize: '0.92rem' }}>
            Review flagged community recipes, manage system health, and enforce guidelines
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      {stats && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16,
            marginBottom: 36,
          }}
        >
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#64748b', marginBottom: 8 }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Total Recipes</span>
              <BookOpen size={18} style={{ color: '#ea580c' }} />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a' }}>{stats.totalRecipes}</div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#64748b', marginBottom: 8 }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Registered Users</span>
              <Users size={18} style={{ color: '#0f766e' }} />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a' }}>{stats.totalUsers}</div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#64748b', marginBottom: 8 }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Reviews & Comments</span>
              <MessageSquare size={18} style={{ color: '#3b82f6' }} />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a' }}>{stats.totalComments}</div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#64748b', marginBottom: 8 }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Active Reports</span>
              <AlertTriangle size={18} style={{ color: '#ef4444' }} />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: stats.reportedCount > 0 ? '#b91c1c' : '#15803d' }}>
              {stats.reportedCount}
            </div>
          </div>
        </div>
      )}

      {/* Reported Recipes Queue */}
      <div className="card" style={{ padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, borderBottom: '1px solid #e2e8f0', paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Reported Recipes Queue</h2>
            <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
              Take action on recipes reported by users for moderation
            </p>
          </div>

          <span className="badge badge-red" style={{ fontSize: '0.8rem', padding: '4px 10px' }}>
            {reportedRecipes.length} Pending Actions
          </span>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>Loading moderation queue...</p>
        ) : reportedRecipes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#16a34a' }}>
            <CheckCircle size={44} style={{ marginBottom: 12 }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>All Clear! No Flagged Recipes</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: 4 }}>
              The recipe feed is clean and conforms to all community culinary standards.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {reportedRecipes.map((r) => (
              <div
                key={r._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 18,
                  borderRadius: 14,
                  border: '1px solid #fee2e2',
                  background: '#fff5f5',
                  flexWrap: 'wrap',
                  gap: 16,
                }}
              >
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <img
                    src={r.imageUrl}
                    alt={r.title}
                    style={{ width: 70, height: 70, borderRadius: 10, objectFit: 'cover' }}
                  />

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <Link
                        to={`/recipe/${r._id}`}
                        target="_blank"
                        style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        <span>{r.title}</span>
                        <ExternalLink size={14} style={{ color: '#64748b' }} />
                      </Link>
                      <span className="badge badge-amber">{r.category}</span>
                    </div>

                    <div style={{ fontSize: '0.84rem', color: '#b91c1c', fontWeight: 600, marginBottom: 4 }}>
                      Report Reason: <span style={{ fontWeight: 500, color: '#7f1d1d' }}>{r.reportReason || 'Unspecified concern'}</span>
                    </div>

                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      Created by: {r.authorName || 'Author'} • Reported on: {r.reportedAt ? new Date(r.reportedAt).toLocaleDateString() : 'Recent'}
                    </div>
                  </div>
                </div>

                {/* Moderation Actions */}
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    onClick={() => handleDismissReport(r._id)}
                    className="btn btn-secondary btn-sm"
                    title="Dismiss report and keep recipe"
                  >
                    <CheckCircle size={15} style={{ color: '#16a34a' }} />
                    <span>Dismiss Report</span>
                  </button>

                  <button
                    onClick={() => handleDeleteRecipe(r._id, r.title)}
                    className="btn btn-danger btn-sm"
                    title="Delete recipe permanently"
                  >
                    <Trash2 size={15} />
                    <span>Delete Recipe</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
