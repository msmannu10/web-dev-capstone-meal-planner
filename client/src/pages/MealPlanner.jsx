import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  ShoppingBag,
  Trash2,
  Plus,
  Clock,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMealPlan } from '../context/MealPlanContext';
import { useAuth } from '../context/AuthContext';
import MealSlotModal from '../components/MealSlotModal';
import GroceryListModal from '../components/GroceryListModal';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export default function MealPlanner() {
  const { user } = useAuth();
  const {
    mealPlan,
    currentWeekDate,
    loading,
    changeWeek,
    goToToday,
    removeMealItem,
    clearWeek,
    groceryList,
    loadingGrocery,
    fetchGroceryList,
  } = useMealPlan();

  const [modalSlot, setModalSlot] = useState(null); // { dayName, mealType }
  const [showGroceryModal, setShowGroceryModal] = useState(false);

  // Calculate formatted week range
  const formatWeekRange = (date) => {
    const monday = new Date(date);
    const day = monday.getDay();
    const diff = monday.getDate() - day + (day === 0 ? -6 : 1);
    monday.setDate(diff);

    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);

    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return `${monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${sunday.toLocaleDateString('en-US', options)}`;
  };

  const handleOpenGroceryList = async () => {
    await fetchGroceryList();
    setShowGroceryModal(true);
  };

  const handleClearWeek = () => {
    if (window.confirm('Clear all meals planned for this week?')) {
      clearWeek();
    }
  };

  if (!user) {
    return (
      <div className="main-content" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <Calendar size={56} style={{ color: '#ea580c', opacity: 0.5, marginBottom: 16 }} />
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 8 }}>Weekly Meal Planner</h2>
        <p style={{ color: '#64748b', fontSize: '1.05rem', maxWidth: 500, margin: '0 auto 24px' }}>
          Organize your breakfast, lunch, and dinners for the entire week and generate shopping lists automatically.
        </p>
        <Link to="/login" className="btn btn-primary btn-lg">
          Log in to Start Planning
        </Link>
      </div>
    );
  }

  const days = mealPlan && mealPlan.days ? mealPlan.days : [];

  return (
    <div className="main-content" style={{ maxWidth: 1440 }}>
      {/* Top Header & Navigation Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <Calendar size={28} style={{ color: '#ea580c' }} />
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Weekly Meal Planner</h1>
          </div>
          <p style={{ color: '#64748b', fontSize: '0.92rem' }}>
            Schedule daily meals and auto-generate aggregated ingredient shopping lists
          </p>
        </div>

        {/* Week navigation & Grocery button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', background: '#ffffff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 4 }}>
            <button
              onClick={() => changeWeek(-7)}
              className="btn btn-secondary btn-sm"
              style={{ border: 'none', padding: '6px 10px' }}
              title="Previous Week"
            >
              <ChevronLeft size={18} />
            </button>

            <span style={{ fontWeight: 700, fontSize: '0.9rem', padding: '0 12px', minWidth: 160, textAlign: 'center' }}>
              {formatWeekRange(currentWeekDate)}
            </span>

            <button
              onClick={() => changeWeek(7)}
              className="btn btn-secondary btn-sm"
              style={{ border: 'none', padding: '6px 10px' }}
              title="Next Week"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <button onClick={goToToday} className="btn btn-secondary btn-sm">
            Current Week
          </button>

          <button onClick={handleOpenGroceryList} className="btn btn-primary btn-sm" disabled={loadingGrocery}>
            <ShoppingBag size={16} />
            <span>Grocery List</span>
          </button>

          <button onClick={handleClearWeek} className="btn btn-secondary btn-sm" title="Clear Week Plan">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* 7-Day Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: '#64748b' }}>
          <Utensils size={36} className="spinning" style={{ opacity: 0.5, marginBottom: 12 }} />
          <p style={{ fontWeight: 600 }}>Loading meal schedule...</p>
        </div>
      ) : (
        <div className="planner-grid">
          {days.map((day) => {
            const dayMeals = day.meals || [];
            const dayDate = day.date ? new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';

            return (
              <div key={day.dayName} className="day-column">
                <div className="day-header">
                  <div className="day-name">{day.dayName}</div>
                  <div className="day-date">{dayDate}</div>
                </div>

                {/* 4 Meal Slots: Breakfast, Lunch, Dinner, Snack */}
                {MEAL_TYPES.map((type) => {
                  const itemsInSlot = dayMeals.filter(
                    (m) => m.mealType.toLowerCase() === type.toLowerCase()
                  );

                  return (
                    <div key={type} className="meal-slot">
                      <div className="meal-slot-label">
                        <span>{type}</span>
                        <button
                          type="button"
                          onClick={() => setModalSlot({ dayName: day.dayName, mealType: type })}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#ea580c',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            fontSize: '0.72rem',
                            fontWeight: 700,
                          }}
                          title={`Add to ${day.dayName} ${type}`}
                        >
                          <Plus size={12} />
                          <span>Add</span>
                        </button>
                      </div>

                      {/* Render scheduled items in this slot */}
                      {itemsInSlot.map((item) => {
                        const rec = item.recipe;
                        const title = rec ? rec.title : item.customTitle || 'Custom Meal';
                        const thumb = rec ? rec.imageUrl : null;

                        return (
                          <div key={item._id} className="meal-item-card">
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                              {thumb && (
                                <img
                                  src={thumb}
                                  alt={title}
                                  style={{ width: 36, height: 36, borderRadius: 6, objectFit: 'cover' }}
                                />
                              )}
                              <div style={{ flex: 1, minWidth: 0 }}>
                                {rec ? (
                                  <Link
                                    to={`/recipe/${rec._id || rec}`}
                                    className="meal-item-title"
                                    style={{
                                      display: '-webkit-box',
                                      WebkitLineClamp: 2,
                                      WebkitBoxOrient: 'vertical',
                                      overflow: 'hidden',
                                    }}
                                  >
                                    {title}
                                  </Link>
                                ) : (
                                  <div className="meal-item-title">{title}</div>
                                )}

                                {item.notes && (
                                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontStyle: 'italic', marginTop: 2 }}>
                                    {item.notes}
                                  </div>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => removeMealItem(item._id)}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  color: '#94a3b8',
                                  cursor: 'pointer',
                                  padding: 4,
                                }}
                                title="Remove meal"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal for adding a meal to specific slot */}
      {modalSlot && (
        <MealSlotModal
          initialDay={modalSlot.dayName}
          initialMealType={modalSlot.mealType}
          onClose={() => setModalSlot(null)}
          onSuccess={() => setModalSlot(null)}
        />
      )}

      {/* Grocery List Modal */}
      {showGroceryModal && (
        <GroceryListModal
          items={groceryList}
          weekStartDate={currentWeekDate}
          onClose={() => setShowGroceryModal(false)}
        />
      )}
    </div>
  );
}
