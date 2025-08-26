/**
 * Wrapper function to handle async errors in express routes
 * @param {Function} fn - Async function to wrap
 * @returns {Function} - Express middleware function
 */
const handleAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch((error) => {
      console.error('Route error:', error);
      
      // Handle custom status codes
      const status = error.status || 500;
      
      res.status(status).json({
        error: error.message || 'Internal server error',
        message: process.env.NODE_ENV === 'production' 
          ? 'Something went wrong!' 
          : error.message,
        ...(process.env.NODE_ENV !== 'production' && { stack: error.stack })
      });
    });
  };
};

module.exports = {
  handleAsync
};