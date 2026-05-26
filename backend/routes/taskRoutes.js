const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { protect, requirePermission } = require('../middleware/auth');

router.use(protect);

router.get('/', taskController.getTasks);
router.post('/', requirePermission('canCreateTask'), taskController.createTask);
router.get('/templates', taskController.getTemplates);
router.post('/:id/from-template', taskController.createFromTemplate);
router.get('/:id', taskController.getTask);
router.put('/:id', taskController.updateTask);
router.delete('/:id', requirePermission('canManageUsers'), taskController.deleteTask);
router.post('/:id/assign', requirePermission('canAssignTask'), taskController.assignTask);
router.post('/:id/comment', taskController.addComment);

module.exports = router;
