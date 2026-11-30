const mongoose = require('mongoose');

const mealItemSchema = new mongoose.Schema({
  mealType: {
    type: String,
    enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack'],
    required: true,
  },
  recipe: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recipe',
  },
  customTitle: {
    type: String,
    trim: true,
  },
  notes: {
    type: String,
    trim: true,
    default: '',
  },
  servings: {
    type: Number,
    default: 2,
  },
});

const dayPlanSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
  },
  dayName: {
    type: String, // 'Monday', 'Tuesday', ...
    required: true,
  },
  meals: [mealItemSchema],
});

const mealPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    weekStartDate: {
      type: Date, // normalized to start of Monday UTC
      required: true,
    },
    days: [dayPlanSchema],
  },
  {
    timestamps: true,
  }
);

// Ensure a user can only have one plan per weekStartDate
mealPlanSchema.index({ user: 1, weekStartDate: 1 }, { unique: true });

module.exports = mongoose.model('MealPlan', mealPlanSchema);
