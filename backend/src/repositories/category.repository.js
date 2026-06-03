const prisma = require('../config/prisma');

class CategoryRepository {
  async create(data) {
    return prisma.category.create({
      data,
    });
  }

  async findAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      search,
      orderBy = { name: 'asc' }
    } = options;

    const skip = (page - 1) * limit;
    const where = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,
        skip,
        take: limit,
        include: {
          _count: {
            select: { products: true },
          },
        },
        orderBy,
      }),
      prisma.category.count({ where }),
    ]);

    return {
      categories,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async findById(id) {
    return prisma.category.findUnique({
      where: { id },
      include: {
        products: true,
      },
    });
  }

  async findBySlug(slug) {
    return prisma.category.findUnique({
      where: { slug },
      include: {
        products: true,
      },
    });
  }

  async update(id, data) {
    return prisma.category.update({
      where: { id },
      data,
    });
  }

  async delete(id) {
    return prisma.category.delete({
      where: { id },
    });
  }
}

module.exports = new CategoryRepository();
