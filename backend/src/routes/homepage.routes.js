const express = require('express');
const homepageController = require('../controllers/homepage.controller');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// Public: mobile/frontend reads these
router.get('/banners',  homepageController.getAllBanners);
router.get('/sections', homepageController.getAllSections);

// Admin only: manage banners & sections
router.post('/banners',       protect, restrictTo('ADMIN'), homepageController.createBanner);
router.put('/banners/:id',    protect, restrictTo('ADMIN'), homepageController.updateBanner);
router.delete('/banners/:id', protect, restrictTo('ADMIN'), homepageController.deleteBanner);
router.post('/sections',      protect, restrictTo('ADMIN'), homepageController.upsertSection);

module.exports = router;
