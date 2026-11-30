const express = require('express');
const router = express.Router();
const {
  getMealPlan,
  addMealItem,
  removeMealItem,
  clearWeekPlan,
  getGroceryList,
} = require('../controllers/mealPlanController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // all meal planner routes require authentication

router.get('/', getMealPlan);
router.post('/item', addMealItem);
router.delete('/item/:itemId', removeMealItem);
router.post('/clear', clearWeekPlan);
router.get('/grocery-list', getGroceryList);

module.exports = router;
