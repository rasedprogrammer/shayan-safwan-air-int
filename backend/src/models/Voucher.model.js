const mongoose = require('mongoose');
const { VOUCHER_TYPES } = require('../config/constants');

const voucherSchema = new mongoose.Schema({
  voucherNo:    { type: String, unique: true, index: true },
  date:         { type: Date, required: true, default: Date.now },
  voucherType:  { type: String, enum: VOUCHER_TYPES, required: true },
  accountFrom:  { type: String, required: true },
  accountTo:    { type: String, required: true },
  amount:       { type: Number, required: true, min: 0 },
  paymentMode:  { type: String, enum: ['cash','bank_transfer','cheque','mobile_banking'], default: 'cash' },
  chequeNo:     { type: String },
  chequeDate:   { type: Date },
  bankName:     { type: String },
  remarks:      { type: String },
  attachments:  [{ type: String }],
  status:       { type: String, enum: ['pending','approved','cancelled'], default: 'approved' },
  approvedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  financialYear:{ type: mongoose.Schema.Types.ObjectId, ref: 'FinancialYear' },
  createdBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true, versionKey: false });

voucherSchema.pre('save', async function(next) {
  if (this.isNew && !this.voucherNo) {
    const prefixMap = { cash_payment:'CPV', cash_receipt:'CRV', bank_payment:'BPV', bank_receipt:'BRV' };
    const prefix    = prefixMap[this.voucherType] || 'VCH';
    const count     = await this.constructor.countDocuments({ voucherType: this.voucherType });
    this.voucherNo  = `${prefix}-${String(count + 1).padStart(8,'0')}`;
  }
  next();
});

voucherSchema.index({ date: -1 });
voucherSchema.index({ voucherType: 1, status: 1 });

module.exports = mongoose.model('Voucher', voucherSchema);
