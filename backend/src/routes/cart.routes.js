const express = require('express');
const cartController = require('../controllers/cart.controller');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validator');
const { addItemSchema, updateItemSchema } = require('../validators/cart.validator');

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * /carts:
 *   get:
 *     summary: Retrieve current user's cart containing item metadata and computed cart total
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart details retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get('/', cartController.getCart);

/**
 * @swagger
 * /carts/items:
 *   post:
 *     summary: Add an item (product or puja bucket) to cart
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               productId:
 *                 type: string
 *                 description: ID of product to add (UUID)
 *                 example: a8e9f8a5-aac7-4752-8408-c9efb2442d7c
 *               pujaBucketId:
 *                 type: string
 *                 description: ID of puja bucket package to add (UUID)
 *                 example: 98d3c349-99a6-465d-8912-7885fc027d42
 *               quantity:
 *                 type: integer
 *                 default: 1
 *                 example: 2
 *     responses:
 *       201:
 *         description: Item added/updated in cart successfully
 *       400:
 *         description: Insufficient stock or bad inputs
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Product/PujaBucket not found
 */
router.post('/items', validate({ body: addItemSchema }), cartController.addItemToCart);

/**
 * @swagger
 * /carts/items/{itemId}:
 *   put:
 *     summary: Update cart item quantity
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: string
 *         description: CartItem ID (UUID)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quantity
 *             properties:
 *               quantity:
 *                 type: integer
 *                 example: 5
 *     responses:
 *       200:
 *         description: Item quantity updated successfully
 *       400:
 *         description: Insufficient stock or bad inputs
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Not cart owner)
 *       404:
 *         description: Item not found
 */
router.put('/items/:itemId', validate({ body: updateItemSchema }), cartController.updateCartItem);

/**
 * @swagger
 * /carts/items/{itemId}:
 *   delete:
 *     summary: Remove an item from the cart
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: string
 *         description: CartItem ID (UUID)
 *     responses:
 *       204:
 *         description: Item removed successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Not cart owner)
 *       404:
 *         description: Item not found
 */
router.delete('/items/:itemId', cartController.removeCartItem);

/**
 * @swagger
 * /carts/clear:
 *   delete:
 *     summary: Clear all items from the current user's cart
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       204:
 *         description: Cart cleared successfully
 *       401:
 *         description: Unauthorized
 */
router.delete('/clear', cartController.clearCart);

module.exports = router;
