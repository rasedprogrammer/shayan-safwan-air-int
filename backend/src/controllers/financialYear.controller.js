const FinancialYear= require('../models/FinancialYear.model');
const Ticket       = require('../models/Ticket.model');
const Voucher      = require('../models/Voucher.model');
const ApiResponse  = require('../utils/ApiResponse');
const ApiError     = require('../utils/ApiError');

exports.getAll   = async (req, res, next) => { try { const list = await FinancialYear.find().sort({ startDate: -1 }).populate('createdBy','name'); ApiResponse.success(res, list); } catch(e){ next(e); } };
exports.getActive= async (req, res, next) => { try { const fy = await FinancialYear.findOne({ isActive: true }); if(!fy) return next(ApiError.notFound('No active financial year')); ApiResponse.success(res, fy); } catch(e){ next(e); } };

exports.create = async (req, res, next) => {
  try {
    const fy = await FinancialYear.create({ ...req.body, createdBy: req.user._id });
    ApiResponse.created(res, fy, 'Financial year created');
  } catch(e){ next(e); }
};

exports.activate = async (req, res, next) => {
  try {
    const fy = await FinancialYear.findById(req.params.id);
    if (!fy)         return next(ApiError.notFound('Not found'));
    if (fy.isClosed) return next(ApiError.badRequest('Cannot activate a closed year'));
    await FinancialYear.updateMany({}, { isActive: false });
    fy.isActive = true; await fy.save();
    ApiResponse.success(res, fy, 'Activated');
  } catch(e){ next(e); }
};

exports.close = async (req, res, next) => {
  try {
    const fy = await FinancialYear.findById(req.params.id);
    if (!fy || fy.isClosed) return next(ApiError.badRequest('Already closed or not found'));
    const [rev, exp] = await Promise.all([
      Ticket.aggregate([{ $match: { financialYear: fy._id, status:'issued' } }, { $group: { _id:null, total:{ $sum:'$totalAmount' } } }]),
      Voucher.aggregate([{ $match: { financialYear: fy._id, voucherType:{ $in:['cash_payment','bank_payment'] }, status:'approved' } }, { $group: { _id:null, total:{ $sum:'$amount' } } }]),
    ]);
    fy.isClosed=true; fy.isActive=false; fy.closedAt=new Date(); fy.closedBy=req.user._id;
    fy.totalRevenue=rev[0]?.total||0; fy.totalExpenses=exp[0]?.total||0;
    fy.closingBalance=fy.totalRevenue-fy.totalExpenses;
    await fy.save();
    ApiResponse.success(res, fy, 'Financial year closed');
  } catch(e){ next(e); }
};
