const mongoose = require('mongoose');
const { TICKET_STATUS, PAYMENT_STATUS } = require('../config/constants');

const ticketSchema = new mongoose.Schema({
  ticketNumber:  { type: String, unique: true, index: true },
  passenger: {
    name:     { type: String, required: [true,'Passenger name required'] },
    passport: { type: String },
    phone:    { type: String },
  },
  issueDate:     { type: Date, required: true, default: Date.now },
  flightDate:    { type: Date, required: true },
  route:         { type: String, required: true, uppercase: true },
  airline:       { type: String, required: true, uppercase: true },
  pnr:           { type: String, required: true, uppercase: true },
  fare:          { type: Number, required: true, min: 0 },
  commission:    { type: Number, default: 0, min: 0 },
  tax:           { type: Number, default: 0, min: 0 },
  totalAmount:   { type: Number, required: true, min: 0 },
  count:         { type: Number, default: 1, min: 1 },
  reference:     { type: String, required: true },
  customer:      { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  status:        { type: String, enum: TICKET_STATUS, default: 'issued' },
  paymentStatus: { type: String, enum: PAYMENT_STATUS, default: 'unpaid' },
  financialYear: { type: mongoose.Schema.Types.ObjectId, ref: 'FinancialYear' },
  createdBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes:         { type: String },
}, { timestamps: true, versionKey: false });

// Auto ticket number
ticketSchema.pre('save', async function(next) {
  if (this.isNew && !this.ticketNumber) {
    const count = await this.constructor.countDocuments();
    const year  = new Date().getFullYear();
    this.ticketNumber = `TKT${year}${String(count + 1).padStart(6,'0')}`;
  }
  next();
});

// Indexes for performance
ticketSchema.index({ 'passenger.name': 'text', pnr: 'text', route: 'text', reference: 'text' });
ticketSchema.index({ issueDate: -1 });
ticketSchema.index({ airline: 1 });
ticketSchema.index({ status: 1 });
ticketSchema.index({ customer: 1 });

module.exports = mongoose.model('Ticket', ticketSchema);
