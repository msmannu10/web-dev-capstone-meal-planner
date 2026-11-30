const mongoose = require('mongoose');
const Recipe = require('../models/Recipe');
const User = require('../models/User');
const localStore = require('../utils/localStore');

// @desc    Get all recipes with filtering, searching, and pagination
// @route   GET /api/recipes
// @access  Public
const getRecipes = async (req, res) => {
  try {
    const { search, category, cuisine, tag, difficulty, sort, limit = 12, page = 1 } = req.query;

    if (mongoose.connection.readyState === 1) {
      const query = {};

      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { 'ingredients.name': { $regex: search, $options: 'i' } },
          { tags: { $regex: search, $options: 'i' } },
        ];
      }

      if (category && category !== 'All') {
        query.category = category;
      }

      if (cuisine && cuisine !== 'All') {
        query.cuisine = cuisine;
      }

      if (difficulty && difficulty !== 'All') {
        query.difficulty = difficulty;
      }

      if (tag) {
        query.tags = tag;
      }

      let sortOption = { createdAt: -1 };
      if (sort === 'rating') {
        sortOption = { averageRating: -1, ratingsCount: -1 };
      } else if (sort === 'popular') {
        sortOption = { likes: -1 };
      } else if (sort === 'quickest') {
        sortOption = { prepTime: 1, cookTime: 1 };
      } else if (sort === 'oldest') {
        sortOption = { createdAt: 1 };
      }

      const pageSize = Number(limit);
      const currentPage = Number(page);
      const skip = (currentPage - 1) * pageSize;

      const total = await Recipe.countDocuments(query);
      const recipes = await Recipe.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(pageSize)
        .populate('author', 'name avatar');

      return res.json({
        success: true,
        count: recipes.length,
        total,
        page: currentPage,
        pages: Math.ceil(total / pageSize) || 1,
        data: recipes,
      });
    } else {
      // Local in-memory filter
      let filtered = [...localStore.recipes];

      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(
          (r) =>
            r.title.toLowerCase().includes(s) ||
            r.description.toLowerCase().includes(s) ||
            (r.tags && r.tags.some((t) => t.toLowerCase().includes(s))) ||
            (r.ingredients && r.ingredients.some((i) => i.name.toLowerCase().includes(s)))
        );
      }

      if (category && category !== 'All') {
        filtered = filtered.filter((r) => r.category.toLowerCase() === category.toLowerCase());
      }

      if (cuisine && cuisine !== 'All') {
        filtered = filtered.filter((r) => r.cuisine.toLowerCase() === cuisine.toLowerCase());
      }

      if (difficulty && difficulty !== 'All') {
        filtered = filtered.filter((r) => r.difficulty.toLowerCase() === difficulty.toLowerCase());
      }

      if (tag) {
        filtered = filtered.filter((r) => r.tags && r.tags.includes(tag));
      }

      if (sort === 'rating') {
        filtered.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
      } else if (sort === 'popular') {
        filtered.sort((a, b) => (b.likes ? b.likes.length : 0) - (a.likes ? a.likes.length : 0));
      } else if (sort === 'quickest') {
        filtered.sort((a, b) => (a.prepTime + a.cookTime) - (b.prepTime + b.cookTime));
      } else {
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }

      const pageSize = Number(limit);
      const currentPage = Number(page);
      const skip = (currentPage - 1) * pageSize;
      const paginated = filtered.slice(skip, skip + pageSize);

      return res.json({
        success: true,
        count: paginated.length,
        total: filtered.length,
        page: currentPage,
        pages: Math.ceil(filtered.length / pageSize) || 1,
        data: paginated,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching recipes',
    });
  }
};

