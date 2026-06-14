const fs = require('fs/promises');
const path = require('path');
const sharp = require('sharp');
const prisma = require('../config/prisma');
const storageService = require('../services/storage/storage.service');
const AppError = require('../utils/AppError');

const UPLOADS_DIR = path.join(__dirname, '../../../../uploads');

class MediaController {
  uploadGeneric = async (req, res, next) => {
    try {
      if (!req.file) {
        return next(new AppError('No image file provided', 400));
      }

      const fileName = `media-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
      const webpBuffer = await sharp(req.file.buffer)
        .webp({ quality: 80 })
        .toBuffer();

      const url = await storageService.upload(webpBuffer, fileName, 'image/webp');

      res.status(200).json({
        status: 'success',
        data: {
          url,
          id: fileName,
          name: fileName,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  listLibrary = async (req, res, next) => {
    try {
      await fs.mkdir(UPLOADS_DIR, { recursive: true });
      const files = await fs.readdir(UPLOADS_DIR, { withFileTypes: true });
      const images = [];

      for (const file of files) {
        if (!file.isFile()) continue;

        const ext = path.extname(file.name).toLowerCase();
        if (!['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) continue;

        const fullPath = path.join(UPLOADS_DIR, file.name);
        const stat = await fs.stat(fullPath);

        images.push({
          id: file.name,
          name: file.name,
          url: `/uploads/${file.name}`,
          size: stat.size,
          createdAt: stat.mtime,
        });
      }

      images.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      res.status(200).json({
        status: 'success',
        data: { images },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteMedia = async (req, res, next) => {
    try {
      const { id } = req.params;
      await storageService.delete(`/uploads/${id}`);
      res.status(200).json({
        status: 'success',
        message: 'Media deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  uploadProductImage = async (req, res, next) => {
    try {
      const { productId } = req.params;
      const isPrimary = req.body.isPrimary === 'true' || req.body.isPrimary === true;

      if (!req.file) {
        return next(new AppError('No image file provided', 400));
      }

      const product = await prisma.product.findUnique({ where: { id: productId } });
      if (!product) {
        return next(new AppError('Product not found', 404));
      }

      const fileName = `product-${productId}-${Date.now()}.webp`;
      const webpBuffer = await sharp(req.file.buffer)
        .webp({ quality: 80 })
        .toBuffer();

      const url = await storageService.upload(webpBuffer, fileName, 'image/webp');

      const productImage = await prisma.productImage.create({
        data: {
          productId,
          url,
          sourceUrl: null,
          isPrimary,
        },
      });

      res.status(201).json({
        status: 'success',
        data: { productImage },
      });
    } catch (error) {
      next(error);
    }
  };

  uploadCategoryImage = async (req, res, next) => {
    try {
      const { categoryId } = req.params;

      if (!req.file) {
        return next(new AppError('No image file provided', 400));
      }

      const category = await prisma.category.findUnique({ where: { id: categoryId } });
      if (!category) {
        return next(new AppError('Category not found', 404));
      }

      const fileName = `category-${categoryId}-${Date.now()}.webp`;
      const webpBuffer = await sharp(req.file.buffer)
        .webp({ quality: 80 })
        .toBuffer();

      const url = await storageService.upload(webpBuffer, fileName, 'image/webp');

      if (category.image) {
        await storageService.delete(category.image);
      }

      const updatedCategory = await prisma.category.update({
        where: { id: categoryId },
        data: { image: url },
      });

      res.status(200).json({
        status: 'success',
        data: { category: updatedCategory },
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new MediaController();
