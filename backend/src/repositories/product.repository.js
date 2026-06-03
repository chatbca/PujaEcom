const prisma = require('../config/prisma');

class ProductRepository {
  async create(productData, imageUrls = []) {
    return prisma.product.create({
      data: {
        ...productData,
        images: {
          create: imageUrls.map((url, index) => ({
            url,
            isPrimary: index === 0,
          })),
        },
      },
      include: {
        images: true,
        category: true,
      },
    });
  }

  async findAll(options = {}) {
    const { 
      page = 1, 
      limit = 10, 
      categoryId, 
      search, 
      minPrice, 
      maxPrice, 
      isFeatured,
      orderBy = { createdAt: 'desc' }
    } = options;

    const skip = (page - 1) * limit;
    const where = {};

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (isFeatured !== undefined) {
      where.isFeatured = isFeatured;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        include: {
          images: true,
          category: {
            select: { name: true, slug: true }
          }
        },
        orderBy,
      }),
      prisma.product.count({ where }),
    ]);

    return {
      products,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async findById(id) {
    return prisma.product.findUnique({
      where: { id },
      include: {
        images: true,
        category: true,
      },
    });
  }

  async findBySlug(slug) {
    return prisma.product.findUnique({
      where: { slug },
      include: {
        images: true,
        category: true,
      },
    });
  }

  async update(id, updateData, imageUrls) {
    const data = { ...updateData };

    // If new images list is provided, delete existing ones and add new ones
    if (imageUrls) {
      return prisma.$transaction(async (tx) => {
        // Delete old images
        await tx.productImage.deleteMany({
          where: { productId: id },
        });

        // Update product metadata & insert new images
        return tx.product.update({
          where: { id },
          data: {
            ...data,
            images: {
              create: imageUrls.map((url, index) => ({
                url,
                isPrimary: index === 0,
              })),
            },
          },
          include: {
            images: true,
            category: true,
          },
        });
      });
    }

    return prisma.product.update({
      where: { id },
      data,
      include: {
        images: true,
        category: true,
      },
    });
  }

  async delete(id) {
    return prisma.$transaction(async (tx) => {
      // Delete images first (cascade delete is configured, but let's be explicit to avoid issues)
      await tx.productImage.deleteMany({
        where: { productId: id },
      });

      // Delete the product
      return tx.product.delete({
        where: { id },
      });
    });
  }
}

module.exports = new ProductRepository();
