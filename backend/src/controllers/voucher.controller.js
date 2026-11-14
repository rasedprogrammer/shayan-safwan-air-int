const Voucher      = require('../models/Voucher.model');
const FinancialYear= require('../models/FinancialYear.model');
const ApiResponse  = require('../utils/ApiResponse');
const ApiError     = require('../utils/ApiError');
const { buildDateFilter, paginateQuery } = require('../utils/helpers');

exports.getAll = async (req, res, next) => {
  try {
    const { page=1, limit=50, voucherType, status, startDate, endDate } = req.query;
    const query = buildDateFilter('date', startDate, endDate);
    if (voucherType) query.voucherType = voucherType;
    if (status)      query.status      = status;

    const { skip } = paginateQuery(query, page, limit);
    const [vouchers, total] = await Promise.all([
      Voucher.find(query).populate('createdBy','name').populate('approvedBy','name').sort({ date: -1 }).skip(skip).limit(+limit),
      Voucher.countDocuments(query),
    ]);
    ApiResponse.paginated(res, vouchers, total, page, limit);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const activeYear = await FinancialYear.findOne({ isActive: true });
    const voucher    = await Voucher.create({ ...req.body, amount: +req.body.amount, status: 'approved', financialYear: activeYear?._id, createdBy: req.user._id, approvedBy: req.user._id });
    ApiResponse.created(res, voucher, 'Voucher created');
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const voucher = await Voucher.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!voucher) return next(ApiError.notFound('Voucher not found'));
    ApiResponse.success(res, voucher, 'Voucher updated');
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const v = await Voucher.findById(req.params.id);
    if (!v) return next(ApiError.notFound('Voucher not found'));
    v.status = 'cancelled'; await v.save();
    ApiResponse.success(res, null, 'Voucher cancelled');
  } catch (err) { next(err); }
};

exports.getStats = async (req, res, next) => {
  try {
    const stats = await Voucher.aggregate([
      { $group: { _id: '$voucherType', count: { $sum: 1 }, total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]);
    ApiResponse.success(res, stats);
  } catch (err) { next(err); }
};
