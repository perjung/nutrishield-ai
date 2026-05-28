const express = require('express');
const dataRoutes = require('./routes/dataRoutes');
const analyzeRoutes = require('./routes/analyzeRoutes');

const app = express();

// Standard Request Parsing Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Lightweight Request Logger Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Root Health Check Route
app.get('/', (req, res) => {
  return res.status(200).json({ message: "NutriShield AI Backend is running" });
});

// Route Namespace Bindings
app.use('/api/data', dataRoutes);
app.use('/api/analyze', analyzeRoutes);

// 404 Handling Middleware
app.use((req, res, next) => {
  return res.status(404).json({ error: 'Endpoint Not Found' });
});

// Global Server Error Boundary
app.use((err, req, res, next) => {
  console.error('Unhandled internal exception caught:', err);
  return res.status(500).json({ error: err.message || 'Internal Server Error' });
});

module.exports = app;
