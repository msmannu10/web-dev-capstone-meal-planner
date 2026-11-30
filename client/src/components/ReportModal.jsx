import React, { useState } from 'react';
import { X, ShieldAlert, Flag } from 'lucide-react';
import { apiFetch } from '../services/api';

const REPORT_REASONS = [
  'Inappropriate or offensive language',
  'Dangerous cooking instructions / food safety violation',
  'Spam, advertising, or copyright infringement',
  'Incorrect recipe or misleading details',
  'Other violation',
];

export default function ReportModal({ recipe, onClose, onSuccess }) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [customDetail, setCustomDetail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const fullReason = customDetail ? `${reason}: ${customDetail.trim()}` : reason;

    try {
      const res = await apiFetch(`/recipes/${recipe._id}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: fullReason }),
      });

      if (res.success) {
        if (onSuccess) onSuccess();
        onClose();
        alert('Thank you! This recipe has been submitted for Admin moderation review.');
      }
    } catch (err) {
      setError(err.message || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#fee2e2', color: '#b91c1c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldAlert size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Report Recipe</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                Flag this recipe for Admin moderation review
              </p>
            </div>
          </div>

          <button onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
            <X size={20} />
          </button>
        </div>

        {error && (
          <div style={{ padding: '10px 14px', background: '#fee2e2', color: '#b91c1c', borderRadius: 8, fontSize: '0.88rem', marginBottom: 16 }}>
            {error}
          </div>
        )}

        <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 16 }}>
          <span style={{ fontSize: '0.84rem', color: '#64748b' }}>Reporting recipe: </span>
          <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a' }}>{recipe.title}</span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Primary Reason</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {REPORT_REASONS.map((r) => (
                <label
                  key={r}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: reason === r ? '#fff1f2' : '#ffffff',
                    border: `1px solid ${reason === r ? '#fda4af' : '#e2e8f0'}`,
                    cursor: 'pointer',
                    fontSize: '0.88rem',
                  }}
                >
                  <input
                    type="radio"
                    name="reportReason"
                    value={r}
                    checked={reason === r}
                    onChange={() => setReason(r)}
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Additional Details (Optional)</label>
            <textarea
              className="form-textarea"
              rows="3"
              value={customDetail}
              onChange={(e) => setCustomDetail(e.target.value)}
              placeholder="Provide any additional context for administrators..."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-danger" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
