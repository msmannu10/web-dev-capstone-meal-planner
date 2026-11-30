const mongoose = require('mongoose');
const Recipe = require('../models/Recipe');
const User = require('../models/User');
const Comment = require('../models/Comment');
const MealPlan = require('../models/MealPlan');
const localStore = require('../utils/localStore');

// @desc    Get all reported recipes for admin moderation
// @route   GET /api/admin/reported
// @access  Private / Admin
const getReportedRecipes = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const reported = await Recipe.find({ isReported: true })
        .populate('author', 'name email avatar')
        .populate('reportedBy', 'name email')
        .sort({ reportedAt: -1 });

      return res.json({
        success: true,
        count: reported.length,
        data: reported,
      });
    } else {
      const reported = localStore.recipes.filter((r) => r.isReported);
      return res.json({
        success: true,
        count: reported.length,
        data: reported,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching reported recipes',
    });
  }
};

// @desc    Dismiss report on a recipe (keep recipe, clear reported flag)
// @route   PUT /api/admin/recipes/:id/dismiss
// @access  Private / Admin
const dismissReport = async (req, res) => {
  try {
    const id = req.params.id;

    if (mongoose.connection.readyState === 1) {
      const recipe = await Recipe.findByIdAndUpdate(
        id,
        {
          isReported: false,
          reportReason: '',
          reportedBy: null,
          reportedAt: null,
        },
        { new: true }
      );

      if (!recipe) {
        return res.status(404).json({ success: false, message: 'Recipe not found' });
      }

      return res.json({
        success: true,
        message: 'Report dismissed successfully',
        data: recipe,
      });
    } else {
      const recipe = localStore.recipes.find((r) => r._id.toString() === id.toString());
      if (!recipe) {
        return res.status(404).json({ success: false, message: 'Recipe not found' });
      }

      recipe.isReported = false;
      recipe.reportReason = '';
      recipe.reportedBy = null;
      recipe.reportedAt = null;

      return res.json({
        success: true,
        message: 'Report dismissed successfully',
        data: recipe,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error dismissing report',
    });
  }
};

// @desc    Admin delete recipe permanently
// @route   DELETE /api/admin/recipes/:id
// @access  Private / Admin
const adminDeleteRecipe = async (req, res) => {
  try {
    const id = req.params.id;

    if (mongoose.connection.readyState === 1) {
      const recipe = await Recipe.findByIdAndDelete(id);
      if (!recipe) {
        return res.status(404).json({ success: false, message: 'Recipe not found' });
      }
      // Also delete related comments
      await Comment.deleteMany({ recipe: id });

      return res.json({
        success: true,
        message: 'Recipe permanently deleted by Admin',
      });
    } else {
      const index = localStore.recipes.findIndex((r) => r._id.toString() === id.toString());
      if (index === -1) {
        return res.status(404).json({ success: false, message: 'Recipe not found' });
      }

      localStore.recipes.splice(index, 1);
      if (localStore.comments) {
        localStore.comments = localStore.comments.filter((c) => c.recipe.toString() !== id.toString());
      }

      return res.json({
        success: true,
        message: 'Recipe permanently deleted by Admin',
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error deleting recipe',
    });
  }
};

// @desc    Get system overview statistics for admin
// @route   GET /api/admin/stats
// @access  Private / Admin
const getSystemStats = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const totalRecipes = await Recipe.countDocuments();
      const totalUsers = await User.countDocuments();
      const totalComments = await Comment.countDocuments();
      const reportedCount = await Recipe.countDocuments({ isReported: true });
      const totalMealPlans = await MealPlan.countDocuments();

      return res.json({
        success: true,
        data: {
          totalRecipes,
          totalUsers,
          totalComments,
          reportedCount,
          totalMealPlans,
          mongoStatus: 'Connected',
        },
      });
    } else {
      return res.json({
        success: true,
        data: {
          totalRecipes: localStore.recipes.length,
          totalUsers: localStore.users.length,
          totalComments: (localStore.comments || []).length,
          reportedCount: localStore.recipes.filter((r) => r.isReported).length,
          totalMealPlans: localStore.mealPlans.length,
          mongoStatus: 'Standby / Local',
        },
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching system stats',
    });
  }
};

module.exports = {
  getReportedRecipes,
  dismissReport,
  adminDeleteRecipe,
  getSystemStats,
};
