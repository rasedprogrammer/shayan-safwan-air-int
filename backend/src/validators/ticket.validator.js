const Joi = require('joi');

exports.createTicketSchema = Joi.object({
  passengerName: Joi.string().required(),
  passport:      Joi.string().allow('','null').optional(),
  phone:         Joi.string().allow('').optional(),
  issueDate:     Joi.date().required(),
  flightDate:    Joi.date().required(),
  route:         Joi.string().required(),
  airline:       Joi.string().required(),
  pnr:           Joi.string().required(),
  fare:          Joi.number().min(0).required(),
  commission:    Joi.number().min(0).default(0),
  tax:           Joi.number().min(0).default(0),
  count:         Joi.number().min(1).default(1),
  reference:     Joi.string().required(),
  customerId:    Joi.string().allow('',null).optional(),
  status:        Joi.string().valid('issued','cancelled','refunded').default('issued'),
  paymentStatus: Joi.string().valid('paid','unpaid','partial').default('unpaid'),
  notes:         Joi.string().allow('').optional(),
});
