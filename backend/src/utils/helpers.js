const crypto = require('crypto');

exports.generateCode = (prefix, count) =>
  `${prefix}${String(count + 1001).padStart(4,'0')}`;

exports.generateDocNo = (prefix, count) =>
  `${prefix}-${String(count + 1).padStart(8,'0')}`;

exports.calcTicketTotal = (fare, tax = 0, commission = 0) =>
  Number(fare) + Number(tax) - Number(commission);

exports.paginateQuery = (query, page = 1, limit = 50) => ({
  skip:  (page - 1) * limit,
  limit: +limit,
});

exports.buildSearchQuery = (search, fields) => {
  if (!search) return {};
  return { $or: fields.map(f => ({ [f]: { $regex: search, $options: 'i' } })) };
};


exports.buildDateFilter = (field, from, to) => {
  if (!from && !to) return {};

  const filter = {};

  if (from) {
    filter.$gte = new Date(from);
  }

  if (to) {
    const endDate = new Date(to);
    endDate.setHours(23, 59, 59, 999);
    filter.$lte = endDate;
  }

  return { [field]: filter };
};

exports.randomString = (len = 8) =>
  crypto.randomBytes(len).toString('hex').toUpperCase();
