const prisma = require('../config/prisma');

const toNumber = (value) => Number(value || 0);

// IST = UTC+5:30 = 330 minutes offset
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/**
 * Returns the start of the current day in IST, as a UTC Date object.
 * e.g. if IST is 2026-07-01 14:00, returns 2026-06-30T18:30:00.000Z (midnight IST in UTC)
 */
const getStartOfDayIST = () => {
  const nowUtc = Date.now();
  const nowIst = nowUtc + IST_OFFSET_MS;
  const istDate = new Date(nowIst);
  // Zero out hours in IST space
  istDate.setUTCHours(0, 0, 0, 0);
  // Convert back to UTC
  return new Date(istDate.getTime() - IST_OFFSET_MS);
};

/**
 * Returns the start of the current month in IST, as a UTC Date object.
 */
const getStartOfMonthIST = () => {
  const nowUtc = Date.now();
  const nowIst = nowUtc + IST_OFFSET_MS;
  const istDate = new Date(nowIst);
  istDate.setUTCDate(1);
  istDate.setUTCHours(0, 0, 0, 0);
  return new Date(istDate.getTime() - IST_OFFSET_MS);
};

/**
 * Returns the start-of-month dates for the last 6 calendar months in IST.
 */
const getSixMonthWindow = () => {
  const now = new Date(Date.now() + IST_OFFSET_MS); // now in IST space
  const months = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    months.push({
      key: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
      year: d.getUTCFullYear(),
      month: d.getUTCMonth(),
    });
  }
  return months;
};

