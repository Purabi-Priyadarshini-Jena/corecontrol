const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/mainController');
const { protect, restrictTo } = require('../middleware/auth');
router.use(protect);
router.get('/', restrictTo('admin', 'superadmin', 'manager'), ctrl.getUsers);
router.put('/:id', restrictTo('admin', 'superadmin'), ctrl.updateUser);
router.get('/:id/performance', ctrl.getUserPerformance);
module.exports = router;
