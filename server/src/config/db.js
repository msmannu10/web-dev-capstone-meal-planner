const mongoose = require('mongoose');

let cachedConn = null;

const connectDB = async () => {
  if (cachedConn && mongoose.connection.readyState === 1) {
    return true;
  }

  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/recipe_hub';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
    });

    cachedConn = conn;
    console.log(`\x1b[32m✔ MongoDB Connected Successfully: ${conn.connection.host}:${conn.connection.port || ''}/${conn.connection.name}\x1b[0m`);
    return true;
  } catch (error) {
    cachedConn = null;
    console.error(`\x1b[33m⚠ MongoDB Connection Notice: Could not connect to ${uri}\x1b[0m`);
    console.error(`\x1b[33m  Reason: ${error.message}\x1b[0m`);
    return false;
  }
};

mongoose.connection.on('disconnected', () => {
  cachedConn = null;
});

mongoose.connection.on('connected', () => {
  cachedConn = mongoose.connection;
});

const getDBStatus = () => {
  return {
    connected: mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
    host: mongoose.connection.host || null,
    port: mongoose.connection.port || null,
    name: mongoose.connection.name || 'recipe_hub',
    uri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/recipe_hub',
  };
};

module.exports = { connectDB, getDBStatus };
