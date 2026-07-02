const express = require('express');
const adminController = require('../controllers/admin.controller');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

router.use(protect, restrictTo('ADMIN'));

router.get('/dashboard', adminController.getDashboardOverview);
router.get('/dashboard/overview', adminController.getDashboardOverview);
router.get('/finance', adminController.getFinanceOverview);
router.get('/audit-logs', adminController.getAuditLogs);

module.exports = router;

