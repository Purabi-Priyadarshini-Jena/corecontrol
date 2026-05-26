const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/mainController');
const { protect, requirePermission } = require('../middleware/auth');
router.use(protect, requirePermission('canViewReports'));
router.get('/', ctrl.getReports);
router.post('/generate', ctrl.generateReport);
module.exports = router;
