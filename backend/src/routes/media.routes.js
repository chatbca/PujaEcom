const express = require('express');
const mediaController = require('../controllers/media.controller');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload.middleware');

const router = express.Router();

/**
 * @swagger
 * /media/upload:
 *   post:
 *     summary: Upload and process an image file generically (returns WebP URL)
 *     tags: [Media]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Image file to upload (JPEG, PNG, WebP)
 *     responses:
 *       200:
 *         description: Image processed and uploaded successfully
 *       400:
 *         description: No file provided or unsupported format
 *       401:
 *         description: Unauthorized
 */
router.post('/upload', protect, upload.single('image'), mediaController.uploadGeneric);

/**
 * @swagger
 * /media/upload/products/{productId}:
 *   post:
 *     summary: Upload and attach an image to a product (Admin only)
 *     tags: [Media]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID (UUID)
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *               isPrimary:
 *                 type: boolean
 *                 default: false
 *     responses:
 *       201:
 *         description: Product image added successfully
 *       400:
 *         description: Bad request / validations failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Admin only)
 *       404:
 *         description: Product not found
 */
router.post(
  '/upload/products/:productId',
  protect,
  restrictTo('ADMIN'),
  upload.single('image'),
  mediaController.uploadProductImage
);

/**
 * @swagger
 * /media/upload/categories/{categoryId}:
 *   post:
 *     summary: Upload and update category header image (Admin only)
 *     tags: [Media]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *         description: Category ID (UUID)
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Category image updated successfully
 *       400:
 *         description: Bad request / validations failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Admin only)
 *       404:
 *         description: Category not found
 */
router.post(
  '/upload/categories/:categoryId',
  protect,
  restrictTo('ADMIN'),
  upload.single('image'),
  mediaController.uploadCategoryImage
);

module.exports = router;
