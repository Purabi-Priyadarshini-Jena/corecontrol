// teamRoutes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/mainController');
const { protect, restrictTo } = require('../middleware/auth');
router.use(protect);
router.get('/', ctrl.getTeams);
router.post('/', restrictTo('admin', 'superadmin'), ctrl.createTeam);
router.put('/:id', restrictTo('admin', 'superadmin', 'manager'), ctrl.updateTeam);
router.post('/:id/members', restrictTo('admin', 'superadmin', 'manager'), ctrl.addTeamMember);
module.exports = router;
