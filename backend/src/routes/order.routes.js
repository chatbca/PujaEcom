const express = require('express');
const orderController = require('../controllers/order.controller');
const { protect, restrictTo } = require('../middleware/auth');
const validate = require('../middleware/validator');
const { 
  createOrderSchema, 
  updateOrderStatusSchema, 
  updatePaymentStatusSchema 
} = require('../validators/order.validator');

const router = express.Router();

// All routes require authentication
router.use(protect);

/**
 * @swagger
 * /orders:
 *   post:
 *     summary: Place an order from current cart items
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - addressId
 *               - paymentMethod
 *             properties:
 *               addressId:
 *                 type: string
 *                 description: Shipping address ID (UUID)
 *                 example: a8e9f8a5-aac7-4752-8408-c9efb2442d7c
 *               paymentMethod:
 *                 type: string
 *                 enum: [COD, RAZORPAY, CARD, UPI]
 *                 example: RAZORPAY
 *     responses:
 *       201:
 *         description: Order created successfully (stock deducted, cart cleared)
 *       400:
 *         description: Empty cart / insufficient stock
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Address not found
 */
router.post('/', validate({ body: createOrderSchema }), orderController.createOrder);

/**
 * @swagger
 * /orders/my-orders:
 *   get:
 *     summary: Get all orders placed by the current authenticated user
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED]
 *     responses:
 *       200:
 *         description: User orders list retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get('/my-orders', orderController.getMyOrders);

/**
 * @swagger
 * /orders:
 *   get:
 *     summary: List all orders in the system (Admin only)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED]
 *     responses:
 *       200:
 *         description: Full list of platform orders
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Admin role required)
 */
router.get('/', restrictTo('ADMIN'), orderController.getAllOrders);

/**
 * @swagger
 * /orders/{id}:
 *   get:
 *     summary: Get details of a specific order by ID
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order ID (UUID)
 *     responses:
 *       200:
 *         description: Order details found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Not order owner or Admin)
 *       404:
 *         description: Order not found
 */
router.get('/:id', orderController.getOrderById);

/**
 * @swagger
 * /orders/{id}/status:
 *   patch:
 *     summary: Update order status (Admin only)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order ID (UUID)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED]
 *                 example: CONFIRMED
 *     responses:
 *       200:
 *         description: Order status updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Admin only)
 *       404:
 *         description: Order not found
 */
router.patch('/:id/status', restrictTo('ADMIN'), validate({ body: updateOrderStatusSchema }), orderController.updateOrderStatus);

/**
 * @swagger
 * /orders/{id}/payment:
 *   patch:
 *     summary: Update order payment details (Admin only)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order ID (UUID)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, COMPLETED, FAILED, REFUNDED]
 *                 example: COMPLETED
 *               transactionId:
 *                 type: string
 *                 example: txn_987654321
 *     responses:
 *       200:
 *         description: Payment details updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Admin only)
 *       404:
 *         description: Order/Payment entry not found
 */
router.patch('/:id/payment', restrictTo('ADMIN'), validate({ body: updatePaymentStatusSchema }), orderController.updateOrderPayment);

module.exports = router;
