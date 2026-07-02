const express = require('express');
const userController = require('../controllers/user.controller');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.patch('/me', userController.updateMe);

router.use(restrictTo('ADMIN'));
router.get('/customers', userController.getCustomers);
router.patch('/customers/:id/block', userController.toggleBlockCustomer);
router.get('/customers/:id/notes', userController.getCustomerNotes);
router.post('/customers/:id/notes', userController.createCustomerNote);

module.exports = router;
