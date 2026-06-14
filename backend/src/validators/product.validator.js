const { z } = require('zod');

const createProductSchema = z.object({
  name: z.string({
    required_error: 'Product name is required',
  }).min(2, 'Product name must be at least 2 characters'),
  description: z.string({
    required_error: 'Product description is required',
  }).min(10, 'Description must be at least 10 characters'),
  sku: z.string().optional().or(z.literal('')),
  subcategory: z.string().optional().or(z.literal('')),
  brand: z.string().optional().or(z.literal('')),
  specifications: z.any().optional(),
  price: z.number({
    required_error: 'Product price is required',
  }).positive('Price must be greater than 0'),
  mrp: z.number().positive('MRP must be greater than 0').optional(),
  sellingPrice: z.number().positive('Selling price must be greater than 0').optional(),
  compareAtPrice: z.number().positive('Compare-at price must be greater than 0').optional(),
  gst: z.number().min(0).optional(),
  weight: z.number().min(0).optional(),
  unit: z.string().optional().or(z.literal('')),
  stock: z.number({
    required_error: 'Stock is required',
  }).int('Stock must be an integer').nonnegative('Stock cannot be negative').default(0),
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
