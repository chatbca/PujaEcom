const express = require('express');
const addressController = require('../controllers/address.controller');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validator');
const { createAddressSchema, updateAddressSchema } = require('../validators/address.validator');

const router = express.Router();

// Apply protection to all address routes
router.use(protect);

/**
 * @swagger
 * /addresses:
 *   post:
 *     summary: Create a shipping address
 *     tags: [Addresses]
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
 *               - phone
 *               - streetAddress
 *               - city
 *               - state
 *               - postalCode
 *             properties:
 *               name:
 *                 type: string
 *                 example: Rohan Sharma
 *               phone:
 *                 type: string
 *                 example: 9876543210
 *               streetAddress:
 *                 type: string
 *                 example: 102, Shanti Kunj, Sector 4
 *               city:
 *                 type: string
 *                 example: Haridwar
 *               state:
 *                 type: string
 *                 example: Uttarakhand
 *               postalCode:
 *                 type: string
 *                 example: 249401
 *               country:
 *                 type: string
 *                 default: India
 *               isDefault:
 *                 type: boolean
 *                 default: false
 *     responses:
 *       201:
 *         description: Address created successfully
 *       400:
 *         description: Invalid input / Validation failure
 *       401:
 *         description: Unauthorized
 */
router.post('/', validate({ body: createAddressSchema }), addressController.createAddress);

/**
 * @swagger
 * /addresses:
 *   get:
 *     summary: Get all shipping addresses for authenticated user
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of shipping addresses
 *       401:
 *         description: Unauthorized
 */
router.get('/', addressController.getAllAddresses);

/**
 * @swagger
 * /addresses/{id}:
 *   get:
 *     summary: Get a specific shipping address by ID
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Address ID (UUID)
 *     responses:
 *       200:
 *         description: Shipping address found
 *       403:
 *         description: Forbidden (Not owner)
 *       404:
 *         description: Address not found
 */
router.get('/:id', addressController.getAddressById);

/**
 * @swagger
 * /addresses/{id}:
 *   put:
 *     summary: Update a shipping address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Address ID (UUID)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *               streetAddress:
 *                 type: string
 *               city:
 *                 type: string
 *               state:
 *                 type: string
 *               postalCode:
 *                 type: string
 *               isDefault:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Address updated successfully
 *       403:
 *         description: Forbidden (Not owner)
 *       404:
 *         description: Address not found
 */
router.put('/:id', validate({ body: updateAddressSchema }), addressController.updateAddress);

/**
 * @swagger
 * /addresses/{id}:
 *   delete:
 *     summary: Delete a shipping address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Address ID (UUID)
 *     responses:
 *       204:
 *         description: Address deleted successfully
 *       403:
 *         description: Forbidden (Not owner)
 *       404:
 *         description: Address not found
 */
router.delete('/:id', addressController.deleteAddress);

/**
 * @swagger
 * /addresses/{id}/default:
 *   patch:
 *     summary: Set an address as default for the user
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Address ID (UUID)
 *     responses:
 *       200:
 *         description: Address marked as default successfully
 *       403:
 *         description: Forbidden (Not owner)
 *       404:
 *         description: Address not found
 */
router.patch('/:id/default', addressController.setDefaultAddress);

module.exports = router;
