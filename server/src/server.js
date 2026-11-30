const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { connectDB } = require('./config/db');
const { seedDB } = require('./seed/seedData');

const authRoutes = require('./routes/authRoutes');
const recipeRoutes = require('./routes/recipeRoutes');
const mealPlanRoutes = require('./routes/mealPlanRoutes');
const commentRoutes = require('./routes/commentRoutes');
const adminRoutes = require('./routes/adminRoutes');
const statusRoutes = require('./routes/statusRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: [
      'http://localhost:5173',
      'https://client-rmogif4rs-rajayanaman730-collabs-projects.vercel.app',
    ],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serverless / Vercel on-demand MongoDB connection middleware
app.use(async (req, res, next) => {
  if (mongoose.connection.readyState !== 1 && process.env.MONGO_URI) {
    try {
      await connectDB();
    } catch (e) {
      // Handled in connectDB
    }
  }
  next();
});

app.use((req, res, next) => {
  const timestamp = new Date().toLocaleTimeString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
});

// API Routes
app.use('/api/status', statusRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/mealplans', mealPlanRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Recipe Hub & Meal Planner API 🍳',
    endpoints: {
      status: '/api/status',
      recipes: '/api/recipes',
      auth: '/api/auth',
      mealplans: '/api/mealplans',
      admin: '/api/admin',
    },
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const startServer = async () => {
  const connected = await connectDB();
  if (connected) {
    await seedDB();
  }

  app.listen(PORT, () => {
    console.log(`\n🚀 Recipe Hub Backend running at: \x1b[36mhttp://localhost:${PORT}\x1b[0m`);
    console.log(`📡 Status Endpoint: \x1b[34mhttp://localhost:${PORT}/api/status\x1b[0m\n`);
  });
};

// Start server for local development or non-serverless environments
if (!process.env.VERCEL) {
  startServer();
}

module.exports = app;
