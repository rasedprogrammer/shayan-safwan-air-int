const jwt      = require('jsonwebtoken');
const User     = require('../models/User.model');
const ApiError = require('../utils/ApiError');
const { JWT_SECRET } = require('../config/constants');

exports.protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer'))
      token = req.headers.authorization.split(' ')[1];
    if (!token) return next(ApiError.unauthorized('Access token required'));

    const decoded = jwt.verify(token, JWT_SECRET);
    const user    = await User.findById(decoded.id);
    if (!user || !user.isActive) return next(ApiError.unauthorized('User not found or inactive'));

    req.user = user;
    next();
  } catch (err) {
    next(ApiError.unauthorized('Invalid or expired token'));
  }
};

exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return next(ApiError.forbidden(`Role '${req.user.role}' not authorized`));
  next();
};

exports.checkPermission = (perm) => (req, res, next) => {
  if (req.user.role === 'admin') return next();
  if (!req.user.hasPermission(perm))
    return next(ApiError.forbidden(`Permission denied: ${perm}`));
  next();
};
