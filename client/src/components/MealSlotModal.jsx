import React, { useState } from 'react';
import { X, Calendar, Clock, Check } from 'lucide-react';
import { useMealPlan } from '../context/MealPlanContext';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export default function MealSlotModal({ recipe, initialDay, initialMealType, onClose, onSuccess }) {
  const { addMealItem } = useMealPlan();
  const [selectedDay, setSelectedDay] = useState(initialDay || 'Monday');
  const [selectedMealType, setSelectedMealType] = useState(
    initialMealType || (recipe && recipe.category && MEAL_TYPES.includes(recipe.category) ? recipe.category : 'Dinner')
  );
  const [servings, setServings] = useState(recipe ? recipe.servings || 2 : 2);
  const [notes, setNotes] = useState('');
  const [customTitle, setCustomTitle] = useState(recipe ? recipe.title : '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      await addMealItem(
        selectedDay,
        selectedMealType,
        recipe ? recipe._id : null,
        customTitle,
        notes,
        servings
      );
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to add to meal plan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#ffedd5', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Add to Weekly Meal Plan</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                Schedule this meal in your weekly calendar
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <div style={{ padding: '10px 14px', background: '#fee2e2', color: '#b91c1c', borderRadius: 8, fontSize: '0.88rem', marginBottom: 16 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {recipe ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: 12,
                background: '#f8fafc',
                borderRadius: 10,
                border: '1px solid #e2e8f0',
                marginBottom: 18,
              }}
            >
              <img
                src={recipe.imageUrl}
                alt={recipe.title}
                style={{ width: 60, height: 60, borderRadius: 8, objectFit: 'cover' }}
              />
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>{recipe.title}</h4>
                <div style={{ display: 'flex', gap: 10, fontSize: '0.8rem', color: '#64748b', marginTop: 4 }}>
                  <span>{recipe.category}</span>
                  <span>•</span>
                  <span>{recipe.cuisine}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="form-group">
              <label className="form-label">Meal Name or Recipe Title</label>
              <input
                type="text"
                className="form-input"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g. Grilled Chicken & Veggies"
                required
              />
            </div>
          )}

          {/* Select Day */}
          <div className="form-group">
            <label className="form-label">Select Day of Week</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(85px, 1fr))', gap: 6 }}>
              {DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  style={{
                    padding: '8px 6px',
                    borderRadius: 8,
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    border: `1px solid ${selectedDay === day ? '#ea580c' : '#e2e8f0'}`,
                    background: selectedDay === day ? '#ffedd5' : '#ffffff',
                    color: selectedDay === day ? '#ea580c' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          {/* Select Meal Slot */}
          <div className="form-group">
            <label className="form-label">Meal Slot</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {MEAL_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedMealType(type)}
                  style={{
                    padding: '9px 8px',
                    borderRadius: 8,
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    border: `1px solid ${selectedMealType === type ? '#0f766e' : '#e2e8f0'}`,
                    background: selectedMealType === type ? '#ccfbf1' : '#ffffff',
                    color: selectedMealType === type ? '#0f766e' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Servings</label>
              <input
                type="number"
                min="1"
                max="20"
                className="form-input"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Notes (Optional)</label>
              <input
                type="text"
                className="form-input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. prep veggies night before"
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Adding...' : 'Confirm Meal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
