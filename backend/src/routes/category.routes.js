const express = require('express');
const categoryController = require('../controllers/category.controller');
const { protect, restrictTo } = require('../middleware/auth');
const validate = require('../middleware/validator');
const { createCategorySchema, updateCategorySchema } = require('../validators/category.validator');

const router = express.Router();

// Public routes
router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);
router.get('/slug/:slug', categoryController.getCategoryBySlug);

// Protected routes (Admin only)
router.post(
  '/',
  protect,
  restrictTo('ADMIN'),
  validate({ body: createCategorySchema }),
  categoryController.createCategory
);

router.put(
  '/:id',
  protect,
  restrictTo('ADMIN'),
  validate({ body: updateCategorySchema }),
  categoryController.updateCategory
);

router.delete(
  '/:id',
  protect,
  restrictTo('ADMIN'),
  categoryController.deleteCategory
);

module.exports = router;
