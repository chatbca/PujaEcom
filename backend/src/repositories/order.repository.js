const prisma = require('../config/prisma');

class OrderRepository {
  async findById(id) {
    return prisma.order.findUnique({
      where: { id },
      include: {
        address: true,
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
        items: {
          include: {
            product: true,
            pujaBucket: true,
          },
        },
        payment: true,
      },
    });
  }

  async findAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      userId,
      status,
      orderBy = { createdAt: 'desc' },
    } = options;

    const skip = (page - 1) * limit;
    const where = {};

    if (userId) {
      where.userId = userId;
    }

    if (status) {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        include: {
          items: {
            include: {
              product: { select: { name: true } },
              pujaBucket: { select: { name: true } },
            },
          },
          payment: { select: { status: true, method: true } },
        },
        orderBy,
      }),
      prisma.order.count({ where }),
    ]);

    return {
      orders,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async updateStatus(id, status) {
    return prisma.order.update({
      where: { id },
      data: { status },
      include: {
        payment: true,
      },
    });
  }

  async updatePayment(orderId, paymentData) {
    return prisma.payment.update({
      where: { orderId },
      data: paymentData,
    });
  }
}

module.exports = new OrderRepository();
