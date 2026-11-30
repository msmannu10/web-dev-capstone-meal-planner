const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
let bcrypt;
try {
  bcrypt = require('bcryptjs');
} catch (e) {
  bcrypt = require('bcrypt');
}

const User = require('../models/User');
const localStore = require('../utils/localStore');

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'supersecret_recipe_hub_key_2026_jwt',
    { expiresIn: '30d' }
  );
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, avatar, bio } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password',
      });
    }

    const emailLower = email.toLowerCase().trim();

    // Check if MongoDB is connected
    if (mongoose.connection.readyState === 1) {
      const userExists = await User.findOne({ email: emailLower });
      if (userExists) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email already exists',
        });
      }

      const user = await User.create({
        name,
        email: emailLower,
        password,
        avatar: avatar || undefined,
        bio: bio || undefined,
      });

      return res.status(201).json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          bio: user.bio,
          savedRecipes: user.savedRecipes,
          token: generateToken(user._id),
        },
      });
    } else {
      // Fallback localStore
      const userExists = localStore.users.find(u => u.email.toLowerCase() === emailLower);
      if (userExists) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email already exists',
        });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = {
        _id: 'user_' + Date.now(),
        name,
        email: emailLower,
        password: hashedPassword,
        avatar: avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        bio: bio || 'Food enthusiast & passionate home chef 🍳',
        savedRecipes: [],
      };

      localStore.users.push(newUser);

      return res.status(201).json({
        success: true,
        data: {
          _id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          avatar: newUser.avatar,
          bio: newUser.bio,
          savedRecipes: newUser.savedRecipes,
          token: generateToken(newUser._id),
        },
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error registering user',
    });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    const emailLower = email.toLowerCase().trim();

    if (mongoose.connection.readyState === 1) {
      const user = await User.findOne({ email: emailLower }).select('+password');

      if (user && (await user.matchPassword(password))) {
        return res.json({
          success: true,
          data: {
            _id: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            bio: user.bio,
            savedRecipes: user.savedRecipes,
            token: generateToken(user._id),
          },
        });
      }
    } else {
      // Local fallback
      const user = localStore.users.find(u => u.email.toLowerCase() === emailLower);
      if (user) {
        let isMatch = false;
        if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
          isMatch = await bcrypt.compare(password, user.password);
        } else {
          isMatch = user.password === password;
        }

        if (isMatch) {
          return res.json({
            success: true,
            data: {
              _id: user._id,
              name: user.name,
              email: user.email,
              avatar: user.avatar,
              bio: user.bio,
              savedRecipes: user.savedRecipes || [],
              token: generateToken(user._id),
            },
          });
        }
      }
    }

    res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error logging in',
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const user = await User.findById(req.user._id).populate('savedRecipes');
      return res.json({ success: true, data: user });
    } else {
      const user = localStore.users.find(u => u._id.toString() === req.user._id.toString());
      return res.json({ success: true, data: user || req.user });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching user profile',
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const user = await User.findById(req.user._id);
      if (user) {
        user.name = req.body.name || user.name;
        user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;
        user.avatar = req.body.avatar || user.avatar;
        if (req.body.password) {
          user.password = req.body.password;
        }
        const updatedUser = await user.save();
        return res.json({
          success: true,
          data: {
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            avatar: updatedUser.avatar,
            bio: updatedUser.bio,
            token: generateToken(updatedUser._id),
          },
        });
      }
    } else {
      const user = localStore.users.find(u => u._id.toString() === req.user._id.toString());
      if (user) {
        user.name = req.body.name || user.name;
        user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;
        user.avatar = req.body.avatar || user.avatar;
        return res.json({
          success: true,
          data: {
            _id: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            bio: user.bio,
            token: generateToken(user._id),
          },
        });
      }
    }
    res.status(404).json({ success: false, message: 'User not found' });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error updating profile',
    });
  }
};

// @desc    Toggle saving a recipe to user favorites
// @route   POST /api/auth/save-recipe/:id
// @access  Private
const toggleSaveRecipe = async (req, res) => {
  try {
    const recipeId = req.params.id;

    if (mongoose.connection.readyState === 1) {
      const user = await User.findById(req.user._id);
      const isSaved = user.savedRecipes.some(
        (id) => id.toString() === recipeId.toString()
      );
      if (isSaved) {
        user.savedRecipes = user.savedRecipes.filter(
          (id) => id.toString() !== recipeId.toString()
        );
      } else {
        user.savedRecipes.push(recipeId);
      }
      await user.save();
      return res.json({
        success: true,
        saved: !isSaved,
        savedRecipes: user.savedRecipes,
      });
    } else {
      const user = localStore.users.find(u => u._id.toString() === req.user._id.toString());
      if (!user.savedRecipes) user.savedRecipes = [];
      const isSaved = user.savedRecipes.some(id => id.toString() === recipeId.toString());
      if (isSaved) {
        user.savedRecipes = user.savedRecipes.filter(id => id.toString() !== recipeId.toString());
      } else {
        user.savedRecipes.push(recipeId);
      }
      return res.json({
        success: true,
        saved: !isSaved,
        savedRecipes: user.savedRecipes,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error saving recipe',
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  toggleSaveRecipe,
};
