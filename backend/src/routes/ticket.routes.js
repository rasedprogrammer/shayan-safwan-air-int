const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/ticket.controller');
const { protect, checkPermission } = require('../middleware/auth.middleware');

router.use(protect);
router.get(   '/stats', checkPermission('tickets'), ctrl.getStats);
router.route('/')
  .get(checkPermission('tickets'), ctrl.getAll)
  .post(checkPermission('tickets'), ctrl.create);
router.route('/:id')
  .get(checkPermission('tickets'),    ctrl.getOne)
  .put(checkPermission('tickets'),    ctrl.update)
  .delete(checkPermission('tickets'), ctrl.remove);

module.exports = router;
