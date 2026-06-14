const prisma = require('../config/prisma');

const toNumber = (value) => Number(value || 0);

const getStartOfDay = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

const getStartOfMonth = () => {
  const date = new Date();
  date.setDate(1);
  date.setHours(0, 0, 0, 0);
  return date;
};

const getSixMonthWindow = () => {
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleString('en-US', { month: 'short' }),
      year: d.getFullYear(),
      month: d.getMonth(),
    });
  }
  return months;
};

class AdminController {
  getDashboardOverview = async (req, res, next) => {
    try {
      const startOfDay = getStartOfDay();
      const startOfMonth = getStartOfMonth();
      const months = getSixMonthWindow();

      const [
        revenueTodayAgg,
        revenueMonthAgg,
        ordersToday,
        pendingOrders,
        deliveredOrders,
        activeCustomers,
        inventoryAlerts,
        allOrders,
        allProducts,
        allBuckets,
        orderItems,
        bucketItems,
      ] = await Promise.all([
        prisma.order.aggregate({
          where: { createdAt: { gte: startOfDay } },
          _sum: { totalAmount: true },
        }),
        prisma.order.aggregate({
          where: { createdAt: { gte: startOfMonth } },
          _sum: { totalAmount: true },
        }),
        prisma.order.count({ where: { createdAt: { gte: startOfDay } } }),
        prisma.order.count({ where: { status: 'PENDING' } }),
        prisma.order.count({ where: { status: 'DELIVERED' } }),
        prisma.user.count({ where: { orders: { some: {} } } }),
        prisma.product.count({ where: { stock: { lte: 10 } } }),
        prisma.order.findMany({
          select: {
            id: true,
            totalAmount: true,
            status: true,
            createdAt: true,
          },
        }),
        prisma.product.findMany({
          select: { id: true, name: true, stock: true, price: true, images: true },
        }),
        prisma.pujaBucket.findMany({
          select: { id: true, name: true, price: true, image: true },
        }),
        prisma.orderItem.findMany({
          select: {
            quantity: true,
            productId: true,
            product: { select: { id: true, name: true, stock: true } },
          },
        }),
        prisma.orderItem.findMany({
          select: {
            quantity: true,
            pujaBucketId: true,
            pujaBucket: { select: { id: true, name: true, price: true } },
          },
        }),
      ]);

      const productSales = new Map();
      orderItems.forEach((item) => {
        if (!item.productId || !item.product) return;
        const current = productSales.get(item.productId) || {
          id: item.product.id,
          name: item.product.name,
          sold: 0,
          stock: item.product.stock,
        };
        current.sold += item.quantity;
        productSales.set(item.productId, current);
      });

      const bucketSales = new Map();
      bucketItems.forEach((item) => {
        if (!item.pujaBucketId || !item.pujaBucket) return;
        const current = bucketSales.get(item.pujaBucketId) || {
          id: item.pujaBucket.id,
          name: item.pujaBucket.name,
          sold: 0,
          price: item.pujaBucket.price,
        };
        current.sold += item.quantity;
        bucketSales.set(item.pujaBucketId, current);
      });

      const monthlyRevenue = months.map(({ label, year, month }) => {
        const orderValue = allOrders
          .filter((order) => {
            const created = new Date(order.createdAt);
            return created.getFullYear() === year && created.getMonth() === month;
          })
          .reduce((sum, order) => sum + toNumber(order.totalAmount), 0);

        return {
          label,
          revenue: orderValue,
        };
      });

      const statusBreakdown = ['PENDING', 'CONFIRMED', 'PACKED', 'DISPATCHED', 'DELIVERED', 'CANCELLED', 'RETURNED', 'REFUNDED']
        .map((status) => ({
          status,
          count: allOrders.filter((order) => order.status === status).length,
        }))
        .filter((item) => item.count > 0);

      const topSellingProducts = Array.from(productSales.values())
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 5);

      const topSellingKits = Array.from(bucketSales.values())
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 5);

      const delivered = deliveredOrders;
      const conversionRate = allOrders.length > 0 ? Number(((delivered / allOrders.length) * 100).toFixed(2)) : 0;

      res.status(200).json({
        status: 'success',
        data: {
          overview: {
            revenueToday: toNumber(revenueTodayAgg._sum.totalAmount),
            revenueThisMonth: toNumber(revenueMonthAgg._sum.totalAmount),
            ordersToday,
            pendingOrders,
            deliveredOrders,
            activeCustomers,
            inventoryAlerts,
            topSellingProducts,
            topSellingKits,
            conversionMetrics: {
              deliveredOrders: delivered,
              totalOrders: allOrders.length,
              conversionRate,
            },
            monthlyRevenue,
            statusBreakdown,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new AdminController();
