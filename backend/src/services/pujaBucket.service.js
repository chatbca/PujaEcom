const pujaBucketRepository = require('../repositories/pujaBucket.repository');
const productRepository = require('../repositories/product.repository');
const AppError = require('../utils/AppError');

class PujaBucketService {
  /**
   * Helper to compute dynamic pricing and savings from items list.
   * @private
   */
  async _calculateBucketPrice(items, discountPercentage = 0, customPrice) {
    let originalPrice = 0;

    for (const item of items) {
      const product = await productRepository.findById(item.productId);
      if (!product) {
        throw new AppError(`Product not found with ID: ${item.productId}`, 400);
      }
      originalPrice += parseFloat(product.price) * item.quantity;
    }

    let finalPrice = 0;
    if (customPrice !== undefined) {
      finalPrice = customPrice;
    } else {
      // Calculate price based on discount percentage
      const discountAmount = originalPrice * (discountPercentage / 100);
      finalPrice = originalPrice - discountAmount;
    }

    const savings = originalPrice - finalPrice;

    return {
      price: finalPrice,
      originalPrice,
      savings: savings > 0 ? savings : 0,
    };
  }

  async createPujaBucket(data) {
    const { items, discountPercentage, price: customPrice, ...bucketData } = data;

    // Calculate dynamic pricing
    const pricing = await this._calculateBucketPrice(items, discountPercentage, customPrice);

    // Storing calculated price
    const finalData = {
      ...bucketData,
      price: pricing.price,
    };

    return pujaBucketRepository.create(finalData, items);
  }

  async getAllPujaBuckets(query) {
    const options = {
      page: query.page ? parseInt(query.page, 10) : 1,
      limit: query.limit ? parseInt(query.limit, 10) : 10,
      search: query.search,
    };

    if (query.minPrice) {
      options.minPrice = parseFloat(query.minPrice);
    }
    if (query.maxPrice) {
      options.maxPrice = parseFloat(query.maxPrice);
    }

    if (query.sort) {
      const [field, order] = query.sort.split(':');
      options.orderBy = { [field]: order || 'asc' };
    }

    return pujaBucketRepository.findAll(options);
  }

  async getPujaBucketById(id) {
    const bucket = await pujaBucketRepository.findById(id);
    if (!bucket) {
      throw new AppError('Puja Bucket not found', 404);
    }

    // Attach dynamic pricing context to return payload
    let originalPrice = 0;
    const items = bucket.items.map(item => {
      const price = parseFloat(item.product.price);
      originalPrice += price * item.quantity;
      return item;
    });

    const finalPrice = parseFloat(bucket.price);
    const savings = originalPrice - finalPrice;

    return {
      ...bucket,
      originalPrice,
      savings: savings > 0 ? savings : 0,
    };
  }

  async updatePujaBucket(id, data) {
    // Check if bucket exists
    const existing = await this.getPujaBucketById(id);

    const { items, discountPercentage, price: customPrice, ...bucketData } = data;

    let finalData = { ...bucketData };

    // Recalculate price if items, discount, or customPrice is updated
    if (items || discountPercentage !== undefined || customPrice !== undefined) {
      const itemsList = items || existing.items;
      const pct = discountPercentage !== undefined ? discountPercentage : 0;
      
      const pricing = await this._calculateBucketPrice(itemsList, pct, customPrice);
      finalData.price = pricing.price;
    }

    return pujaBucketRepository.update(id, finalData, items);
  }

  async deletePujaBucket(id) {
    await this.getPujaBucketById(id);
    return pujaBucketRepository.delete(id);
  }
}

module.exports = new PujaBucketService();
