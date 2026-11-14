const Ticket      = require('../models/Ticket.model');
const Ledger      = require('../models/Ledger.model');
const Customer    = require('../models/Customer.model');
const Voucher     = require('../models/Voucher.model');
const ApiResponse = require('../utils/ApiResponse');
const { buildDateFilter } = require('../utils/helpers');

exports.dailySales = async (req, res, next) => {
  try {
    const date  = req.query.date || new Date().toISOString().split('T')[0];
    const start = new Date(date); start.setHours(0,0,0,0);
    const end   = new Date(date); end.setHours(23,59,59,999);
    const [tickets, summary] = await Promise.all([
      Ticket.find({ issueDate: { $gte: start, $lte: end } }).populate('customer','name accountCode'),
      Ticket.aggregate([{ $match: { issueDate: { $gte: start, $lte: end } } }, { $group: { _id: null, total: { $sum: 1 }, revenue: { $sum: '$totalAmount' }, commission: { $sum: '$commission' } } }]),
    ]);
    ApiResponse.success(res, { date, summary: summary[0] || {}, tickets });
  } catch (err) { next(err); }
};

exports.ledgerSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const match = buildDateFilter('date', startDate, endDate);
    const summary = await Ledger.aggregate([
      { $match: match },
      { $lookup: { from: 'customers', localField: 'customer', foreignField: '_id', as: 'c' } },
      { $unwind: '$c' },
      { $group: { _id: '$customer', customerName: { $first: '$c.name' }, accountCode: { $first: '$c.accountCode' }, totalDebit: { $sum: { $cond: [{ $eq: ['$transactionType','debit'] },'$amount',0] } }, totalCredit: { $sum: { $cond: [{ $eq: ['$transactionType','credit'] },'$amount',0] } }, balance: { $last: '$balance' } } },
      { $sort: { balance: -1 } },
    ]);
    ApiResponse.success(res, summary);
  } catch (err) { next(err); }
};

exports.incomeStatement = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const matchT = buildDateFilter('issueDate', startDate, endDate);
    const matchV = buildDateFilter('date', startDate, endDate);
    const [rev, exp] = await Promise.all([
      Ticket.aggregate([{ $match: { ...matchT, status: 'issued' } }, { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' }, totalCommission: { $sum: '$commission' }, totalTax: { $sum: '$tax' } } }]),
      Voucher.aggregate([{ $match: { ...matchV, voucherType: { $in: ['cash_payment','bank_payment'] }, status: 'approved' } }, { $group: { _id: null, totalExpenses: { $sum: '$amount' } } }]),
    ]);
    const revenue  = rev[0] || { totalRevenue: 0, totalCommission: 0 };
    const expenses = exp[0] || { totalExpenses: 0 };
    ApiResponse.success(res, { revenue, expenses, netIncome: revenue.totalRevenue - expenses.totalExpenses });
  } catch (err) { next(err); }
};

exports.customerOutstanding = async (req, res, next) => {
  try {
    const customers = await Customer.find({ currentBalance: { $gt: 0 } }).sort({ currentBalance: -1 });
    const total     = customers.reduce((s, c) => s + c.currentBalance, 0);
    ApiResponse.success(res, { customers, totalOutstanding: total, count: customers.length });
  } catch (err) { next(err); }
};

exports.trialBalance = async (req, res, next) => {
  try {
    const [debit, credit] = await Promise.all([
      Ledger.aggregate([{ $match: { transactionType: 'debit' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Ledger.aggregate([{ $match: { transactionType: 'credit' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);
    ApiResponse.success(res, { totalDebit: debit[0]?.total || 0, totalCredit: credit[0]?.total || 0, difference: (debit[0]?.total || 0) - (credit[0]?.total || 0) });
  } catch (err) { next(err); }
};
