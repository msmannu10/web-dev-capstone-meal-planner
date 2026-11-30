const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const Recipe = require('../models/Recipe');
const localStore = require('../utils/localStore');

// @desc    Get comments for a recipe
// @route   GET /api/recipes/:id/comments
// @access  Public
const getRecipeComments = async (req, res) => {
  try {
    const recipeId = req.params.id;

    if (mongoose.connection.readyState === 1) {
      const comments = await Comment.find({ recipe: recipeId })
        .sort({ createdAt: -1 })
        .populate('user', 'name avatar');

      return res.json({
        success: true,
        count: comments.length,
        data: comments,
      });
    } else {
      const comments = (localStore.comments || []).filter(
        (c) => c.recipe.toString() === recipeId.toString()
      );
      return res.json({
        success: true,
        count: comments.length,
        data: comments,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching comments',
    });
  }
};

// @desc    Add comment & rating (triggers average rating calculation via aggregation)
// @route   POST /api/recipes/:id/comments
// @access  Private
const addComment = async (req, res) => {
  try {
    const recipeId = req.params.id;
    const { rating, comment } = req.body;
    const ratingNum = Number(rating);

    if (!ratingNum || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5 stars',
      });
    }

    if (!comment || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a comment',
      });
    }

    if (mongoose.connection.readyState === 1) {
      const existing = await Comment.findOne({
        recipe: recipeId,
        user: req.user._id,
      });

      let savedComment;
      if (existing) {
        existing.rating = ratingNum;
        existing.comment = comment.trim();
        savedComment = await existing.save();
      } else {
        savedComment = await Comment.create({
          recipe: recipeId,
          user: req.user._id,
          userName: req.user.name,
          userAvatar: req.user.avatar,
          rating: ratingNum,
          comment: comment.trim(),
        });
      }

      // Fetch updated recipe with newly aggregated average rating
      const updatedRecipe = await Recipe.findById(recipeId);

      return res.status(201).json({
        success: true,
        data: savedComment,
        recipeStats: {
          averageRating: updatedRecipe ? updatedRecipe.averageRating : ratingNum,
          ratingsCount: updatedRecipe ? updatedRecipe.ratingsCount : 1,
        },
      });
    } else {
      if (!localStore.comments) localStore.comments = [];

      const existingIndex = localStore.comments.findIndex(
        (c) => c.recipe.toString() === recipeId.toString() && c.user.toString() === req.user._id.toString()
      );

      let savedComment;
      if (existingIndex >= 0) {
        localStore.comments[existingIndex].rating = ratingNum;
        localStore.comments[existingIndex].comment = comment.trim();
        savedComment = localStore.comments[existingIndex];
      } else {
        savedComment = {
          _id: 'comment_' + Date.now(),
          recipe: recipeId,
          user: req.user._id,
          userName: req.user.name,
          userAvatar: req.user.avatar,
          rating: ratingNum,
          comment: comment.trim(),
          createdAt: new Date().toISOString(),
        };
        localStore.comments.unshift(savedComment);
      }

      // Calculate aggregation in local store
      const recipeComments = localStore.comments.filter((c) => c.recipe.toString() === recipeId.toString());
      const sum = recipeComments.reduce((acc, c) => acc + c.rating, 0);
      const avg = parseFloat((sum / recipeComments.length).toFixed(1));

      const rec = localStore.recipes.find((r) => r._id.toString() === recipeId.toString());
      if (rec) {
        rec.averageRating = avg;
        rec.ratingsCount = recipeComments.length;
      }

      return res.status(201).json({
        success: true,
        data: savedComment,
        recipeStats: {
          averageRating: avg,
          ratingsCount: recipeComments.length,
        },
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error posting review',
    });
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private
const deleteComment = async (req, res) => {
  try {
    const commentId = req.params.id;

    if (mongoose.connection.readyState === 1) {
      const comment = await Comment.findById(commentId);
      if (!comment) {
        return res.status(404).json({ success: false, message: 'Comment not found' });
      }

      // Check author or admin
      if (
        comment.user.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to delete this comment',
        });
      }

      const recipeId = comment.recipe;
      await comment.deleteOne();
      await Comment.calculateAverageRating(recipeId);

      return res.json({ success: true, message: 'Comment deleted' });
    } else {
      if (!localStore.comments) localStore.comments = [];
      const index = localStore.comments.findIndex((c) => c._id.toString() === commentId.toString());
      if (index === -1) {
        return res.status(404).json({ success: false, message: 'Comment not found' });
      }

      const comment = localStore.comments[index];
      if (
        comment.user.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }

      localStore.comments.splice(index, 1);
      return res.json({ success: true, message: 'Comment deleted' });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error deleting comment',
    });
  }
};

module.exports = {
  getRecipeComments,
  addComment,
  deleteComment,
};
