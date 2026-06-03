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
      const product = await productService.updateProduct(req.params.id, req.body);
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
