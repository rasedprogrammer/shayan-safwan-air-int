const mongoose = require('mongoose');

const financialYearSchema = new mongoose.Schema({
  name:           { type: String, required: true, unique: true },
  startDate:      { type: Date, required: true },
  endDate:        { type: Date, required: true },
  isActive:       { type: Boolean, default: false },
  isClosed:       { type: Boolean, default: false },
  closingBalance: { type: Number, default: 0 },
  totalRevenue:   { type: Number, default: 0 },
  totalExpenses:  { type: Number, default: 0 },
  closedAt:       { type: Date },
  closedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true, versionKey: false });

// Only one active FY at a time
financialYearSchema.pre('save', async function(next) {
  if (this.isActive && this.isModified('isActive')) {
    await this.constructor.updateMany({ _id: { $ne: this._id } }, { isActive: false });
  }
  next();
});

module.exports = mongoose.model('FinancialYear', financialYearSchema);
