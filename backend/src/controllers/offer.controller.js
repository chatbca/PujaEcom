const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

class OfferController {
  getAllOffers = async (req, res, next) => {
    try {
      const { scope, isActive } = req.query;
      const where = {};
      if (scope) where.scope = scope;
      if (isActive !== undefined) where.isActive = isActive === 'true';
      const offers = await prisma.offer.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
          product:    { select: { id: true, name: true } },
          category:   { select: { id: true, name: true } },
          pujaBucket: { select: { id: true, name: true } },
        },
      });
      res.status(200).json({ status: 'success', data: { offers } });
    } catch (error) { next(error); }
  };

  getOfferById = async (req, res, next) => {
    try {
      const offer = await prisma.offer.findUnique({ where: { id: req.params.id } });
      if (!offer) return next(new AppError('Offer not found', 404));
      res.status(200).json({ status: 'success', data: { offer } });
    } catch (error) { next(error); }
  };

  createOffer = async (req, res, next) => {
    try {
      const { title, description, scope, discountType, discountValue, startsAt, endsAt, isActive, productId, categoryId, pujaBucketId } = req.body;
      if (!title || !scope || !discountType || discountValue === undefined) {
        return next(new AppError('title, scope, discountType and discountValue are required', 400));
      }
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
      const offer = await prisma.offer.create({
        data: {
          title, slug, description, scope, discountType, discountValue,
          startsAt: startsAt ? new Date(startsAt) : null,
          endsAt:   endsAt   ? new Date(endsAt)   : null,
          isActive: isActive !== undefined ? isActive : true,
          productId: productId || null, categoryId: categoryId || null, pujaBucketId: pujaBucketId || null,
        },
      });

      const auditService = require('../services/audit.service');
      await auditService.log(req.user.id, 'OFFER_CREATE', 'Offer', offer.id, { title, scope, discountValue }, req);

      res.status(201).json({ status: 'success', data: { offer } });
    } catch (error) { next(error); }
  };

  updateOffer = async (req, res, next) => {
    try {
      const existing = await prisma.offer.findUnique({ where: { id: req.params.id } });
      if (!existing) return next(new AppError('Offer not found', 404));
      const { title, description, scope, discountType, discountValue, startsAt, endsAt, isActive, productId, categoryId, pujaBucketId } = req.body;
      const offer = await prisma.offer.update({
        where: { id: req.params.id },
        data: {
          ...(title !== undefined && { title }),
          ...(description !== undefined && { description }),
          ...(scope !== undefined && { scope }),
          ...(discountType !== undefined && { discountType }),
          ...(discountValue !== undefined && { discountValue }),
          ...(startsAt !== undefined && { startsAt: startsAt ? new Date(startsAt) : null }),
          ...(endsAt !== undefined && { endsAt: endsAt ? new Date(endsAt) : null }),
          ...(isActive !== undefined && { isActive }),
          ...(productId !== undefined && { productId: productId || null }),
          ...(categoryId !== undefined && { categoryId: categoryId || null }),
          ...(pujaBucketId !== undefined && { pujaBucketId: pujaBucketId || null }),
        },
      });

      const auditService = require('../services/audit.service');
      await auditService.log(req.user.id, 'OFFER_UPDATE', 'Offer', offer.id, { title: offer.title, isActive: offer.isActive }, req);

      res.status(200).json({ status: 'success', data: { offer } });
    } catch (error) { next(error); }
  };

  toggleOffer = async (req, res, next) => {
    try {
      const existing = await prisma.offer.findUnique({ where: { id: req.params.id } });
      if (!existing) return next(new AppError('Offer not found', 404));
      const offer = await prisma.offer.update({ where: { id: req.params.id }, data: { isActive: !existing.isActive } });

      const auditService = require('../services/audit.service');
      await auditService.log(req.user.id, 'OFFER_TOGGLE', 'Offer', offer.id, { title: offer.title, isActive: offer.isActive }, req);

      res.status(200).json({ status: 'success', data: { offer } });
    } catch (error) { next(error); }
  };

  deleteOffer = async (req, res, next) => {
    try {
      const existing = await prisma.offer.findUnique({ where: { id: req.params.id } });
      if (!existing) return next(new AppError('Offer not found', 404));
      await prisma.offer.delete({ where: { id: req.params.id } });

      const auditService = require('../services/audit.service');
      await auditService.log(req.user.id, 'OFFER_DELETE', 'Offer', existing.id, { title: existing.title }, req);

      res.status(204).send();
    } catch (error) { next(error); }
  };

}

module.exports = new OfferController();
