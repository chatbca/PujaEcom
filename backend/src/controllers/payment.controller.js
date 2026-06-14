const prisma = require('../config/prisma');

class PaymentController {
  listPayments = async (req, res, next) => {
    try {
      const page = req.query.page ? parseInt(req.query.page, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit, 10) : 10;
      const skip = (page - 1) * limit;

      const [payments, total] = await Promise.all([
        prisma.payment.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            order: {
              select: {
                id: true,
                orderNumber: true,
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
              },
            },
          },
        }),
        prisma.payment.count(),
      ]);

      const data = payments.map((payment) => ({
        id: payment.id,
        orderId: payment.order?.orderNumber || payment.orderId,
        transactionId: payment.transactionId,
        amount: Number(payment.amount || 0),
        method: payment.method,
        status: payment.status,
        date: payment.createdAt,
        customer: payment.order?.user?.name || 'Customer',
      }));

      res.status(200).json({
        status: 'success',
        total,
        page,
        pages: Math.ceil(total / limit),
        data: { payments: data },
      });
    } catch (error) {
      next(error);
    }
  };

  refundPayment = async (req, res, next) => {
    try {
      const { id } = req.params;

      const payment = await prisma.payment.findUnique({
        where: { id },
        include: { order: true },
      });

      if (!payment) {
        return res.status(404).json({ status: 'error', message: 'Payment not found' });
      }

      const [updatedPayment] = await prisma.$transaction([
        prisma.payment.update({
          where: { id },
          data: { status: 'REFUNDED' },
        }),
        prisma.order.update({
          where: { id: payment.orderId },
          data: { status: 'REFUNDED' },
        }),
      ]);

      res.status(200).json({
        status: 'success',
        data: { payment: updatedPayment },
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new PaymentController();
