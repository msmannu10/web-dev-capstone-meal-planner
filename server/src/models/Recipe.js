const mongoose = require('mongoose');

const ingredientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  amount: { type: String, required: true, trim: true },
  unit: { type: String, default: '', trim: true },
});

const stepSchema = new mongoose.Schema({
  stepNumber: { type: Number, required: true },
  instruction: { type: String, required: true, trim: true },
});

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a recipe title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: [
        'Breakfast',
        'Lunch',
        'Dinner',
        'Snack',
        'Dessert',
        'Beverage',
        'Salad',
        'Soup',
      ],
      default: 'Dinner',
    },
    cuisine: {
      type: String,
      required: [true, 'Please provide a cuisine type'],
      trim: true,
      default: 'International',
    },
    prepTime: {
      type: Number,
      required: [true, 'Please specify prep time in minutes'],
      min: 0,
      default: 15,
    },
    cookTime: {
      type: Number,
      required: [true, 'Please specify cook time in minutes'],
      min: 0,
      default: 20,
    },
    servings: {
      type: Number,
      required: [true, 'Please specify number of servings'],
      min: 1,
      default: 4,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Easy',
    },
    imageUrl: {
      type: String,
      default: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80',
    },
    ingredients: {
      type: [ingredientSchema],
      validate: [v => Array.isArray(v) && v.length > 0, 'Recipe must have at least one ingredient'],
    },
    steps: {
      type: [stepSchema],
      validate: [v => Array.isArray(v) && v.length > 0, 'Recipe must have at least one step'],
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    calories: {
      type: Number,
      default: 0,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    authorName: {
      type: String,
      required: true,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    averageRating: {
      type: Number,
      default: 0,
    },
    ratingsCount: {
      type: Number,
      default: 0,
    },
    // Admin moderation & reporting
    isReported: {
      type: Boolean,
      default: false,
    },
    reportReason: {
      type: String,
      default: '',
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reportedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Text indexing for fast search
recipeSchema.index({
  title: 'text',
  description: 'text',
  'ingredients.name': 'text',
  tags: 'text',
});

module.exports = mongoose.model('Recipe', recipeSchema);
