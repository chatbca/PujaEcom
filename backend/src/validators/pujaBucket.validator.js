const { z } = require('zod');

const pujaBucketItemSchema = z.object({
  productId: z.string({
    required_error: 'Product ID is required',
  }).uuid('Invalid Product ID format'),
  quantity: z.number().int('Quantity must be an integer').positive('Quantity must be at least 1'),
});

const createPujaBucketSchema = z.object({
  name: z.string({
    required_error: 'Puja bucket name is required',
  }).min(2, 'Name must be at least 2 characters'),
  description: z.string({
    required_error: 'Puja bucket description is required',
  }).min(10, 'Description must be at least 10 characters'),
  image: z.string().url('Image must be a valid URL').optional().or(z.literal('')),
  price: z.number().positive('Price must be greater than 0').optional(),
  discountPercentage: z.number().min(0).max(100).optional().default(0),
  items: z.array(pujaBucketItemSchema).min(1, 'A puja bucket must contain at least 1 item'),
});

const updatePujaBucketSchema = createPujaBucketSchema.partial();

module.exports = {
  createPujaBucketSchema,
  updatePujaBucketSchema,
};
