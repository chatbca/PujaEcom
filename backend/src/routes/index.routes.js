const express = require('express');
const authRoutes       = require('./auth.routes');
const categoryRoutes   = require('./category.routes');
const productRoutes    = require('./product.routes');
const addressRoutes    = require('./address.routes');
const cartRoutes       = require('./cart.routes');
const orderRoutes      = require('./order.routes');
const mediaRoutes      = require('./media.routes');
const pujaBucketRoutes = require('./pujaBucket.routes');
const adminRoutes      = require('./admin.routes');
const userRoutes       = require('./user.routes');
const paymentRoutes    = require('./payment.routes');
const offerRoutes      = require('./offer.routes');
const homepageRoutes   = require('./homepage.routes');
const chatRoutes       = require('./chat.routes');

const router = express.Router();

router.use('/auth',         authRoutes);
router.use('/categories',   categoryRoutes);
router.use('/products',     productRoutes);
router.use('/addresses',    addressRoutes);
router.use('/carts',        cartRoutes);
router.use('/cart',         cartRoutes);
router.use('/orders',       orderRoutes);
router.use('/media',        mediaRoutes);
router.use('/puja-buckets', pujaBucketRoutes);
router.use('/admin',        adminRoutes);
router.use('/users',        userRoutes);
router.use('/payments',     paymentRoutes);
router.use('/offers',       offerRoutes);
router.use('/homepage',     homepageRoutes);
router.use('/chat',         chatRoutes);

router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Puja E-Commerce Platform API is running smoothly',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
