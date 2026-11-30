const { sampleRecipes } = require('../seed/seedData');

const adminUser = {
  _id: '67431234567890abcdef0000',
  name: 'Administrator',
  email: 'admin@recipehub.com',
  password: 'Admin123!',
  role: 'admin',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
  bio: 'RecipeHub Platform Administrator & Content Moderator',
  savedRecipes: [],
};

const demoChef = {
  _id: '67431234567890abcdef0001',
  name: 'Chef Isabella Rossi',
  email: 'chef@recipehub.com',
  password: 'Password123!',
  role: 'user',
  avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=300&q=80',
  bio: 'Culinary artist, cookbook author, and Italian cuisine enthusiast.',
  savedRecipes: [],
};

const regularUser = {
  _id: '67431234567890abcdef0002',
  name: 'Alex Johnson',
  email: 'alex@recipehub.com',
  password: 'Password123!',
  role: 'user',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
  bio: 'Avid home cook and meal planning fan!',
  savedRecipes: [],
};

let users = [adminUser, demoChef, regularUser];

let recipes = sampleRecipes.map((r, idx) => ({
  _id: `67431234567890abcdef001${idx + 1}`,
  ...r,
  author: demoChef._id,
  authorName: demoChef.name,
  averageRating: 4.9,
  ratingsCount: 2,
  likes: [regularUser._id],
  isReported: idx === 2,
  reportReason: idx === 2 ? 'Contains ingredient list formatting question - please verify.' : '',
  reportedBy: idx === 2 ? regularUser._id : null,
  reportedAt: idx === 2 ? new Date().toISOString() : null,
  createdAt: new Date(Date.now() - idx * 86400000).toISOString(),
}));

let comments = [
  {
    _id: 'comment-1',
    recipe: recipes[0]._id,
    user: regularUser._id,
    userName: regularUser.name,
    userAvatar: regularUser.avatar,
    rating: 5,
    comment: 'The silkiest, most delicious authentic Carbonara recipe I have ever made! 🍝',
    createdAt: new Date().toISOString(),
  },
  {
    _id: 'comment-2',
    recipe: recipes[1]._id,
    user: regularUser._id,
    userName: regularUser.name,
    userAvatar: regularUser.avatar,
    rating: 5,
    comment: 'Perfect breakfast! The poached egg timing was spot on.',
    createdAt: new Date().toISOString(),
  },
];

let mealPlans = [];

module.exports = {
  users,
  recipes,
  comments,
  mealPlans,
};
