const mongoose = require('mongoose');
const { CUSTOMER_TYPES } = require('../config/constants');

const customerSchema = new mongoose.Schema({
  accountCode:    { type: String, unique: true, index: true },
  name:           { type: String, required: [true,'Name required'], trim: true },
  phone:          { type: String, required: [true,'Phone required'] },
  email:          { type: String, lowercase: true, trim: true },
  address:        { type: String },
  openingBalance: { type: Number, default: 0 },
  currentBalance: { type: Number, default: 0 },
  customerType:   { type: String, enum: CUSTOMER_TYPES, default: 'individual' },
  isActive:       { type: Boolean, default: true },
  notes:          { type: String },
  createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true, versionKey: false });

// Auto-generate account code
customerSchema.pre('save', async function(next) {
  if (this.isNew && !this.accountCode) {
    const count = await this.constructor.countDocuments();
    this.accountCode = `KTI${String(count + 1001).padStart(4,'0')}`;
  }
  next();
});

// Indexes
customerSchema.index({ name: 'text', accountCode: 'text', phone: 'text' });
customerSchema.index({ customerType: 1 });
customerSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Customer', customerSchema);
