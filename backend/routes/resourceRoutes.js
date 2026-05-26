// resourceRoutes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/mainController');
const { protect, restrictTo, requirePermission } = require('../middleware/auth');

router.use(protect);

router.get('/', ctrl.getResources);
router.post('/', requirePermission('canManageResources'), ctrl.createResource);
router.put('/:id', requirePermission('canManageResources'), ctrl.updateResource);
router.delete('/:id', requirePermission('canManageResources'), ctrl.deleteResource);
router.post('/:id/allocate', requirePermission('canManageResources'), ctrl.allocateResource);

module.exports = router;
