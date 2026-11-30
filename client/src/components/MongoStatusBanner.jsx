import React, { useState } from 'react';
import { Database, CheckCircle, Info, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';

export default function MongoStatusBanner({ status }) {
  const [expanded, setExpanded] = useState(false);

  if (!status) return null;

  return (
    <div
      style={{
        background: status.connected
          ? 'linear-gradient(90deg, #ecfdf5 0%, #f0fdf4 100%)'
          : 'linear-gradient(90deg, #fffbeb 0%, #fef3c7 100%)',
        borderBottom: `1px solid ${status.connected ? '#bbf7d0' : '#fde68a'}`,
        padding: '10px 20px',
        fontSize: '0.88rem',
      }}
    >
      <div
        style={{
          maxWidth: 1280,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              background: status.connected ? '#10b981' : '#f59e0b',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Database size={14} />
          </div>

          <div>
            <span style={{ fontWeight: 700, color: status.connected ? '#065f46' : '#92400e' }}>
              {status.connected
                ? `MongoDB Connected: Database "${status.name || 'recipe_hub'}" on port ${status.port || 27017}`
                : 'MongoDB Mode: Active on Local PC'}
            </span>
            <span style={{ color: '#64748b', marginLeft: 8 }}>
              {status.connected
                ? 'All recipes, users, and meal plans are dynamically persisting to your local MongoDB.'
                : 'Using hybrid persistence. Start MongoDB Server or run mongod anytime to auto-persist.'}
            </span>
          </div>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            background: 'transparent',
            border: 'none',
            color: status.connected ? '#047857' : '#b45309',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            fontSize: '0.82rem',
          }}
        >
          <span>{expanded ? 'Hide Details' : 'Connection Details'}</span>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {expanded && (
        <div
          style={{
            maxWidth: 1280,
            margin: '12px auto 0',
            padding: 16,
            background: '#ffffff',
            borderRadius: 10,
            border: '1px solid #e2e8f0',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 16,
          }}
        >
          <div>
            <div style={{ fontWeight: 700, marginBottom: 4, color: '#0f172a' }}>Connection URI:</div>
            <code style={{ background: '#f1f5f9', padding: '4px 8px', borderRadius: 4, fontSize: '0.82rem', color: '#ea580c' }}>
              {status.uri || 'mongodb://127.0.0.1:27017/recipe_hub'}
            </code>
          </div>

          <div>
            <div style={{ fontWeight: 700, marginBottom: 4, color: '#0f172a' }}>MongoDB Compass / Server:</div>
            <p style={{ color: '#64748b', fontSize: '0.84rem' }}>
              You have MongoDB installed on this PC. You can open MongoDB Compass and connect to{' '}
              <code>mongodb://localhost:27017</code> anytime to inspect your collections!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
