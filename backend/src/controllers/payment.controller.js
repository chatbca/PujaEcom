const crypto = require('crypto');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { getRazorpayInstance } = require('../config/razorpay');

class PaymentController {
  /**
   * Get public payment configurations for client apps
   */
  getPaymentConfig = async (req, res, next) => {
    try {
      res.status(200).json({
        status: 'success',
        data: {
          keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_TZpwFUaag8MfCo',
          currency: 'INR',
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Create Razorpay Order for an existing order (e.g. retry or pay-now)
   */
  createRazorpayOrder = async (req, res, next) => {
    try {
      const { orderId } = req.body;
      if (!orderId) {
        return next(new AppError('orderId is required', 400));
      }

      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { payment: true },
      });

      if (!order) {
        return next(new AppError('Order not found', 404));
      }

      // If user is regular user, verify ownership
      if (req.user && req.user.role === 'USER' && order.userId !== req.user.id) {
        return next(new AppError('You do not have permission to pay for this order', 403));
      }

      const razorpay = getRazorpayInstance();
      const rzpAmountInPaise = Math.round(Number(order.totalAmount) * 100);

      const rzpOrder = await razorpay.orders.create({
        amount: rzpAmountInPaise,
        currency: 'INR',
        receipt: order.orderNumber,
        notes: {
          orderId: order.id,
          userId: order.userId,
        },
      });

      // Update or create payment record
      await prisma.payment.upsert({
        where: { orderId: order.id },
        update: {
          gatewayReference: rzpOrder.id,
          method: 'RAZORPAY',
          amount: order.totalAmount,
          status: 'PENDING',
        },
        create: {
          orderId: order.id,
          method: 'RAZORPAY',
          amount: order.totalAmount,
          status: 'PENDING',
          gatewayReference: rzpOrder.id,
        },
      });

      res.status(200).json({
        status: 'success',
        data: {
          razorpayOrder: {
            id: rzpOrder.id,
            amount: rzpOrder.amount,
            currency: rzpOrder.currency,
            keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_TZpwFUaag8MfCo',
          },
          order,
        },
      });
    } catch (error) {
      console.error('Create Razorpay Order Error:', error);
      next(error);
    }
  };

  /**
   * Verify Razorpay Payment Signature
   */
  verifyRazorpayPayment = async (req, res, next) => {
    try {
      const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

      if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return next(new AppError('Missing required payment verification parameters', 400));
      }

      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { payment: true },
      });

      if (!order) {
        return next(new AppError('Order not found', 404));
      }

      // If user is regular user, verify ownership
      if (req.user && req.user.role === 'USER' && order.userId !== req.user.id) {
        return next(new AppError('You do not have permission to verify payment for this order', 403));
      }

      // Idempotency: If payment is already completed, return success
      if (order.payment && order.payment.status === 'COMPLETED') {
        return res.status(200).json({
          status: 'success',
          message: 'Payment has already been successfully verified and completed.',
          data: {
            order,
            payment: order.payment,
          },
        });
      }

      // Check signature
      const keySecret = process.env.RAZORPAY_KEY_SECRET || 'tpAyBheedlToaXMjya5xOno7';
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const isMatch = expectedSignature === razorpay_signature;

      if (!isMatch) {
        // Record failed attempt
        await prisma.payment.update({
          where: { orderId: order.id },
          data: {
            status: 'FAILED',
            transactionId: razorpay_payment_id,
            rawResponse: {
              error: 'Cryptographic signature mismatch',
              razorpay_order_id,
              razorpay_payment_id,
              razorpay_signature,
            },
          },
        });

        return next(new AppError('Payment signature verification failed. Invalid transaction signature.', 400));
      }

      // Successful verification: update Payment and Order
      const [updatedPayment, updatedOrder] = await prisma.$transaction([
        prisma.payment.update({
          where: { orderId: order.id },
          data: {
            status: 'COMPLETED',
            transactionId: razorpay_payment_id,
            gatewayReference: razorpay_order_id,
            capturedAt: new Date(),
            rawResponse: {
              razorpay_order_id,
              razorpay_payment_id,
              razorpay_signature,
              verifiedAt: new Date().toISOString(),
            },
          },
        }),
        prisma.order.update({
          where: { id: order.id },
          data: {
            status: 'CONFIRMED',
          },
          include: {
            items: { include: { product: true, pujaBucket: true } },
            address: true,
            payment: true,
            user: { select: { id: true, name: true, email: true, phone: true } },
          },
        }),
      ]);

      res.status(200).json({
        status: 'success',
        message: 'Payment verified and captured successfully. Order confirmed.',
        data: {
          order: updatedOrder,
          payment: updatedPayment,
        },
      });
    } catch (error) {
      console.error('Verify Razorpay Payment Error:', error);
      next(error);
    }
  };

  /**
   * Admin: List all transactions ledger
   */
  listPayments = async (req, res, next) => {
    try {
      const page = req.query.page ? parseInt(req.query.page, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit, 10) : 10;
      const skip = (page - 1) * limit;

      const [payments, total] = await Promise.all([
        prisma.payment.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            order: {
              select: {
                id: true,
                orderNumber: true,
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
              },
            },
          },
        }),
        prisma.payment.count(),
      ]);

      const data = payments.map((payment) => ({
        id: payment.id,
        orderId: payment.order?.orderNumber || payment.orderId,
        orderNumber: payment.order?.orderNumber || payment.orderId,
        transactionId: payment.transactionId || (payment.method === 'COD' ? 'COD (Cash on Delivery)' : 'Pending Capture'),
        amount: Number(payment.amount || 0),
        method: payment.method,
        status: payment.status,
        date: payment.createdAt,
        customer: payment.order?.user?.name || 'Customer',
      }));

      res.status(200).json({
        status: 'success',
        total,
        page,
        pages: Math.ceil(total / limit),
        data: { payments: data },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Admin: Refund a payment
   */
  refundPayment = async (req, res, next) => {
    try {
      const { id } = req.params;

      const payment = await prisma.payment.findUnique({
        where: { id },
        include: { order: true },
      });

      if (!payment) {
        return res.status(404).json({ status: 'error', message: 'Payment not found' });
      }

      const [updatedPayment] = await prisma.$transaction([
        prisma.payment.update({
          where: { id },
          data: { status: 'REFUNDED' },
        }),
        prisma.order.update({
          where: { id: payment.orderId },
          data: { status: 'REFUNDED' },
        }),
      ]);

      res.status(200).json({
        status: 'success',
        data: { payment: updatedPayment },
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new PaymentController();
