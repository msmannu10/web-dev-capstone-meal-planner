const express = require('express');
const router = express.Router();
const {
  getReportedRecipes,
  dismissReport,
  adminDeleteRecipe,
  getSystemStats,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);
router.use(adminOnly);

router.get('/stats', getSystemStats);
router.get('/reported', getReportedRecipes);
router.put('/recipes/:id/dismiss', dismissReport);
router.delete('/recipes/:id', adminDeleteRecipe);

module.exports = router;
