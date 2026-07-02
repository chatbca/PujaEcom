const { z } = require('zod');

const createOrderSchema = z.object({
  addressId: z.string({
    required_error: 'Shipping address is required',
  }).uuid('Invalid shipping address ID format'),
  paymentMethod: z.enum(['COD', 'RAZORPAY', 'CARD', 'UPI', 'BANK_TRANSFER'], {
    required_error: 'Payment method is required',
  }),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PACKED', 'DISPATCHED', 'DELIVERED', 'RETURNED', 'CANCELLED', 'REFUNDED'], {
    required_error: 'Order status is required',
  }),
  deliveryPartner: z.string().optional().nullable(),
  trackingNumber: z.string().optional().nullable(),
});

const updatePaymentStatusSchema = z.object({
  status: z.enum(['PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'], {
    required_error: 'Payment status is required',
  }),
  transactionId: z.string().optional(),
});

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
  updatePaymentStatusSchema,
};
