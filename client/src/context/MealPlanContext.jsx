import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from './AuthContext';

const MealPlanContext = createContext();

export const MealPlanProvider = ({ children }) => {
  const { user } = useAuth();
  const [currentWeekDate, setCurrentWeekDate] = useState(() => new Date());
  const [mealPlan, setMealPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [groceryList, setGroceryList] = useState([]);
  const [loadingGrocery, setLoadingGrocery] = useState(false);

  // Fetch meal plan for current week
  const fetchMealPlan = async (date = currentWeekDate) => {
    if (!user) {
      setMealPlan(null);
      return;
    }

    try {
      setLoading(true);
      const dateStr = date.toISOString().split('T')[0];
      const res = await apiFetch(`/mealplans?date=${dateStr}`);
      if (res.success) {
        setMealPlan(res.data);
      }
    } catch (err) {
      console.error('Error fetching meal plan:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMealPlan(currentWeekDate);
  }, [user, currentWeekDate]);

  // Navigate weeks
  const changeWeek = (offsetDays) => {
    const nextDate = new Date(currentWeekDate);
    nextDate.setDate(nextDate.getDate() + offsetDays);
    setCurrentWeekDate(nextDate);
  };

  const goToToday = () => {
    setCurrentWeekDate(new Date());
  };

  // Add meal item
  const addMealItem = async (dayName, mealType, recipeId, customTitle = '', notes = '', servings = 2) => {
    if (!user) throw new Error('Please log in to manage your meal plan');

    const res = await apiFetch('/mealplans/item', {
      method: 'POST',
      body: JSON.stringify({
        weekStartDate: currentWeekDate.toISOString(),
        dayName,
        mealType,
        recipeId,
        customTitle,
        notes,
        servings,
      }),
    });

    if (res.success && res.data) {
      setMealPlan(res.data);
      return res.data;
    }
    throw new Error(res.message || 'Failed to add meal');
  };

  // Remove meal item
  const removeMealItem = async (itemId) => {
    if (!user) return;

    const res = await apiFetch(`/mealplans/item/${itemId}?weekStartDate=${currentWeekDate.toISOString()}`, {
      method: 'DELETE',
    });

    if (res.success && res.data) {
      setMealPlan(res.data);
      return res.data;
    }
  };

  // Clear current week
  const clearWeek = async () => {
    if (!user) return;

    const res = await apiFetch('/mealplans/clear', {
      method: 'POST',
      body: JSON.stringify({ weekStartDate: currentWeekDate.toISOString() }),
    });

    if (res.success && res.data) {
      setMealPlan(res.data);
      return res.data;
    }
  };

  // Fetch aggregated grocery list
  const fetchGroceryList = async () => {
    if (!user) return;

    try {
      setLoadingGrocery(true);
      const dateStr = currentWeekDate.toISOString().split('T')[0];
      const res = await apiFetch(`/mealplans/grocery-list?date=${dateStr}`);
      if (res.success) {
        setGroceryList(res.items || []);
        return res.items;
      }
    } catch (err) {
      console.error('Error fetching grocery list:', err);
    } finally {
      setLoadingGrocery(false);
    }
  };

  return (
    <MealPlanContext.Provider
      value={{
        mealPlan,
        currentWeekDate,
        loading,
        changeWeek,
        goToToday,
        addMealItem,
        removeMealItem,
        clearWeek,
        groceryList,
        loadingGrocery,
        fetchGroceryList,
        fetchMealPlan,
      }}
    >
      {children}
    </MealPlanContext.Provider>
  );
};

export const useMealPlan = () => {
  const context = useContext(MealPlanContext);
  if (!context) {
    throw new Error('useMealPlan must be used within a MealPlanProvider');
  }
  return context;
};
