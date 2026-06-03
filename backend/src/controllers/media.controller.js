const sharp = require('sharp');
const storageService = require('../services/storage/storage.service');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

class MediaController {
  uploadGeneric = async (req, res, next) => {
    try {
      if (!req.file) {
        return next(new AppError('No image file provided', 400));
      }

      // Generate unique name
      const fileName = `media-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;

      // Convert to webp using Sharp
      const webpBuffer = await sharp(req.file.buffer)
        .webp({ quality: 80 })
        .toBuffer();

      // Upload using active storage provider
      const url = await storageService.upload(webpBuffer, fileName, 'image/webp');

      res.status(200).json({
        status: 'success',
        data: { url },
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

      // Check if product exists
      const product = await prisma.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        return next(new AppError('Product not found', 404));
      }

      const fileName = `product-${productId}-${Date.now()}.webp`;

      // Convert to WebP
      const webpBuffer = await sharp(req.file.buffer)
        .webp({ quality: 80 })
        .toBuffer();

      // Upload
      const url = await storageService.upload(webpBuffer, fileName, 'image/webp');

      // Create ProductImage DB entry
      const productImage = await prisma.productImage.create({
        data: {
          productId,
          url,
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

      // Check if category exists
      const category = await prisma.category.findUnique({
        where: { id: categoryId },
      });

      if (!category) {
        return next(new AppError('Category not found', 404));
      }

      const fileName = `category-${categoryId}-${Date.now()}.webp`;

      // Convert to WebP
      const webpBuffer = await sharp(req.file.buffer)
        .webp({ quality: 80 })
        .toBuffer();

      // Upload
      const url = await storageService.upload(webpBuffer, fileName, 'image/webp');

      // If category already has an image, delete it from storage first
      if (category.image) {
        await storageService.delete(category.image);
      }

      // Update Category image URL in database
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
