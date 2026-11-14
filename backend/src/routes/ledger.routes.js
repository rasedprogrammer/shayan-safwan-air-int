const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/ledger.controller');
const { protect, checkPermission } = require('../middleware/auth.middleware');
router.use(protect, checkPermission('ledgers'));
router.get('/customer/:customerId', ctrl.getByCustomer);
router.route('/').get(ctrl.getAll).post(ctrl.create);
router.delete('/:id', ctrl.remove);
module.exports = router;
