const express= require('express');
const router = express.Router();
const ctrl   = require('../controllers/auth.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.post('/register', ctrl.register);
router.post('/login',    ctrl.login);
router.get( '/me',       protect, ctrl.getMe);
router.put( '/password', protect, ctrl.updatePassword);
router.get( '/users',    protect, authorize('admin'), ctrl.getUsers);
router.put( '/users/:id',protect, authorize('admin'), ctrl.updateUser);
router.delete('/users/:id',protect,authorize('admin'), ctrl.deleteUser);

module.exports = router;
