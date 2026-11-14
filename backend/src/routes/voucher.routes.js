const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/voucher.controller');
const { protect, checkPermission } = require('../middleware/auth.middleware');
router.use(protect, checkPermission('vouchers'));
router.get('/stats', ctrl.getStats);
router.route('/').get(ctrl.getAll).post(ctrl.create);
router.route('/:id').put(ctrl.update).delete(ctrl.remove);
module.exports = router;
