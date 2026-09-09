const orderRepository = require('../repositories/order.repository');
const cartRepository = require('../repositories/cart.repository');
const addressRepository = require('../repositories/address.repository');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

class OrderService {
  async createOrder(userId, orderData) {
    const { addressId, paymentMethod = 'COD' } = orderData;
    const normalizedMethod = ['RAZORPAY', 'UPI', 'CARD'].includes(paymentMethod) ? 'RAZORPAY' : paymentMethod;

    if (!['COD', 'RAZORPAY'].includes(normalizedMethod)) {
      throw new AppError(`Unsupported payment method: ${paymentMethod}. Supported methods are COD and RAZORPAY.`, 400);
    }

    // 1. Verify Shipping Address
    const address = await addressRepository.findById(addressId);
    if (!address) {
      throw new AppError('Shipping address not found', 404);
    }
    if (address.userId !== userId) {
      throw new AppError('You do not have permission to use this address', 403);
    }

    // 2. Retrieve Cart & Items
    const cart = await cartRepository.findByUserId(userId);
    if (!cart.items || cart.items.length === 0) {
      throw new AppError('Cannot place order. Your cart is empty.', 400);
    }

    // 3. Perform Order Creation and Stock Deduction in a Database Transaction
    const order = await prisma.$transaction(async (tx) => {
      let totalAmount = 0;
      const orderItemsToCreate = [];
      const stockUpdates = [];

      // Validate stock and accumulate pricing
      for (const item of cart.items) {
        if (item.productId) {
          // Fetch product directly using transaction client to ensure isolation level
          const product = await tx.product.findUnique({
            where: { id: item.productId },
          });

          if (!product) {
            throw new AppError(`Product not found: ${item.productId}`, 404);
          }

          if (!product.isAvailable || product.stock < item.quantity) {
            throw new AppError(
              `Insufficient stock for product: ${product.name}. Only ${product.stock} items left.`,
              400
            );
          }

          const itemPrice = parseFloat(product.price);
          totalAmount += itemPrice * item.quantity;

          orderItemsToCreate.push({
            productId: item.productId,
            quantity: item.quantity,
            price: itemPrice,
          });

          // Prepare stock deduction
          stockUpdates.push(
            tx.product.update({
              where: { id: item.productId },
              data: {
                stock: {
                  decrement: item.quantity,
                },
              },
            })
          );
        } else if (item.pujaBucketId) {
          const bucket = await tx.pujaBucket.findUnique({
            where: { id: item.pujaBucketId },
          });

          if (!bucket) {
            throw new AppError(`Puja Bucket not found: ${item.pujaBucketId}`, 404);
          }

          const itemPrice = parseFloat(bucket.price);
          totalAmount += itemPrice * item.quantity;

          orderItemsToCreate.push({
            pujaBucketId: item.pujaBucketId,
            quantity: item.quantity,
            price: itemPrice,
          });
        }
      }

      // Execute stock deductions
      await Promise.all(stockUpdates);

      // Check COD limit if COD is used
      if (normalizedMethod === 'COD') {
        const codSetting = await tx.storeSetting.findUnique({
          where: { key: 'COD_MAX_LIMIT' },
        });
        const codLimit = codSetting && codSetting.value ? Number(codSetting.value) : 5000;
        if (totalAmount > codLimit) {
          throw new AppError(`Cash on Delivery (COD) is capped at a maximum of ₹${codLimit}.`, 400);
        }
      }

      // Create Order
      const newOrder = await tx.order.create({
        data: {
          userId,
          addressId,
          totalAmount,
          items: {
            create: orderItemsToCreate,
          },
        },
        include: {
          items: true,
        },
      });

      // Create initial Payment entry
      await tx.payment.create({
        data: {
          orderId: newOrder.id,
          method: normalizedMethod,
          amount: totalAmount,
          status: 'PENDING',
        },
      });

      // Clear the user's cart items
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return newOrder;
    });

    // 4. Handle Razorpay Order Creation if online payment selected
    let razorpayOrderData = null;
    if (normalizedMethod === 'RAZORPAY') {
      try {
        const { getRazorpayInstance } = require('../config/razorpay');
        const razorpay = getRazorpayInstance();
        const rzpAmountInPaise = Math.round(Number(order.totalAmount) * 100);

        const rzpOrder = await razorpay.orders.create({
          amount: rzpAmountInPaise,
          currency: 'INR',
          receipt: order.orderNumber,
          notes: {
            orderId: order.id,
            userId,
          },
        });

        // Update payment with Razorpay Order ID as gatewayReference
        await prisma.payment.update({
          where: { orderId: order.id },
          data: {
            gatewayReference: rzpOrder.id,
          },
        });

        razorpayOrderData = {
          id: rzpOrder.id,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_TZpwFUaag8MfCo',
        };
      } catch (err) {
        console.error('Razorpay order creation error:', err);
        throw new AppError('Failed to initiate Razorpay payment order: ' + (err.error?.description || err.message), 502);
      }
    }

    // Return the created order with complete populated models and razorpayOrder
    const populatedOrder = await orderRepository.findById(order.id);
    return {
      ...populatedOrder,
      razorpayOrder: razorpayOrderData,
    };
  }

  async getOrderById(id, userId, role) {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new AppError('Order not found', 404);
    }
    // Users can only view their own orders. Admins can view all.
    if (role !== 'ADMIN' && order.userId !== userId) {
      throw new AppError('You do not have permission to view this order', 403);
    }
    return order;
  }

  async getMyOrders(userId, query) {
    const options = {
      page: query.page ? parseInt(query.page, 10) : 1,
      limit: query.limit ? parseInt(query.limit, 10) : 10,
      userId,
      status: query.status,
    };
    return orderRepository.findAll(options);
  }

  async getAllOrders(query) {
    const options = {
      page: query.page ? parseInt(query.page, 10) : 1,
      limit: query.limit ? parseInt(query.limit, 10) : 10,
      status: query.status,
    };
    return orderRepository.findAll(options);
  }

  async updateOrderStatus(id, status, deliveryData = {}) {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      // Stock rollback: when cancelling an order, restore stock for product items
      if (status === 'CANCELLED' && order.status !== 'CANCELLED') {
        const items = await tx.orderItem.findMany({
          where: { orderId: id, productId: { not: null } },
          select: { productId: true, quantity: true },
        });

        await Promise.all(
          items
            .filter((item) => item.productId)
            .map((item) =>
              tx.product.update({
                where: { id: item.productId },
                data: { stock: { increment: item.quantity } },
              })
            )
        );
      }

      const dataToUpdate = { status, updatedAt: new Date() };
      if (deliveryData.deliveryPartner !== undefined) dataToUpdate.deliveryPartner = deliveryData.deliveryPartner;
      if (deliveryData.trackingNumber !== undefined) dataToUpdate.trackingNumber = deliveryData.trackingNumber;
      if (status === 'DELIVERED') dataToUpdate.deliveredAt = new Date();

      return tx.order.update({
        where: { id },
        data: dataToUpdate,
        include: {
          items: { include: { product: true, pujaBucket: true } },
          address: true,
          payment: true,
          user: { select: { id: true, name: true, email: true, phone: true } },
        },
      });
    });

    return updatedOrder;
  }

  async updateOrderPayment(id, paymentData) {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new AppError('Order not found', 404);
    }
    return orderRepository.updatePayment(id, paymentData);
  }
}

module.exports = new OrderService();
