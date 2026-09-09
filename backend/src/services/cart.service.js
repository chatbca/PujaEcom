const cartRepository = require('../repositories/cart.repository');
const productRepository = require('../repositories/product.repository');
const prisma = require('../config/prisma'); // needed for direct model checks if any
const AppError = require('../utils/AppError');

class CartService {
  async getCart(userId) {
    const cart = await cartRepository.findByUserId(userId);
    
    // Calculate total price
    let cartTotal = 0;
    const items = cart.items.map(item => {
      let price = 0;
      let name = '';
      let image = '';

      if (item.product) {
        price = parseFloat(item.product.price);
        name = item.product.name;
        image = item.product.images[0]?.url || '';
      } else if (item.pujaBucket) {
        price = parseFloat(item.pujaBucket.price);
        name = item.pujaBucket.name;
        image = item.pujaBucket.image || '';
      }

      const itemTotal = price * item.quantity;
      cartTotal += itemTotal;

      return {
        id: item.id,
        cartId: cart.id,
        productId: item.productId,
        pujaBucketId: item.pujaBucketId,
        name,
        image,
        price,
        quantity: item.quantity,
        total: itemTotal,
        product: item.product,
        pujaBucket: item.pujaBucket,
      };
    });

    return {
      id: cart.id,
      userId: cart.userId,
      items,
      cartTotal,
    };
  }

  async addItemToCart(userId, itemData) {
    const { productId, pujaBucketId, quantity } = itemData;
    const cart = await cartRepository.findByUserId(userId);

    if (productId) {
      const product = await productRepository.findById(productId);
      if (!product) {
        throw new AppError('Product not found', 404);
      }
      if (!product.isAvailable || product.stock < quantity) {
        throw new AppError('Product is out of stock or unavailable', 400);
      }

      // Check if product is already in cart
      const existingItem = await cartRepository.findItemByProduct(cart.id, productId);
      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        if (product.stock < newQuantity) {
          throw new AppError(`Cannot add more items. Only ${product.stock} items in stock.`, 400);
        }
        return cartRepository.updateItem(existingItem.id, newQuantity);
      }

      return cartRepository.addItem(cart.id, { productId, quantity });
    }

    if (pujaBucketId) {
      const bucket = await prisma.pujaBucket.findUnique({
        where: { id: pujaBucketId },
      });
      if (!bucket) {
        throw new AppError('Puja Bucket not found', 404);
      }

      const existingItem = await cartRepository.findItemByBucket(cart.id, pujaBucketId);
      if (existingItem) {
        return cartRepository.updateItem(existingItem.id, existingItem.quantity + quantity);
      }

      return cartRepository.addItem(cart.id, { pujaBucketId, quantity });
    }
  }

  async updateCartItem(userId, itemId, quantity) {
    const item = await cartRepository.findItemById(itemId);
    if (!item) {
      throw new AppError('Cart item not found', 404);
    }
    
    // Verify ownership
    if (item.cart.userId !== userId) {
      throw new AppError('You do not have permission to modify this cart item', 403);
    }

    // Verify stock if product item
    if (item.productId) {
      const product = await productRepository.findById(item.productId);
      if (product.stock < quantity) {
        throw new AppError(`Insufficient stock. Only ${product.stock} items in stock.`, 400);
      }
    }

    return cartRepository.updateItem(itemId, quantity);
  }

  async removeCartItem(userId, itemId) {
    const item = await cartRepository.findItemById(itemId);
    if (!item) {
      throw new AppError('Cart item not found', 404);
    }

    if (item.cart.userId !== userId) {
      throw new AppError('You do not have permission to modify this cart item', 403);
    }

    return cartRepository.removeItem(itemId);
  }

  async clearCart(userId) {
    const cart = await cartRepository.findByUserId(userId);
    return cartRepository.clearCart(cart.id);
  }
}

module.exports = new CartService();
