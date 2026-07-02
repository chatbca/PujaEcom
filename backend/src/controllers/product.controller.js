const productService = require('../services/product.service');

class ProductController {
  createProduct = async (req, res, next) => {
    try {
      const product = await productService.createProduct(req.body);
      res.status(201).json({
        status: 'success',
        data: { product },
      });
    } catch (error) {
      next(error);
    }
  };

  getAllProducts = async (req, res, next) => {
    try {
      const { products, total, page, pages } = await productService.getAllProducts(req.query);
      res.status(200).json({
        status: 'success',
        results: products.length,
        total,
        page,
        pages,
        data: { products },
      });
    } catch (error) {
      next(error);
    }
  };

  getProductById = async (req, res, next) => {
    try {
      const product = await productService.getProductById(req.params.id);
      res.status(200).json({
        status: 'success',
        data: { product },
      });
    } catch (error) {
      next(error);
    }
  };

  getProductBySlug = async (req, res, next) => {
    try {
      const product = await productService.getProductBySlug(req.params.slug);
      res.status(200).json({
        status: 'success',
        data: { product },
      });
    } catch (error) {
      next(error);
    }
  };

  updateProduct = async (req, res, next) => {
    try {
      const oldProduct = await productService.getProductById(req.params.id);
      const product = await productService.updateProduct(req.params.id, req.body);

      // Log audit trail if price or stock changed
      const priceChanged = req.body.price !== undefined && Number(req.body.price) !== Number(oldProduct.price);
      const stockChanged = req.body.stock !== undefined && Number(req.body.stock) !== Number(oldProduct.stock);

      if (priceChanged || stockChanged) {
        const auditService = require('../services/audit.service');
        const payload = {};
        if (priceChanged) payload.price = { old: Number(oldProduct.price), new: Number(req.body.price) };
        if (stockChanged) payload.stock = { old: Number(oldProduct.stock), new: Number(req.body.stock) };

        await auditService.log(
          req.user.id,
          'PRODUCT_UPDATE',
          'Product',
          product.id,
          payload,
          req
        );
      }

      res.status(200).json({
        status: 'success',
        data: { product },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteProduct = async (req, res, next) => {
    try {
      await productService.deleteProduct(req.params.id);
      res.status(204).json({
        status: 'success',
        data: null,
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new ProductController();
