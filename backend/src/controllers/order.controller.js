const orderService = require('../services/order.service');

class OrderController {
  createOrder = async (req, res, next) => {
    try {
      const order = await orderService.createOrder(req.user.id, req.body);
      res.status(201).json({
        status: 'success',
        data: {
          order,
          razorpayOrder: order.razorpayOrder,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  getMyOrders = async (req, res, next) => {
    try {
      const { orders, total, page, pages } = await orderService.getMyOrders(req.user.id, req.query);
      res.status(200).json({
        status: 'success',
        results: orders.length,
        total,
        page,
        pages,
        data: { orders },
      });
    } catch (error) {
      next(error);
    }
  };

  getAllOrders = async (req, res, next) => {
    try {
      const { orders, total, page, pages } = await orderService.getAllOrders(req.query);
      res.status(200).json({
        status: 'success',
        results: orders.length,
        total,
        page,
        pages,
        data: { orders },
      });
    } catch (error) {
      next(error);
    }
  };

  getOrderById = async (req, res, next) => {
    try {
      const order = await orderService.getOrderById(req.params.id, req.user.id, req.user.role);
      res.status(200).json({
        status: 'success',
        data: { order },
      });
    } catch (error) {
      next(error);
    }
  };

  updateOrderStatus = async (req, res, next) => {
    try {
      const { status, deliveryPartner, trackingNumber } = req.body;
      const order = await orderService.updateOrderStatus(req.params.id, status, { deliveryPartner, trackingNumber });
      
      // Log audit trail
      const auditService = require('../services/audit.service');
      await auditService.log(
        req.user.id,
        'ORDER_STATUS_UPDATE',
        'Order',
        order.id,
        { status, deliveryPartner, trackingNumber },
        req
      );

      res.status(200).json({
        status: 'success',
        data: { order },
      });
    } catch (error) {
      next(error);
    }
  };

  updateOrderPayment = async (req, res, next) => {
    try {
      const payment = await orderService.updateOrderPayment(req.params.id, req.body);
      res.status(200).json({
        status: 'success',
        data: { payment },
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new OrderController();