class AdminController {
  getDashboardOverview = async (req, res, next) => {
    try {
      const startOfDay   = getStartOfDayIST();
      const startOfMonth = getStartOfMonthIST();
      const months       = getSixMonthWindow();

      const [
        revenueTodayAgg,
        revenueMonthAgg,
        ordersToday,
        pendingOrders,
        deliveredOrders,
        activeCustomers,
        inventoryAlerts,
        activeOffers,
        allOrders,
        orderItems,
        bucketItems,
        recentOrders,
      ] = await Promise.all([
        // Today revenue (IST-aware boundary)
        prisma.order.aggregate({
          where: { createdAt: { gte: startOfDay }, status: { not: 'CANCELLED' } },
          _sum: { totalAmount: true },
        }),
        // This-month revenue
        prisma.order.aggregate({
          where: { createdAt: { gte: startOfMonth }, status: { not: 'CANCELLED' } },
          _sum: { totalAmount: true },
        }),
        // Orders placed today
        prisma.order.count({ where: { createdAt: { gte: startOfDay } } }),
        // Pending orders
        prisma.order.count({ where: { status: 'PENDING' } }),
        // Delivered orders (all-time for conversion rate)
        prisma.order.count({ where: { status: 'DELIVERED' } }),
        // Active customers = users who have at least 1 order
        prisma.user.count({ where: { orders: { some: {} } } }),
        // Low-stock alerts: products with stock <= 10
        prisma.product.count({ where: { stock: { lte: 10 }, isArchived: false, isAvailable: true } }),
        // Active offers
        prisma.offer.count({ where: { isActive: true } }),
        // All orders (for monthly chart + status breakdown)
        prisma.order.findMany({
          select: { id: true, totalAmount: true, status: true, createdAt: true },
        }),
        // Order items for top-selling products
        prisma.orderItem.findMany({
          select: {
            quantity: true,
            productId: true,
            product: { select: { id: true, name: true, stock: true } },
          },
        }),
        // Order items for top-selling kits
        prisma.orderItem.findMany({
          select: {
            quantity: true,
            pujaBucketId: true,
            pujaBucket: { select: { id: true, name: true, price: true } },
          },
        }),
        // 5 most recent orders with customer name â€” real data for dashboard widget
        prisma.order.findMany({
          take: 5,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            orderNumber: true,
            totalAmount: true,
            status: true,
            createdAt: true,
            user: { select: { name: true } },
          },
        }),
      ]);

      // --- Top-selling products aggregation ---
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

      // --- Top-selling kits aggregation ---
      const bucketSales = new Map();
      bucketItems.forEach((item) => {
        if (!item.pujaBucketId || !item.pujaBucket) return;
        const current = bucketSales.get(item.pujaBucketId) || {
          id: item.pujaBucket.id,
          name: item.pujaBucket.name,
          sold: 0,
          price: toNumber(item.pujaBucket.price),
        };
        current.sold += item.quantity;
        bucketSales.set(item.pujaBucketId, current);
      });

      // --- Monthly revenue chart (IST UTC-month match) ---
      const monthlyRevenue = months.map(({ label, year, month }) => {
        const orderValue = allOrders
          .filter((order) => {
            const created = new Date(order.createdAt);
            return created.getUTCFullYear() === year && created.getUTCMonth() === month;
          })
          .reduce((sum, order) => sum + toNumber(order.totalAmount), 0);
        return { label, revenue: orderValue };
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

      const delivered      = deliveredOrders;
      const conversionRate = allOrders.length > 0
        ? Number(((delivered / allOrders.length) * 100).toFixed(2))
        : 0;

      // Shape recent orders for the dashboard widget
      const recentOrdersFormatted = recentOrders.map((o) => ({
        id: o.orderNumber || o.id,
        customer: o.user?.name || 'Unknown',
        total: toNumber(o.totalAmount),
        status: o.status,
        createdAt: o.createdAt,
      }));

      res.status(200).json({
        status: 'success',
        data: {
          overview: {
            revenueToday:     toNumber(revenueTodayAgg._sum.totalAmount),
            revenueThisMonth: toNumber(revenueMonthAgg._sum.totalAmount),
            ordersToday,
            pendingOrders,
            deliveredOrders,
            activeCustomers,
            inventoryAlerts,
            activeOffers,
            topSellingProducts,
            topSellingKits,
            recentOrders: recentOrdersFormatted,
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

  /**
   * Finance overview â€” aggregates Payment and Order data for the Finance page.
   * Returns: monthly revenue+refunds, payment method breakdown, KPI totals.
   */
  getFinanceOverview = async (req, res, next) => {
    try {
      const months = getSixMonthWindow();
      const sixMonthsAgo = new Date(Date.UTC(
        new Date(Date.now() + IST_OFFSET_MS).getUTCFullYear(),
        new Date(Date.now() + IST_OFFSET_MS).getUTCMonth() - 5,
        1,
      ));

      const [payments, refundedOrders] = await Promise.all([
        prisma.payment.findMany({
          where: { createdAt: { gte: sixMonthsAgo } },
          select: { amount: true, method: true, status: true, createdAt: true },
        }),
        prisma.order.findMany({
          where: { status: { in: ['RETURNED', 'REFUNDED', 'CANCELLED'] }, updatedAt: { gte: sixMonthsAgo } },
          select: { totalAmount: true, updatedAt: true },
        }),
      ]);

      // Monthly revenue + refunds
      const monthlyData = months.map(({ label, year, month }) => {
        const revenue = payments
          .filter((p) => {
            const d = new Date(p.createdAt);
            return p.status === 'COMPLETED' && d.getUTCFullYear() === year && d.getUTCMonth() === month;
          })
          .reduce((s, p) => s + toNumber(p.amount), 0);

        const refunds = refundedOrders
          .filter((o) => {
            const d = new Date(o.updatedAt);
            return d.getUTCFullYear() === year && d.getUTCMonth() === month;
          })
          .reduce((s, o) => s + toNumber(o.totalAmount), 0);

        return { month: label, revenue, refunds };
      });

      // Payment method breakdown (completed payments only)
      const methodMap = {};
      payments
        .filter((p) => p.status === 'COMPLETED')
        .forEach((p) => {
          methodMap[p.method] = (methodMap[p.method] || 0) + toNumber(p.amount);
        });
      const methodBreakdown = Object.entries(methodMap).map(([method, amount]) => ({ method, amount }));

      const totalRevenue = monthlyData.reduce((s, m) => s + m.revenue, 0);
      const totalRefunds = monthlyData.reduce((s, m) => s + m.refunds, 0);
      const gstCollected = Math.round(totalRevenue * 0.05);
      const netRevenue   = totalRevenue - totalRefunds - gstCollected;

      res.status(200).json({
        status: 'success',
        data: {
          totalRevenue,
          netRevenue,
          totalRefunds,
          gstCollected,
          monthlyData,
          methodBreakdown,
        },
      });
    } catch (error) {
      next(error);
    }
  };
  getAuditLogs = async (req, res, next) => {
    try {
      const page = req.query.page ? parseInt(req.query.page, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit, 10) : 20;
      const skip = (page - 1) * limit;

      const [logs, total] = await Promise.all([
        prisma.auditLog.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            actor: { select: { id: true, name: true, email: true } },
          },
        }),
        prisma.auditLog.count(),
      ]);

      res.status(200).json({
        status: 'success',
        total,
        page,
        pages: Math.ceil(total / limit),
        data: { logs },
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new AdminController();

