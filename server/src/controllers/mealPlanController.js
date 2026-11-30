const mongoose = require('mongoose');
const MealPlan = require('../models/MealPlan');
const Recipe = require('../models/Recipe');
const localStore = require('../utils/localStore');

const getMonday = (d) => {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(date.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
};

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const buildBlankWeek = (mondayDate) => {
  return DAY_NAMES.map((name, index) => {
    const dayDate = new Date(mondayDate);
    dayDate.setDate(dayDate.getDate() + index);
    return {
      date: dayDate,
      dayName: name,
      meals: [],
    };
  });
};

// @desc    Get user's meal plan for specified week
// @route   GET /api/mealplans
// @access  Private
const getMealPlan = async (req, res) => {
  try {
    const targetDate = req.query.date ? new Date(req.query.date) : new Date();
    const monday = getMonday(targetDate);
    const mondayStr = monday.toISOString().split('T')[0];

    if (mongoose.connection.readyState === 1) {
      let plan = await MealPlan.findOne({
        user: req.user._id,
        weekStartDate: monday,
      }).populate('days.meals.recipe');

      if (!plan) {
        plan = await MealPlan.create({
          user: req.user._id,
          weekStartDate: monday,
          days: buildBlankWeek(monday),
        });
      }

      return res.json({ success: true, data: plan });
    } else {
      let plan = localStore.mealPlans.find(
        p => p.user.toString() === req.user._id.toString() &&
             new Date(p.weekStartDate).toISOString().split('T')[0] === mondayStr
      );

      if (!plan) {
        plan = {
          _id: 'plan_' + Date.now(),
          user: req.user._id,
          weekStartDate: monday,
          days: buildBlankWeek(monday),
        };
        localStore.mealPlans.push(plan);
      }

      return res.json({ success: true, data: plan });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching meal plan',
    });
  }
};

// @desc    Add or update a meal item in a specific day slot
// @route   POST /api/mealplans/item
// @access  Private
const addMealItem = async (req, res) => {
  try {
    const { weekStartDate, dayName, mealType, recipeId, customTitle, notes, servings } = req.body;

    if (!dayName || !mealType) {
      return res.status(400).json({
        success: false,
        message: 'Day and meal type are required',
      });
    }

    const monday = getMonday(weekStartDate ? new Date(weekStartDate) : new Date());
    const mondayStr = monday.toISOString().split('T')[0];

    if (mongoose.connection.readyState === 1) {
      let plan = await MealPlan.findOne({
        user: req.user._id,
        weekStartDate: monday,
      });

      if (!plan) {
        plan = new MealPlan({
          user: req.user._id,
          weekStartDate: monday,
          days: buildBlankWeek(monday),
        });
      }

      let day = plan.days.find((d) => d.dayName.toLowerCase() === dayName.toLowerCase());
      if (!day) return res.status(400).json({ success: false, message: 'Invalid day' });

      day.meals.push({
        mealType,
        recipe: recipeId || undefined,
        customTitle: customTitle || undefined,
        notes: notes || '',
        servings: Number(servings) || 2,
      });

      await plan.save();
      plan = await MealPlan.findById(plan._id).populate('days.meals.recipe');
      return res.json({ success: true, data: plan });
    } else {
      let plan = localStore.mealPlans.find(
        p => p.user.toString() === req.user._id.toString() &&
             new Date(p.weekStartDate).toISOString().split('T')[0] === mondayStr
      );

      if (!plan) {
        plan = {
          _id: 'plan_' + Date.now(),
          user: req.user._id,
          weekStartDate: monday,
          days: buildBlankWeek(monday),
        };
        localStore.mealPlans.push(plan);
      }

      let day = plan.days.find(d => d.dayName.toLowerCase() === dayName.toLowerCase());
      if (!day) return res.status(400).json({ success: false, message: 'Invalid day' });

      // Find recipe in localStore if recipeId provided
      let recipeObj = null;
      if (recipeId) {
        recipeObj = localStore.recipes.find(r => r._id.toString() === recipeId.toString());
      }

      day.meals.push({
        _id: 'meal_item_' + Date.now() + Math.random().toString(36).substr(2, 4),
        mealType,
        recipe: recipeObj || recipeId,
        customTitle: customTitle || (recipeObj ? recipeObj.title : ''),
        notes: notes || '',
        servings: Number(servings) || 2,
      });

      return res.json({ success: true, data: plan });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error updating meal plan',
    });
  }
};

