const express = require('express');
const pujaBucketController = require('../controllers/pujaBucket.controller');
const { protect, restrictTo } = require('../middleware/auth');
const validate = require('../middleware/validator');
const { createPujaBucketSchema, updatePujaBucketSchema } = require('../validators/pujaBucket.validator');

const router = express.Router();

/**
 * @swagger
 * /puja-buckets:
 *   get:
 *     summary: Retrieve paginated list of puja buckets
 *     tags: [PujaBuckets]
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
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by bucket name or description
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/', pujaBucketController.getAllPujaBuckets);

/**
 * @swagger
 * /puja-buckets/{id}:
 *   get:
 *     summary: Retrieve a single puja bucket by ID
 *     tags: [PujaBuckets]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 *       404:
 *         description: Bucket not found
 */
router.get('/:id', pujaBucketController.getPujaBucketById);

// Protected routes (Admin only)
router.use(protect);
router.use(restrictTo('ADMIN'));

/**
 * @swagger
 * /puja-buckets:
 *   post:
 *     summary: Create a new Puja Bucket (Admin only)
 *     tags: [PujaBuckets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - items
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ganesh Chaturthi Puja Kit
 *               description:
 *                 type: string
 *                 example: A complete puja kit containing all essential items for Ganesh Puja.
 *               image:
 *                 type: string
 *                 example: https://example.com/ganesh-kit.jpg
 *               discountPercentage:
 *                 type: number
 *                 default: 10
 *                 example: 15
 *               price:
 *                 type: number
 *                 description: Explicit custom price (bypasses discountPercentage calculation if provided)
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - quantity
 *                   properties:
 *                     productId:
 *                       type: string
 *                       example: 5c9f7801-941f-4244-8375-c8ce1f8aaf2b
 *                     quantity:
 *                       type: integer
 *                       example: 1
 *     responses:
 *       201:
 *         description: Bucket created successfully
 *       400:
 *         description: Invalid parameters or out-of-stock items
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Admin only)
 */
router.post('/', validate({ body: createPujaBucketSchema }), pujaBucketController.createPujaBucket);

/**
 * @swagger
 * /puja-buckets/{id}:
 *   put:
 *     summary: Update an existing Puja Bucket (Admin only)
 *     tags: [PujaBuckets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               image:
 *                 type: string
 *               discountPercentage:
 *                 type: number
 *               price:
 *                 type: number
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productId:
 *                       type: string
 *                     quantity:
 *                       type: integer
 *     responses:
 *       200:
 *         description: Bucket updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Admin only)
 *       404:
 *         description: Bucket not found
 */
router.put('/:id', validate({ body: updatePujaBucketSchema }), pujaBucketController.updatePujaBucket);

/**
 * @swagger
 * /puja-buckets/{id}:
 *   delete:
 *     summary: Delete an existing Puja Bucket (Admin only)
 *     tags: [PujaBuckets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Bucket deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Admin only)
 *       404:
 *         description: Bucket not found
 */
router.delete('/:id', pujaBucketController.deletePujaBucket);

module.exports = router;
