/**
 * 404 Not Found Middleware
 */
export const notFoundHandler = (req, res, next) => {
  const error = new Error(`Resource not found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Centralized Error Handling Middleware
 */
export const errorHandler = (err, req, res, next) => {
  const duplicateEmail = err.code === 11000 && (err.keyPattern?.email || err.keyValue?.email);
  const statusCode = duplicateEmail ? 409 : (err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode));

  res.status(statusCode).json({
    success: false,
    message: duplicateEmail ? 'Email is already registered.' : (err.message || 'Internal Server Error'),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
