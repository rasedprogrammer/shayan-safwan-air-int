const express = require('express');
const router  = express.Router();

router.use('/auth',           require('./auth.routes'));
router.use('/tickets',        require('./ticket.routes'));
router.use('/customers',      require('./customer.routes'));
router.use('/ledgers',        require('./ledger.routes'));
router.use('/vouchers',       require('./voucher.routes'));
router.use('/reports',        require('./report.routes'));
router.use('/financial-years',require('./financialYear.routes'));

module.exports = router;
