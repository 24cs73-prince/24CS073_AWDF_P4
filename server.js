const express = require('express');
const path = require('path');
const logger = require('./middlewares/logger');
const { validateJsonHeaders } = require('./middlewares/validators');
const taskRoutes = require('./routes/tasks');
const { routeNotFoundHandler, globalErrorHandler } = require('./middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Serve static client-side frontend files (HTML/CSS/JS)
app.use(express.static(path.join(__dirname, 'public')));

// 2. Parse JSON bodies
app.use(express.json());

// 3. Global Request Logging middleware
app.use(logger);

// 4. Global Content-Type validator for POST and PUT requests
app.use(validateJsonHeaders);

// 5. Task CRUD Routes
app.use('/api/tasks', taskRoutes);

// 6. Test/Debug Endpoint to verify global error handler triggers
app.get('/api/debug/error', (req, res, next) => {
  const testError = new Error('This is a simulated internal server error.');
  testError.status = 500;
  testError.name = 'SimulatedError';
  next(testError);
});

// 7. 404 Handler for undefined routes (Must be placed after all active routes)
app.use(routeNotFoundHandler);

// 8. Global Error Handling Middleware (Must be the last middleware in the chain)
app.use(globalErrorHandler);

// Start the server
app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`🚀 Task Manager API Server Running!`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`========================================\n`);
});
