const ApiError = require('../utils/ApiError');

exports.validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const messages = error.details.map(d => d.message);
    return next(ApiError.badRequest('Validation failed', messages));
  }
  next();
};
