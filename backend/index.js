'use strict';

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const { connect } = require('./src/config/db');
const healthRoutes = require('./src/routes/health.routes');
const analysisRoutes = require('./src/routes/analysis.routes');
const { notFound, errorHandler } = require('./src/middleware/error');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.options('*', cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Simple request logger to help debug 404s or routing
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

app.use('/api/health', healthRoutes);
app.use('/api', analysisRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connect()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend API running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });

module.exports = app;
