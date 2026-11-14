const mongoose = require('mongoose');

const ledgerSchema = new mongoose.Schema({
  docNo:           { type: String, unique: true, index: true },
  date:            { type: Date, required: true, default: Date.now },
  customer:        { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
  transactionType: { type: String, enum: ['debit','credit'], required: true },
  amount:          { type: Number, required: true, min: 0 },
  balance:         { type: Number, required: true },
  description:     { type: String },
  remarks:         { type: String },
  referenceType:   { type: String, enum: ['ticket','voucher','manual','adjustment','opening'] },
  referenceId:     { type: mongoose.Schema.Types.ObjectId },
  financialYear:   { type: mongoose.Schema.Types.ObjectId, ref: 'FinancialYear' },
  createdBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true, versionKey: false });

ledgerSchema.pre('save', async function(next) {
  if (this.isNew && !this.docNo) {
    const count = await this.constructor.countDocuments();
    this.docNo  = `JV-${String(count + 1).padStart(8,'0')}`;
  }
  next();
});

ledgerSchema.index({ date: -1 });
ledgerSchema.index({ transactionType: 1 });

module.exports = mongoose.model('Ledger', ledgerSchema);
