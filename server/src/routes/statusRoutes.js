const express = require('express');
const router = express.Router();
const { getDBStatus } = require('../config/db');

router.get('/', (req, res) => {
  const dbStatus = getDBStatus();
  res.json({
    success: true,
    message: 'Recipe Hub API is live and serving requests',
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatus.connected ? 'connected' : 'disconnected',
      host: dbStatus.host,
      port: dbStatus.port,
      name: dbStatus.name,
      uri: dbStatus.uri,
    },
  });
});

module.exports = router;
