const express = require('express');
const paymentController = require('../controllers/payment.controller');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// ─── PUBLIC CONFIG ───────────────────────────────────────────────────────────
router.get('/config', paymentController.getPaymentConfig);

// ─── AUTHENTICATED USER ROUTES ────────────────────────────────────────────────
router.use(protect);
router.post('/create-razorpay-order', paymentController.createRazorpayOrder);
router.post('/verify-razorpay', paymentController.verifyRazorpayPayment);

// ─── ADMIN ONLY ROUTES ────────────────────────────────────────────────────────
router.use(restrictTo('ADMIN', 'SUPER_ADMIN'));
router.get('/', paymentController.listPayments);
router.post('/:id/refund', paymentController.refundPayment);

module.exports = router;
