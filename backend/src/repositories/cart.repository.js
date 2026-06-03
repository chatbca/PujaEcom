const prisma = require('../config/prisma');

class CartRepository {
  async findByUserId(userId) {
    let cart = await prisma.cart.findUnique({
      where: { userId },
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
            pujaBucket: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    // If user has no cart, create it
    if (!cart) {
      cart = await this.createCart(userId);
    }

    return cart;
  }

  async createCart(userId) {
    return prisma.cart.create({
      data: { userId },
      include: {
        items: true,
      },
    });
  }

  async findItemById(itemId) {
    return prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });
  }

  async findItemByProduct(cartId, productId) {
    return prisma.cartItem.findFirst({
      where: { cartId, productId },
    });
  }

  async findItemByBucket(cartId, pujaBucketId) {
    return prisma.cartItem.findFirst({
      where: { cartId, pujaBucketId },
    });
  }

  async addItem(cartId, itemData) {
    return prisma.cartItem.create({
      data: {
        cartId,
        ...itemData,
      },
      include: {
        product: true,
        pujaBucket: true,
      },
    });
  }

  async updateItem(itemId, quantity) {
    return prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
      include: {
        product: true,
        pujaBucket: true,
      },
    });
  }

  async removeItem(itemId) {
    return prisma.cartItem.delete({
      where: { id: itemId },
    });
  }

  async clearCart(cartId) {
    return prisma.cartItem.deleteMany({
      where: { cartId },
    });
  }
}

module.exports = new CartRepository();
