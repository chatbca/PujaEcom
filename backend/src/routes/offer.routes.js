const express = require('express');
const offerController = require('../controllers/offer.controller');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// Public: anyone can see active offers
router.get('/', offerController.getAllOffers);
router.get('/:id', offerController.getOfferById);

// Admin only: create, update, delete
router.post('/',           protect, restrictTo('ADMIN'), offerController.createOffer);
router.put('/:id',         protect, restrictTo('ADMIN'), offerController.updateOffer);
router.patch('/:id/toggle',protect, restrictTo('ADMIN'), offerController.toggleOffer);
router.delete('/:id',      protect, restrictTo('ADMIN'), offerController.deleteOffer);

module.exports = router;
