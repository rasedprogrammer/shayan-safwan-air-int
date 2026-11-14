const jwt        = require('jsonwebtoken');
const User       = require('../models/User.model');
const ApiResponse= require('../utils/ApiResponse');
const ApiError   = require('../utils/ApiError');
const { JWT_SECRET, JWT_EXPIRE, ROLES, PERMISSIONS } = require('../config/constants');

const signToken = (id) =>
  jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRE });

/**
 * @desc  Register user
 * @route POST /api/v1/auth/register
 * @access Public
 */
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (await User.findOne({ email }))
      return next(ApiError.conflict('Email already registered'));

    const user = await User.create({ name, email, password, role: role || ROLES.STAFF });
    const token = signToken(user._id);

    ApiResponse.created(res, { user, token }, 'User registered successfully');
  } catch (err) { next(err); }
};

/**
 * @desc  Login user
 * @route POST /api/v1/auth/login
 * @access Public
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password)))
      return next(ApiError.unauthorized('Invalid credentials'));

    if (!user.isActive)
      return next(ApiError.forbidden('Account is inactive'));

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signToken(user._id);
    ApiResponse.success(res, { user, token }, 'Login successful');
  } catch (err) { next(err); }
};

/**
 * @desc  Get current user
 * @route GET /api/v1/auth/me
 * @access Private
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    ApiResponse.success(res, user);
  } catch (err) { next(err); }
};

/**
 * @desc  Get all users
 * @route GET /api/v1/auth/users
 * @access Admin
 */
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    ApiResponse.success(res, users, 'Users fetched', 200);
  } catch (err) { next(err); }
};

/**
 * @desc  Update user
 * @route PUT /api/v1/auth/users/:id
 * @access Admin
 */
exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!user) return next(ApiError.notFound('User not found'));
    ApiResponse.success(res, user, 'User updated');
  } catch (err) { next(err); }
};

/**
 * @desc  Delete user
 * @route DELETE /api/v1/auth/users/:id
 * @access Admin
 */
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return next(ApiError.notFound('User not found'));
    ApiResponse.success(res, null, 'User deleted');
  } catch (err) { next(err); }
};

/**
 * @desc  Update password
 * @route PUT /api/v1/auth/password
 * @access Private
 */
exports.updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword)))
      return next(ApiError.unauthorized('Current password is incorrect'));
    user.password = newPassword;
    await user.save();
    ApiResponse.success(res, null, 'Password updated successfully');
  } catch (err) { next(err); }
};
