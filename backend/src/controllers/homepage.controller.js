const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

class HomepageController {
  // ─── BANNERS ───────────────────────────────────────────────────────────────
  getAllBanners = async (req, res, next) => {
    try {
      const banners = await prisma.homepageBanner.findMany({
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      });
      res.status(200).json({ status: 'success', data: { banners } });
    } catch (error) { next(error); }
  };

  createBanner = async (req, res, next) => {
    try {
      const { title, imageUrl, linkUrl, slot, sortOrder, isActive } = req.body;
      if (!title || !imageUrl || !slot) return next(new AppError('title, imageUrl and slot are required', 400));
      const banner = await prisma.homepageBanner.create({
        data: { title, imageUrl, linkUrl: linkUrl || null, slot, sortOrder: sortOrder || 0, isActive: isActive !== undefined ? isActive : true },
      });
      res.status(201).json({ status: 'success', data: { banner } });
    } catch (error) { next(error); }
  };

  updateBanner = async (req, res, next) => {
    try {
      const existing = await prisma.homepageBanner.findUnique({ where: { id: req.params.id } });
      if (!existing) return next(new AppError('Banner not found', 404));
      const banner = await prisma.homepageBanner.update({
        where: { id: req.params.id },
        data: req.body,
      });
      res.status(200).json({ status: 'success', data: { banner } });
    } catch (error) { next(error); }
  };

  deleteBanner = async (req, res, next) => {
    try {
      const existing = await prisma.homepageBanner.findUnique({ where: { id: req.params.id } });
      if (!existing) return next(new AppError('Banner not found', 404));
      await prisma.homepageBanner.delete({ where: { id: req.params.id } });
      res.status(204).send();
    } catch (error) { next(error); }
  };

  // ─── SECTIONS ──────────────────────────────────────────────────────────────
  getAllSections = async (req, res, next) => {
    try {
      const sections = await prisma.homepageSection.findMany({ orderBy: { sortOrder: 'asc' } });
      res.status(200).json({ status: 'success', data: { sections } });
    } catch (error) { next(error); }
  };

  upsertSection = async (req, res, next) => {
    try {
      const { sectionKey, title, sourceType, displayLimit, productIds, kitIds, sortOrder, isActive } = req.body;
      if (!sectionKey || !title) return next(new AppError('sectionKey and title are required', 400));
      const section = await prisma.homepageSection.upsert({
        where: { sectionKey },
        update: { title, sourceType, displayLimit, productIds, kitIds, sortOrder, isActive },
        create: { sectionKey, title, sourceType: sourceType || 'PRODUCT', displayLimit: displayLimit || 8, productIds, kitIds, sortOrder: sortOrder || 0, isActive: isActive !== undefined ? isActive : true },
      });
      res.status(200).json({ status: 'success', data: { section } });
    } catch (error) { next(error); }
  };
}

module.exports = new HomepageController();
