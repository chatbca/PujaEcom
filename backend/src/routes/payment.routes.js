const express = require('express');
const paymentController = require('../controllers/payment.controller');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

router.use(protect, restrictTo('ADMIN'));
router.get('/', paymentController.listPayments);
router.post('/:id/refund', paymentController.refundPayment);

module.exports = router;
