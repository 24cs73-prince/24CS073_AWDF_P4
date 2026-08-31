/**
 * Validators Middleware
 */

/**
 * Validates that POST and PUT requests have a Content-Type of application/json.
 * Rejects requests with 415 (Unsupported Media Type) if missing or incorrect.
 */
const validateJsonHeaders = (req, res, next) => {
  if (req.method === 'POST' || req.method === 'PUT') {
    const contentType = req.headers['content-type'];
    if (!contentType || !contentType.includes('application/json')) {
      return res.status(415).json({
        error: 'Unsupported Media Type',
        message: 'Content-Type must be application/json for POST and PUT requests'
      });
    }
  }
  next();
};

/**
 * Validates that the route parameter 'id' is a valid positive integer.
 * Rejects requests with 400 (Bad Request) if format is invalid.
 */
const validateTaskId = (req, res, next) => {
  const { id } = req.params;
  const parsedId = parseInt(id, 10);
  
  // Check if it's not a number, or if it doesn't match the original string (e.g. "123a" or "abc"), or if it is <= 0
  if (isNaN(parsedId) || String(parsedId) !== id || parsedId <= 0) {
    return res.status(400).json({
      error: 'Invalid ID Format',
      message: 'Task ID must be a valid positive integer.'
    });
  }
  
  // Attach parsed ID to request object for convenience in routes
  req.taskId = parsedId;
  next();
};

module.exports = {
  validateJsonHeaders,
  validateTaskId
};
