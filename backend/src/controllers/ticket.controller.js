const Ticket       = require('../models/Ticket.model');
const Customer     = require('../models/Customer.model');
const Ledger       = require('../models/Ledger.model');
const FinancialYear= require('../models/FinancialYear.model');
const ApiResponse  = require('../utils/ApiResponse');
const ApiError     = require('../utils/ApiError');
const { calcTicketTotal, buildSearchQuery, buildDateFilter, paginateQuery } = require('../utils/helpers');

/**
 * @desc  Get all tickets with pagination, search, filters
 * @route GET /api/v1/tickets
 */
exports.getAll = async (req, res, next) => {
  try {
    const { page=1, limit=50, search, startDate, endDate, airline, status, paymentStatus, customer } = req.query;

    const query = {
      ...buildSearchQuery(search, ['passenger.name','pnr','reference','route','ticketNumber']),
      ...buildDateFilter('issueDate', startDate, endDate),
    };
    if (airline)       query.airline       = airline.toUpperCase();
    if (status)        query.status        = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (customer)      query.customer      = customer;

    const { skip } = paginateQuery(query, page, limit);
    const [tickets, total] = await Promise.all([
      Ticket.find(query).populate('customer','name accountCode').populate('createdBy','name').sort({ ticketNumber: -1 }).skip(skip).limit(+limit),
      Ticket.countDocuments(query),
    ]);

    ApiResponse.paginated(res, tickets, total, page, limit);
  } catch (err) { next(err); }
};

/**
 * @desc  Get single ticket
 * @route GET /api/v1/tickets/:id
 */
exports.getOne = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id).populate('customer').populate('createdBy','name email');
    if (!ticket) return next(ApiError.notFound('Ticket not found'));
    ApiResponse.success(res, ticket);
  } catch (err) { next(err); }
};

/**
 * @desc  Create ticket + auto ledger entry
 * @route POST /api/v1/tickets
 */
exports.create = async (req, res, next) => {
  try {
    const { passengerName, passport, phone, issueDate, flightDate, route, airline, pnr, fare, commission=0, tax=0, count=1, reference, customerId, status, paymentStatus, notes } = req.body;

    const totalAmount  = calcTicketTotal(fare, tax, commission);
    const activeYear   = await FinancialYear.findOne({ isActive: true });

    const ticket = await Ticket.create({
      passenger:     { name: passengerName, passport, phone },
      issueDate, flightDate, route, airline, pnr, fare, commission, tax, totalAmount, count, reference,
      customer:      customerId || null,
      status:        status || 'issued',
      paymentStatus: paymentStatus || 'unpaid',
      notes,
      financialYear: activeYear?._id,
      createdBy:     req.user._id,
    });

    // Auto-create ledger entry if customer linked
    if (customerId) {
      const cust   = await Customer.findById(customerId);
      if (cust) {
        const newBal = cust.currentBalance + totalAmount;
        await Ledger.create({
          date: issueDate, customer: customerId, transactionType: 'debit',
          amount: totalAmount, balance: newBal,
          description: `Ticket: ${passengerName} - ${route} | PNR: ${pnr}`,
          remarks: 'Auto Invoice', referenceType: 'ticket', referenceId: ticket._id,
          financialYear: activeYear?._id, createdBy: req.user._id,
        });
        await Customer.findByIdAndUpdate(customerId, { $inc: { currentBalance: totalAmount } });
      }
    }

    const populated = await ticket.populate('customer','name accountCode');
    ApiResponse.created(res, populated, 'Ticket created successfully');
  } catch (err) { next(err); }
};

/**
 * @desc  Update ticket
 * @route PUT /api/v1/tickets/:id
 */
exports.update = async (req, res, next) => {
  try {
    const ticket = await Ticket.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('customer','name accountCode');
    if (!ticket) return next(ApiError.notFound('Ticket not found'));
    ApiResponse.success(res, ticket, 'Ticket updated');
  } catch (err) { next(err); }
};

/**
 * @desc  Delete (cancel) ticket
 * @route DELETE /api/v1/tickets/:id
 */
exports.remove = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return next(ApiError.notFound('Ticket not found'));
    ticket.status = 'cancelled';
    await ticket.save();
    ApiResponse.success(res, null, 'Ticket cancelled successfully');
  } catch (err) { next(err); }
};

/**
 * @desc  Get ticket statistics
 * @route GET /api/v1/tickets/stats
 */
exports.getStats = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const match = buildDateFilter('issueDate', startDate, endDate);

    const [summary, airlineBreakdown, routeBreakdown, refBreakdown] = await Promise.all([
      Ticket.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: 1 }, revenue: { $sum: '$totalAmount' }, commission: { $sum: '$commission' }, issued: { $sum: { $cond: [{ $eq: ['$status','issued'] }, 1, 0] } }, cancelled: { $sum: { $cond: [{ $eq: ['$status','cancelled'] }, 1, 0] } } } }]),
      Ticket.aggregate([{ $match: match }, { $group: { _id: '$airline', count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } }, { $sort: { revenue: -1 } }]),
      Ticket.aggregate([{ $match: match }, { $group: { _id: '$route',   count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } }, { $sort: { count:   -1 } }, { $limit: 10 }]),
      Ticket.aggregate([{ $match: match }, { $group: { _id: '$reference', count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } }, { $sort: { revenue: -1 } }]),
    ]);

    ApiResponse.success(res, { summary: summary[0] || {}, airlineBreakdown, routeBreakdown, refBreakdown });
  } catch (err) { next(err); }
};
