const categoryRepository = require('../repositories/category.repository');
const slugify = require('../utils/slugify');
const AppError = require('../utils/AppError');

class CategoryService {
  async createCategory(categoryData) {
    const slug = categoryData.slug || slugify(categoryData.name);
    
    // Check if category name or slug already exists
    const existingSlug = await categoryRepository.findBySlug(slug);
    if (existingSlug) {
      throw new AppError('Category with this name or slug already exists', 400);
    }

    return categoryRepository.create({
      ...categoryData,
      slug,
    });
  }

  async getAllCategories(query = {}) {
    const options = {
      page: query.page ? parseInt(query.page, 10) : 1,
      limit: query.limit ? parseInt(query.limit, 10) : 10,
      search: query.search,
    };

    if (query.sort) {
      const [field, order] = query.sort.split(':');
      options.orderBy = { [field]: order || 'asc' };
    }

    return categoryRepository.findAll(options);
  }

  async getCategoryById(id) {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new AppError('Category not found', 404);
    }
    return category;
  }

  async getCategoryBySlug(slug) {
    const category = await categoryRepository.findBySlug(slug);
    if (!category) {
      throw new AppError('Category not found', 404);
    }
    return category;
  }

  async updateCategory(id, updateData) {
    // Check if category exists
    await this.getCategoryById(id);

    let slug = updateData.slug;
    if (updateData.name && !slug) {
      slug = slugify(updateData.name);
    }

    if (slug) {
      const existingSlug = await categoryRepository.findBySlug(slug);
      if (existingSlug && existingSlug.id !== id) {
        throw new AppError('Category with this slug/name already exists', 400);
      }
      updateData.slug = slug;
    }

    return categoryRepository.update(id, updateData);
  }

  async deleteCategory(id) {
    const category = await this.getCategoryById(id);
    
    // Check if category has products
    if (category.products && category.products.length > 0) {
      throw new AppError('Cannot delete category. It contains active products.', 400);
    }

    return categoryRepository.delete(id);
  }
}

module.exports = new CategoryService();
