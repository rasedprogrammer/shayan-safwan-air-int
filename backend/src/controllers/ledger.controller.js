const Ledger       = require('../models/Ledger.model');
const Customer     = require('../models/Customer.model');
const FinancialYear= require('../models/FinancialYear.model');
const ApiResponse  = require('../utils/ApiResponse');
const ApiError     = require('../utils/ApiError');
const { buildSearchQuery, buildDateFilter, paginateQuery } = require('../utils/helpers');

exports.getAll = async (req, res, next) => {
  try {
    const { page=1, limit=100, search, startDate, endDate, transactionType, customer } = req.query;
    const query = { ...buildDateFilter('date', startDate, endDate), ...buildSearchQuery(search, ['description','docNo']) };
    if (transactionType) query.transactionType = transactionType;
    if (customer)        query.customer        = customer;

    const { skip } = paginateQuery(query, page, limit);
    const [ledgers, total] = await Promise.all([
      Ledger.find(query).populate('customer','name accountCode').populate('createdBy','name').sort({ docNo: -1, _id: -1 }).skip(skip).limit(+limit),
      Ledger.countDocuments(query),
    ]);
    ApiResponse.paginated(res, ledgers, total, page, limit);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { date, customerId, transactionType, amount, description, remarks } = req.body;
    const cust = await Customer.findById(customerId);
    if (!cust) return next(ApiError.notFound('Customer not found'));

    const newBal   = transactionType === 'debit' ? cust.currentBalance + +amount : cust.currentBalance - +amount;
    const activeYear = await FinancialYear.findOne({ isActive: true });

    const ledger = await Ledger.create({ date, customer: customerId, transactionType, amount: +amount, balance: newBal, description, remarks, referenceType: 'manual', financialYear: activeYear?._id, createdBy: req.user._id });
    await Customer.findByIdAndUpdate(customerId, { $set: { currentBalance: newBal } });

    const populated = await ledger.populate('customer','name accountCode');
    ApiResponse.created(res, populated, 'Ledger entry created');
  } catch (err) { next(err); }
};


exports.getByCustomer = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const customerId = req.params.customerId;

    const customer = await Customer.findById(customerId);

    if (!customer) {
      return next(ApiError.notFound('Customer not found'));
    }

    // Calculate previous balance before start date
    let previousBalance = 0;

    if (startDate) {
      const previousLedgers = await Ledger.find({
        customer: customerId,
        date: { $lt: new Date(startDate) },
      }).select('transactionType amount');

      previousBalance = previousLedgers.reduce((balance, ledger) => {
        return ledger.transactionType === 'debit'
          ? balance + ledger.amount
          : balance - ledger.amount;
      }, 0);
    }

    // Get filtered ledger entries
    const query = {
      customer: customerId,
      ...buildDateFilter('date', startDate, endDate),
    };

    const ledgers = await Ledger.find(query).sort({ date: 1, _id: 1 });

    ApiResponse.success(res, {
      customer,
      ledgers,
      previousBalance,
      currentBalance: customer.currentBalance,
    });

  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const ledger = await Ledger.findByIdAndDelete(req.params.id);
    if (!ledger) return next(ApiError.notFound('Ledger entry not found'));
    ApiResponse.success(res, null, 'Entry deleted');
  } catch (err) { next(err); }
};
