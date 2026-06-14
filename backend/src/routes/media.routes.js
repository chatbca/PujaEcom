const express = require('express');
const mediaController = require('../controllers/media.controller');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload.middleware');

const router = express.Router();

router.get('/library', protect, restrictTo('ADMIN'), mediaController.listLibrary);
router.delete('/:id', protect, restrictTo('ADMIN'), mediaController.deleteMedia);
router.post('/upload', protect, upload.single('image'), mediaController.uploadGeneric);
router.post('/upload/products/:productId', protect, restrictTo('ADMIN'), upload.single('image'), mediaController.uploadProductImage);
router.post('/upload/categories/:categoryId', protect, restrictTo('ADMIN'), upload.single('image'), mediaController.uploadCategoryImage);

module.exports = router;
