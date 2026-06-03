const categoryService = require('../services/category.service');

class CategoryController {
  createCategory = async (req, res, next) => {
    try {
      const category = await categoryService.createCategory(req.body);
      res.status(201).json({
        status: 'success',
        data: { category },
      });
    } catch (error) {
      next(error);
    }
  };

  getAllCategories = async (req, res, next) => {
    try {
      const { categories, total, page, pages } = await categoryService.getAllCategories(req.query);
      res.status(200).json({
        status: 'success',
        results: categories.length,
        total,
        page,
        pages,
        data: { categories },
      });
    } catch (error) {
      next(error);
    }
  };

  getCategoryById = async (req, res, next) => {
    try {
      const category = await categoryService.getCategoryById(req.params.id);
      res.status(200).json({
        status: 'success',
        data: { category },
      });
    } catch (error) {
      next(error);
    }
  };

  getCategoryBySlug = async (req, res, next) => {
    try {
      const category = await categoryService.getCategoryBySlug(req.params.slug);
      res.status(200).json({
        status: 'success',
        data: { category },
      });
    } catch (error) {
      next(error);
    }
  };

  updateCategory = async (req, res, next) => {
    try {
      const category = await categoryService.updateCategory(req.params.id, req.body);
      res.status(200).json({
        status: 'success',
        data: { category },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteCategory = async (req, res, next) => {
    try {
      await categoryService.deleteCategory(req.params.id);
      res.status(204).json({
        status: 'success',
        data: null,
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new CategoryController();
