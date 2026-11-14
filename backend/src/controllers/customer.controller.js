const Customer    = require('../models/Customer.model');
const Ledger      = require('../models/Ledger.model');
const ApiResponse = require('../utils/ApiResponse');
const ApiError    = require('../utils/ApiError');
const { buildSearchQuery, paginateQuery } = require('../utils/helpers');

exports.getAll = async (req, res, next) => {
  try {
    const { page=1, limit=50, search, customerType, isActive } = req.query;
    const query = buildSearchQuery(search, ['name','accountCode','phone','email']);
    if (customerType) query.customerType = customerType;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const { skip } = paginateQuery(query, page, limit);
    const [customers, total] = await Promise.all([
      Customer.find(query).sort({ createdAt: -1 }).skip(skip).limit(+limit),
      Customer.countDocuments(query),
    ]);
    ApiResponse.paginated(res, customers, total, page, limit);
  } catch (err) { next(err); }
};

exports.getOne = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id).populate('createdBy','name');
    if (!customer) return next(ApiError.notFound('Customer not found'));
    const ledgers = await Ledger.find({ customer: req.params.id }).sort({ date: -1 }).limit(100);
    ApiResponse.success(res, { customer, ledgers });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, phone, email, address, openingBalance=0, customerType='individual', notes } = req.body;
    const customer = await Customer.create({ name, phone, email, address, openingBalance, currentBalance: +openingBalance, customerType, notes, createdBy: req.user._id });

    if (openingBalance !== 0) {
      await Ledger.create({ date: new Date(), customer: customer._id, transactionType: +openingBalance > 0 ? 'debit' : 'credit', amount: Math.abs(+openingBalance), balance: +openingBalance, description: 'Opening Balance', referenceType: 'opening', createdBy: req.user._id });
    }
    ApiResponse.created(res, customer, 'Customer created');
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!customer) return next(ApiError.notFound('Customer not found'));
    ApiResponse.success(res, customer, 'Customer updated');
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return next(ApiError.notFound('Customer not found'));
    ApiResponse.success(res, null, 'Customer deleted');
  } catch (err) { next(err); }
};

exports.getStats = async (req, res, next) => {
  try {
    const [total, byType, outstanding] = await Promise.all([
      Customer.countDocuments(),
      Customer.aggregate([{ $group: { _id: '$customerType', count: { $sum: 1 }, totalBalance: { $sum: '$currentBalance' } } }]),
      Customer.aggregate([{ $group: { _id: null, totalOutstanding: { $sum: '$currentBalance' } } }]),
    ]);
    ApiResponse.success(res, { total, byType, outstanding: outstanding[0]?.totalOutstanding || 0 });
  } catch (err) { next(err); }
};
