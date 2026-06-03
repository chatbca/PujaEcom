const cartService = require('../services/cart.service');

class CartController {
  getCart = async (req, res, next) => {
    try {
      const cart = await cartService.getCart(req.user.id);
      res.status(200).json({
        status: 'success',
        data: { cart },
      });
    } catch (error) {
      next(error);
    }
  };

  addItemToCart = async (req, res, next) => {
    try {
      const cartItem = await cartService.addItemToCart(req.user.id, req.body);
      res.status(201).json({
        status: 'success',
        data: { cartItem },
      });
    } catch (error) {
      next(error);
    }
  };

  updateCartItem = async (req, res, next) => {
    try {
      const cartItem = await cartService.updateCartItem(req.user.id, req.params.itemId, req.body.quantity);
      res.status(200).json({
        status: 'success',
        data: { cartItem },
      });
    } catch (error) {
      next(error);
    }
  };

  removeCartItem = async (req, res, next) => {
    try {
      await cartService.removeCartItem(req.user.id, req.params.itemId);
      res.status(204).json({
        status: 'success',
        data: null,
      });
    } catch (error) {
      next(error);
    }
  };

  clearCart = async (req, res, next) => {
    try {
      await cartService.clearCart(req.user.id);
      res.status(204).json({
        status: 'success',
        data: null,
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new CartController();
