const prisma = require('../config/prisma');

class PujaBucketRepository {
  async create(bucketData, items = []) {
    return prisma.pujaBucket.create({
      data: {
        ...bucketData,
        items: {
          create: items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async findAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      search,
      minPrice,
      maxPrice,
      orderBy = { name: 'asc' },
    } = options;

    const skip = (page - 1) * limit;
    const where = {};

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

    const [buckets, total] = await Promise.all([
      prisma.pujaBucket.findMany({
        where,
        skip,
        take: limit,
        include: {
          items: {
            include: {
              product: {
                select: { id: true, name: true, slug: true, price: true, stock: true, isAvailable: true },
              },
            },
          },
        },
        orderBy,
      }),
      prisma.pujaBucket.count({ where }),
    ]);

    return {
      buckets,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async findById(id) {
    return prisma.pujaBucket.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: {
                  where: { isPrimary: true },
                  take: 1,
                },
              },
            },
          },
        },
      },
    });
  }

  async update(id, bucketData, items) {
    return prisma.$transaction(async (tx) => {
      // If items list is updated, clear old item mappings first
      if (items) {
        await tx.pujaBucketItem.deleteMany({
          where: { pujaBucketId: id },
        });

        bucketData.items = {
          create: items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        };
      }

      return tx.pujaBucket.update({
        where: { id },
        data: bucketData,
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    });
  }

  async delete(id) {
    return prisma.$transaction(async (tx) => {
      // Remove item links first (due to relational maps)
      await tx.pujaBucketItem.deleteMany({
        where: { pujaBucketId: id },
      });

      // Remove the bucket
      return tx.pujaBucket.delete({
        where: { id },
      });
    });
  }
}

module.exports = new PujaBucketRepository();