// @desc    Remove a meal item from day slot
// @route   DELETE /api/mealplans/item/:itemId
// @access  Private
const removeMealItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { weekStartDate } = req.query;

    const monday = getMonday(weekStartDate ? new Date(weekStartDate) : new Date());
    const mondayStr = monday.toISOString().split('T')[0];

    if (mongoose.connection.readyState === 1) {
      let plan = await MealPlan.findOne({
        user: req.user._id,
        weekStartDate: monday,
      });

      if (!plan) return res.status(404).json({ success: false, message: 'Meal plan not found' });

      for (const day of plan.days) {
        day.meals = day.meals.filter((m) => m._id.toString() !== itemId);
      }

      await plan.save();
      plan = await MealPlan.findById(plan._id).populate('days.meals.recipe');
      return res.json({ success: true, data: plan });
    } else {
      let plan = localStore.mealPlans.find(
        p => p.user.toString() === req.user._id.toString() &&
             new Date(p.weekStartDate).toISOString().split('T')[0] === mondayStr
      );

      if (!plan) return res.status(404).json({ success: false, message: 'Meal plan not found' });

      for (const day of plan.days) {
        day.meals = day.meals.filter((m) => m._id.toString() !== itemId);
      }

      return res.json({ success: true, data: plan });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error removing meal item',
    });
  }
};

// @desc    Clear entire week meal plan
// @route   POST /api/mealplans/clear
// @access  Private
const clearWeekPlan = async (req, res) => {
  try {
    const { weekStartDate } = req.body;
    const monday = getMonday(weekStartDate ? new Date(weekStartDate) : new Date());
    const mondayStr = monday.toISOString().split('T')[0];

    if (mongoose.connection.readyState === 1) {
      let plan = await MealPlan.findOne({
        user: req.user._id,
        weekStartDate: monday,
      });

      if (plan) {
        plan.days = buildBlankWeek(monday);
        await plan.save();
      }

      return res.json({ success: true, message: 'Weekly meal plan cleared', data: plan });
    } else {
      let plan = localStore.mealPlans.find(
        p => p.user.toString() === req.user._id.toString() &&
             new Date(p.weekStartDate).toISOString().split('T')[0] === mondayStr
      );

      if (plan) {
        plan.days = buildBlankWeek(monday);
      }

      return res.json({ success: true, message: 'Weekly meal plan cleared', data: plan });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error clearing meal plan',
    });
  }
};

// @desc    Generate automated grocery list from weekly meal plan
// @route   GET /api/mealplans/grocery-list
// @access  Private
const getGroceryList = async (req, res) => {
  try {
    const targetDate = req.query.date ? new Date(req.query.date) : new Date();
    const monday = getMonday(targetDate);
    const mondayStr = monday.toISOString().split('T')[0];

    let plan;
    if (mongoose.connection.readyState === 1) {
      plan = await MealPlan.findOne({
        user: req.user._id,
        weekStartDate: monday,
      }).populate('days.meals.recipe');
    } else {
      plan = localStore.mealPlans.find(
        p => p.user.toString() === req.user._id.toString() &&
             new Date(p.weekStartDate).toISOString().split('T')[0] === mondayStr
      );
    }

    if (!plan) {
      return res.json({ success: true, count: 0, items: [] });
    }

    const groceryMap = new Map();

    for (const day of plan.days) {
      for (const meal of day.meals) {
        let rec = meal.recipe;
        if (typeof rec === 'string') {
          rec = localStore.recipes.find(r => r._id.toString() === rec);
        }

        if (rec && rec.ingredients) {
          for (const ing of rec.ingredients) {
            const key = ing.name.trim().toLowerCase();
            if (groceryMap.has(key)) {
              const existing = groceryMap.get(key);
              existing.recipes.push(rec.title);
              existing.occurrences += 1;
            } else {
              groceryMap.set(key, {
                name: ing.name.trim(),
                amount: ing.amount,
                unit: ing.unit,
                occurrences: 1,
                recipes: [rec.title],
              });
            }
          }
        }
      }
    }

    const groceryItems = Array.from(groceryMap.values()).map((item, idx) => ({
      id: `grocery-${idx}`,
      ...item,
      recipes: [...new Set(item.recipes)],
      checked: false,
    }));

    res.json({
      success: true,
      count: groceryItems.length,
      items: groceryItems,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error generating grocery list',
    });
  }
};

module.exports = {
  getMealPlan,
  addMealItem,
  removeMealItem,
  clearWeekPlan,
  getGroceryList,
};
