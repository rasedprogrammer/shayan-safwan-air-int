module.exports = {
  PORT:         process.env.PORT         || 5000,
  MONGODB_URI:  process.env.MONGODB_URI  || 'mongodb://localhost:27017/shayansafwanairinternational',
  JWT_SECRET:   process.env.JWT_SECRET   || 'shayansafwanairinternational-super-secret-64-char-key-change-in-production',
  JWT_EXPIRE:   process.env.JWT_EXPIRE   || '30d',
  NODE_ENV:     process.env.NODE_ENV     || 'development',
  BCRYPT_ROUNDS: 10,
  ROLES: {
    ADMIN:         'admin',
    SALES_MANAGER: 'sales_manager',
    ACCOUNTANT:    'accountant',
    STAFF:         'staff',
  },
  PERMISSIONS: ['tickets','customers','ledgers','vouchers','reports','settings'],
  TICKET_STATUS:  ['issued','cancelled','refunded'],
  PAYMENT_STATUS: ['paid','unpaid','partial'],
  VOUCHER_TYPES:  ['cash_payment','cash_receipt','bank_payment','bank_receipt'],
  CUSTOMER_TYPES: ['individual','corporate','agent'],
};
