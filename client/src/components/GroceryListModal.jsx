import React, { useState } from 'react';
import { X, ShoppingBag, CheckSquare, Square, Printer, Check } from 'lucide-react';

export default function GroceryListModal({ items = [], weekStartDate, onClose }) {
  const [checklist, setChecklist] = useState(
    items.reduce((acc, item) => ({ ...acc, [item.id]: false }), {})
  );

  const toggleItem = (id) => {
    setChecklist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = Object.values(checklist).filter(Boolean).length;
  const progressPercent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShoppingBag size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Weekly Grocery Shopping List</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                Aggregated ingredients from your planned weekly meals
              </p>
            </div>
          </div>

          <button onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
            <X size={20} />
          </button>
        </div>

        {/* Progress Bar */}
        <div style={{ background: '#f1f5f9', borderRadius: 10, padding: 12, marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
            <span>Shopping Progress</span>
            <span style={{ color: '#0f766e' }}>
              {completedCount} of {items.length} items checked ({progressPercent}%)
            </span>
          </div>
          <div style={{ height: 8, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${progressPercent}%`,
                background: '#10b981',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>

        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '36px 12px', color: '#64748b' }}>
            <ShoppingBag size={48} style={{ opacity: 0.3, marginBottom: 12 }} />
            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#0f172a' }}>No Ingredients Needed Yet</h4>
            <p style={{ fontSize: '0.88rem', marginTop: 4 }}>
              Add recipes to your weekly meal planner, and their ingredients will automatically populate here!
            </p>
          </div>
        ) : (
          <div style={{ maxHeight: 380, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, paddingRight: 4 }}>
            {items.map((item) => {
              const isChecked = checklist[item.id];
              return (
                <div
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: 8,
                    background: isChecked ? '#f8fafc' : '#ffffff',
                    border: `1px solid ${isChecked ? '#cbd5e1' : '#e2e8f0'}`,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    textDecoration: isChecked ? 'line-through' : 'none',
                    opacity: isChecked ? 0.6 : 1,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ color: isChecked ? '#10b981' : '#94a3b8' }}>
                      {isChecked ? <CheckSquare size={20} /> : <Square size={20} />}
                    </div>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: '0.92rem', color: isChecked ? '#64748b' : '#0f172a' }}>
                        {item.name}
                      </span>
                      {item.recipes && item.recipes.length > 0 && (
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 2 }}>
                          For: {item.recipes.join(', ')}
                        </div>
                      )}
                    </div>
                  </div>

                  <span className="badge badge-amber" style={{ fontSize: '0.78rem' }}>
                    {item.amount} {item.unit}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, paddingTop: 16, borderTop: '1px solid #e2e8f0' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handlePrint}>
            <Printer size={16} />
            <span>Print List</span>
          </button>

          <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
