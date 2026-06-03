const productRepository = require('../repositories/product.repository');
const categoryRepository = require('../repositories/category.repository');
const slugify = require('../utils/slugify');
const AppError = require('../utils/AppError');

class ProductService {
  async createProduct(data) {
    const { images, ...productData } = data;

    // Check if category exists
    const category = await categoryRepository.findById(productData.categoryId);
    if (!category) {
      throw new AppError('Category not found', 400);
    }

    // Auto-generate slug
    const slug = productData.slug || slugify(productData.name);
    
    // Check if slug is unique
    const existingProduct = await productRepository.findBySlug(slug);
    if (existingProduct) {
      throw new AppError('Product with this name or slug already exists', 400);
    }

    return productRepository.create({
      ...productData,
      slug,
    }, images);
  }

  async getAllProducts(query) {
    const options = {
      page: query.page ? parseInt(query.page, 10) : 1,
      limit: query.limit ? parseInt(query.limit, 10) : 10,
      categoryId: query.categoryId,
      search: query.search,
      isFeatured: query.isFeatured === 'true' ? true : query.isFeatured === 'false' ? false : undefined,
    };

    if (query.minPrice) {
      options.minPrice = parseFloat(query.minPrice);
    }
    if (query.maxPrice) {
      options.maxPrice = parseFloat(query.maxPrice);
    }

    // Sort order
    if (query.sort) {
      const [field, order] = query.sort.split(':');
      options.orderBy = { [field]: order || 'asc' };
    }

    return productRepository.findAll(options);
  }

  async getProductById(id) {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return product;
  }

  async getProductBySlug(slug) {
    const product = await productRepository.findBySlug(slug);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return product;
  }

  async updateProduct(id, data) {
    // Check if product exists
    const product = await this.getProductById(id);

    const { images, ...updateData } = data;

    if (updateData.categoryId) {
      const category = await categoryRepository.findById(updateData.categoryId);
      if (!category) {
        throw new AppError('Category not found', 400);
      }
    }

    let slug = updateData.slug;
    if (updateData.name && !slug) {
      slug = slugify(updateData.name);
    }

    if (slug) {
      const existingProduct = await productRepository.findBySlug(slug);
      if (existingProduct && existingProduct.id !== id) {
        throw new AppError('Product with this slug/name already exists', 400);
      }
      updateData.slug = slug;
    }

    return productRepository.update(id, updateData, images);
  }

  async deleteProduct(id) {
    await this.getProductById(id);
    return productRepository.delete(id);
  }
}

module.exports = new ProductService();
