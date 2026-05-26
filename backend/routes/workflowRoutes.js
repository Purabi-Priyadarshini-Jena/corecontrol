const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/mainController');
const { protect } = require('../middleware/auth');
router.use(protect);
router.get('/', ctrl.getWorkflows);
router.post('/', ctrl.createWorkflow);
router.put('/:id', ctrl.updateWorkflow);
module.exports = router;