// @desc    Get single recipe by ID
// @route   GET /api/recipes/:id
// @access  Public
const getRecipeById = async (req, res) => {
  try {
    const id = req.params.id;

    if (mongoose.connection.readyState === 1) {
      const recipe = await Recipe.findById(id).populate('author', 'name avatar bio');

      if (!recipe) {
        return res.status(404).json({ success: false, message: 'Recipe not found' });
      }

      return res.json({ success: true, data: recipe });
    } else {
      const recipe = localStore.recipes.find((r) => r._id.toString() === id.toString());
      if (!recipe) {
        return res.status(404).json({ success: false, message: 'Recipe not found' });
      }
      return res.json({ success: true, data: recipe });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching recipe',
    });
  }
};

// @desc    Create new recipe
// @route   POST /api/recipes
// @access  Private
const createRecipe = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      cuisine,
      prepTime,
      cookTime,
      servings,
      difficulty,
      imageUrl,
      ingredients,
      steps,
      instructions,
      tags,
      calories,
    } = req.body;

    const normalizedSteps = steps || instructions;

    if (!title || !description || !ingredients || !normalizedSteps) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, ingredients, and steps',
      });
    }

    if (mongoose.connection.readyState === 1) {
      const recipe = await Recipe.create({
        title,
        description,
        category: category || 'Dinner',
        cuisine: cuisine || 'International',
        prepTime: Number(prepTime) || 15,
        cookTime: Number(cookTime) || 20,
        servings: Number(servings) || 4,
        difficulty: difficulty || 'Easy',
        imageUrl: imageUrl || undefined,
        ingredients,
        steps: normalizedSteps,
        tags: tags || [],
        calories: Number(calories) || 0,
        author: req.user._id,
        authorName: req.user.name,
      });

      return res.status(201).json({ success: true, data: recipe });
    } else {
      const newRecipe = {
        _id: 'recipe_' + Date.now(),
        title,
        description,
        category: category || 'Dinner',
        cuisine: cuisine || 'International',
        prepTime: Number(prepTime) || 15,
        cookTime: Number(cookTime) || 20,
        servings: Number(servings) || 4,
        difficulty: difficulty || 'Easy',
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80',
        ingredients,
        steps: normalizedSteps,
        tags: tags || [],
        calories: Number(calories) || 0,
        author: req.user._id,
        authorName: req.user.name,
        likes: [],
        averageRating: 0,
        ratingsCount: 0,
        isReported: false,
        reportReason: '',
        createdAt: new Date().toISOString(),
      };

      localStore.recipes.unshift(newRecipe);

      return res.status(201).json({ success: true, data: newRecipe });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating recipe',
    });
  }
};

// @desc    Update recipe
// @route   PUT /api/recipes/:id
// @access  Private
const updateRecipe = async (req, res) => {
  try {
    const id = req.params.id;

    if (mongoose.connection.readyState === 1) {
      let recipe = await Recipe.findById(id);
      if (!recipe) return res.status(404).json({ success: false, message: 'Recipe not found' });

      if (recipe.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Not authorized to edit this recipe' });
      }

      if (req.body.instructions && !req.body.steps) {
        req.body.steps = req.body.instructions;
      }

      recipe = await Recipe.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
      return res.json({ success: true, data: recipe });
    } else {
      const index = localStore.recipes.findIndex((r) => r._id.toString() === id.toString());
      if (index === -1) return res.status(404).json({ success: false, message: 'Recipe not found' });

      const recipe = localStore.recipes[index];
      if (recipe.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Not authorized to edit this recipe' });
      }

      localStore.recipes[index] = { ...recipe, ...req.body };
      return res.json({ success: true, data: localStore.recipes[index] });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error updating recipe',
    });
  }
};

// @desc    Delete recipe
// @route   DELETE /api/recipes/:id
// @access  Private
const deleteRecipe = async (req, res) => {
  try {
    const id = req.params.id;

    if (mongoose.connection.readyState === 1) {
      const recipe = await Recipe.findById(id);
      if (!recipe) return res.status(404).json({ success: false, message: 'Recipe not found' });

      if (recipe.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Not authorized to delete this recipe' });
      }

      await recipe.deleteOne();
      return res.json({ success: true, message: 'Recipe successfully deleted' });
    } else {
      const index = localStore.recipes.findIndex((r) => r._id.toString() === id.toString());
      if (index === -1) return res.status(404).json({ success: false, message: 'Recipe not found' });

      const recipe = localStore.recipes[index];
      if (recipe.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Not authorized to delete this recipe' });
      }

      localStore.recipes.splice(index, 1);
      return res.json({ success: true, message: 'Recipe successfully deleted' });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error deleting recipe',
    });
  }
};

