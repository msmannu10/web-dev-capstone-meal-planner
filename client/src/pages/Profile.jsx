import React, { useState } from 'react';
import { User, Mail, Shield, Camera, Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user ? user.name : '');
  const [bio, setBio] = useState(user ? user.bio || '' : '');
  const [avatar, setAvatar] = useState(user ? user.avatar || '' : '');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="main-content" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <h2>Please log in to view your profile</h2>
        <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ marginTop: 16 }}>
          Log In
        </button>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);

    try {
      const payload = { name, bio, avatar };
      if (password.trim()) {
        payload.password = password.trim();
      }

      await updateProfile(payload);
      setMessage('Profile updated successfully!');
      setPassword('');
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="main-content" style={{ maxWidth: 640 }}>
      <button
        onClick={() => navigate(-1)}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#64748b', background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 600, marginBottom: 20 }}
      >
        <ArrowLeft size={16} />
        <span>Back</span>
      </button>

      <div className="card" style={{ padding: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, borderBottom: '1px solid #e2e8f0', paddingBottom: 20 }}>
          <img
            src={avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
            alt={name}
            style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', border: '3px solid #ffedd5' }}
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{user.name}</h1>
              {user.role === 'admin' && <span className="badge badge-red">Admin</span>}
            </div>
            <p style={{ color: '#64748b', fontSize: '0.88rem' }}>{user.email}</p>
          </div>
        </div>

        {message && (
          <div style={{ padding: '10px 14px', background: '#dcfce7', color: '#166534', borderRadius: 8, fontSize: '0.88rem', marginBottom: 20 }}>
            {message}
          </div>
        )}

        {error && (
          <div style={{ padding: '10px 14px', background: '#fee2e2', color: '#b91c1c', borderRadius: 8, fontSize: '0.88rem', marginBottom: 20 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Avatar Image URL</label>
            <input
              type="url"
              className="form-input"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Bio / Culinary Background</label>
            <textarea
              className="form-textarea"
              rows="3"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell other foodies about your cooking journey..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">New Password (leave blank to keep current)</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 12 }} disabled={saving}>
            <Save size={18} />
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
