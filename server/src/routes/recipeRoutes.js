const express = require('express');
const router = express.Router();
const {
  getRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  toggleLikeRecipe,
  reportRecipe,
  getUserRecipes,
} = require('../controllers/recipeController');
const {
  getRecipeComments,
  addComment,
} = require('../controllers/commentController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

router.get('/', getRecipes);
router.post('/', protect, createRecipe);

router.get('/user/:userId', optionalAuth, getUserRecipes);

router.get('/:id', optionalAuth, getRecipeById);
router.put('/:id', protect, updateRecipe);
router.delete('/:id', protect, deleteRecipe);

router.post('/:id/like', protect, toggleLikeRecipe);
router.post('/:id/report', protect, reportRecipe);

// Comments & Ratings sub-routes
router.get('/:id/comments', getRecipeComments);
router.post('/:id/comments', protect, addComment);

module.exports = router;
