const express = require('express');
const userController = require('../controllers/user.controller');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

router.use(protect, restrictTo('ADMIN'));
router.get('/customers', userController.getCustomers);
router.patch('/customers/:id/block', userController.toggleBlockCustomer);

module.exports = router;
