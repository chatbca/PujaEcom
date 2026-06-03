const express = require('express');
const productController = require('../controllers/product.controller');
const { protect, restrictTo } = require('../middleware/auth');
const validate = require('../middleware/validator');
const { createProductSchema, updateProductSchema } = require('../validators/product.validator');

const router = express.Router();

// Public routes
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.get('/slug/:slug', productController.getProductBySlug);

// Protected routes (Admin only)
router.post(
  '/',
  protect,
  restrictTo('ADMIN'),
  validate({ body: createProductSchema }),
  productController.createProduct
);

router.put(
  '/:id',
  protect,
  restrictTo('ADMIN'),
  validate({ body: updateProductSchema }),
  productController.updateProduct
);

router.delete(
  '/:id',
  protect,
  restrictTo('ADMIN'),
  productController.deleteProduct
);

module.exports = router;
