const express = require('express');
const productController = require('../controllers/product.controller');
const { protect, restrictTo } = require('../middleware/auth');
const validate = require('../middleware/validator');
const { createProductSchema, updateProductSchema } = require('../validators/product.validator');

const router = express.Router();

router.get('/', productController.getAllProducts);
router.get('/slug/:slug', productController.getProductBySlug);
router.get('/:id', productController.getProductById);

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
