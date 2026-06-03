const express = require('express');
const authRoutes = require('./auth.routes');
const categoryRoutes = require('./category.routes');
const productRoutes = require('./product.routes');
const addressRoutes = require('./address.routes');
const cartRoutes = require('./cart.routes');
const orderRoutes = require('./order.routes');
const mediaRoutes = require('./media.routes');
const pujaBucketRoutes = require('./pujaBucket.routes');

const router = express.Router();

// Register modules
router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/addresses', addressRoutes);
router.use('/carts', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/media', mediaRoutes);
router.use('/puja-buckets', pujaBucketRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Puja E-Commerce Platform API is running smoothly',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
