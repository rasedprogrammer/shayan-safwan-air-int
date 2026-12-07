const ApiError = require('../utils/ApiError');

const errorHandler = (err, req, res, next) => {
  let error = { ...err, message: err.message };

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || err.keyPattern || {})[0];

    if (field === 'ticketNumber') {
    error = ApiError.conflict(`${field} already exists`);
    } else {
      error = ApiError.conflict(`${field || 'Value'} already exists`);
    }
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    error = ApiError.badRequest('Validation failed', messages);
  }

  // JWT error
  if (err.name === 'JsonWebTokenError')  error = ApiError.unauthorized('Invalid token');
  if (err.name === 'TokenExpiredError')  error = ApiError.unauthorized('Token expired');
  if (err.name === 'CastError')          error = ApiError.notFound('Resource not found');

  res.status(error.statusCode || 500).json({
    success:   false,
    message:   error.message || 'Internal Server Error',
    errors:    error.errors  || [],
    timestamp: new Date().toISOString(),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

const notFound = (req, res, next) => {
  next(ApiError.notFound(`Route ${req.originalUrl} not found`));
};

module.exports = { errorHandler, notFound };
