/**
 * Error Handling Middlewares
 */

/**
 * Catch-all handler for undefined routes (404 Not Found)
 */
const routeNotFoundHandler = (req, res, next) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.originalUrl || req.url}. This route is undefined.`
  });
};

/**
 * Global centralized error handler (must be defined with 4 arguments)
 */
const globalErrorHandler = (err, req, res, next) => {
  // Log the stack trace on the server for debugging
  console.error('--- Server Error ---');
  console.error(err.stack || err);
  console.error('--------------------');

  // Return a generic, safe response to the client
  // Ensure we don't leak implementation details or raw stack traces
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    error: err.name || 'Internal Server Error',
    message: err.message || 'An unexpected error occurred on the server.'
  });
};

module.exports = {
  routeNotFoundHandler,
  globalErrorHandler
};
