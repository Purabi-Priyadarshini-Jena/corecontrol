// dashboardRoutes.js
const express = require('express');
const r1 = express.Router();
const ctrl = require('../controllers/mainController');
const { protect } = require('../middleware/auth');
r1.use(protect);
r1.get('/', ctrl.getDashboard);
module.exports = r1;
