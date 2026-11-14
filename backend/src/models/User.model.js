const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const { BCRYPT_ROUNDS, ROLES, PERMISSIONS } = require('../config/constants');

const userSchema = new mongoose.Schema({
  name:        { type: String, required: [true,'Name required'], trim: true, maxlength: 100 },
  email:       { type: String, required: [true,'Email required'], unique: true, lowercase: true, trim: true },
  password:    { type: String, required: [true,'Password required'], minlength: 6, select: false },
  role:        { type: String, enum: Object.values(ROLES), default: ROLES.STAFF },
  permissions: [{ type: String, enum: PERMISSIONS }],
  isActive:    { type: Boolean, default: true },
  lastLogin:   { type: Date },
  avatar:      { type: String },
  phone:       { type: String },
}, { timestamps: true, versionKey: false });

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, BCRYPT_ROUNDS);
  next();
});

// Instance methods
userSchema.methods.comparePassword = async function(candidate) {
  return bcrypt.compare(candidate, this.password);
};
userSchema.methods.hasPermission = function(perm) {
  return this.role === 'admin' || this.permissions.includes(perm);
};
userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
