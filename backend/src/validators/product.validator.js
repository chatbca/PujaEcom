const { z } = require('zod');

const createProductSchema = z.object({
  name: z.string({
    required_error: 'Product name is required',
  }).min(2, 'Product name must be at least 2 characters'),
  description: z.string({
    required_error: 'Product description is required',
  }).min(10, 'Description must be at least 10 characters'),
  price: z.number({
    required_error: 'Product price is required',
  }).positive('Price must be greater than 0'),
  compareAtPrice: z.number().positive('Compare-at price must be greater than 0').optional(),
  stock: z.number().int('Stock must be an integer').nonnegative('Stock cannot be negative').default(0),
  categoryId: z.string({
    required_error: 'Category ID is required',
  }).uuid('Invalid Category ID format'),
  isFeatured: z.boolean().optional().default(false),
  isAvailable: z.boolean().optional().default(true),
  images: z.array(z.string().url('Image URL must be valid')).optional().default([]),
});

const updateProductSchema = createProductSchema.partial();

module.exports = {
  createProductSchema,
  updateProductSchema,
};