// @desc    Like / unlike a recipe
// @route   POST /api/recipes/:id/like
// @access  Private
const toggleLikeRecipe = async (req, res) => {
  try {
    const id = req.params.id;
    const userIdStr = req.user._id.toString();

    if (mongoose.connection.readyState === 1) {
      const recipe = await Recipe.findById(id);
      if (!recipe) return res.status(404).json({ success: false, message: 'Recipe not found' });

      const alreadyLiked = recipe.likes.some((uid) => uid.toString() === userIdStr);
      if (alreadyLiked) {
        recipe.likes = recipe.likes.filter((uid) => uid.toString() !== userIdStr);
      } else {
        recipe.likes.push(req.user._id);
      }
      await recipe.save();
      return res.json({ success: true, liked: !alreadyLiked, likesCount: recipe.likes.length });
    } else {
      const recipe = localStore.recipes.find((r) => r._id.toString() === id.toString());
      if (!recipe) return res.status(404).json({ success: false, message: 'Recipe not found' });
      if (!recipe.likes) recipe.likes = [];

      const alreadyLiked = recipe.likes.some((uid) => uid.toString() === userIdStr);
      if (alreadyLiked) {
        recipe.likes = recipe.likes.filter((uid) => uid.toString() !== userIdStr);
      } else {
        recipe.likes.push(userIdStr);
      }
      return res.json({ success: true, liked: !alreadyLiked, likesCount: recipe.likes.length });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error liking recipe',
    });
  }
};

// @desc    Report recipe for admin moderation
// @route   POST /api/recipes/:id/report
// @access  Private
const reportRecipe = async (req, res) => {
  try {
    const id = req.params.id;
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a reason for reporting this recipe',
      });
    }

    if (mongoose.connection.readyState === 1) {
      const recipe = await Recipe.findById(id);
      if (!recipe) return res.status(404).json({ success: false, message: 'Recipe not found' });

      recipe.isReported = true;
      recipe.reportReason = reason.trim();
      recipe.reportedBy = req.user._id;
      recipe.reportedAt = new Date();
      await recipe.save();

      return res.json({
        success: true,
        message: 'Recipe has been reported to administrators for moderation review',
      });
    } else {
      const recipe = localStore.recipes.find((r) => r._id.toString() === id.toString());
      if (!recipe) return res.status(404).json({ success: false, message: 'Recipe not found' });

      recipe.isReported = true;
      recipe.reportReason = reason.trim();
      recipe.reportedBy = req.user._id;
      recipe.reportedAt = new Date().toISOString();

      return res.json({
        success: true,
        message: 'Recipe has been reported to administrators for moderation review',
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error reporting recipe',
    });
  }
};

// @desc    Get recipes created by current or specific user
// @route   GET /api/recipes/user/:userId
// @access  Public
const getUserRecipes = async (req, res) => {
  try {
    const userId = req.params.userId === 'me' ? req.user._id.toString() : req.params.userId.toString();

    if (mongoose.connection.readyState === 1) {
      const recipes = await Recipe.find({ author: userId }).sort({ createdAt: -1 });
      return res.json({ success: true, count: recipes.length, data: recipes });
    } else {
      const recipes = localStore.recipes.filter((r) => r.author.toString() === userId);
      return res.json({ success: true, count: recipes.length, data: recipes });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching user recipes',
    });
  }
};

module.exports = {
  getRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  toggleLikeRecipe,
  reportRecipe,
  getUserRecipes,
};
