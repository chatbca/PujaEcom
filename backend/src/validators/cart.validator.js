const { z } = require('zod');

const addItemSchema = z.object({
  productId: z.string().uuid('Invalid Product ID').optional(),
  pujaBucketId: z.string().uuid('Invalid Puja Bucket ID').optional(),
  quantity: z.number().int('Quantity must be an integer').positive('Quantity must be at least 1').default(1),
}).refine(data => (data.productId || data.pujaBucketId) && !(data.productId && data.pujaBucketId), {
  message: 'Must provide either productId or pujaBucketId, but not both',
  path: ['productId'],
});

const updateItemSchema = z.object({
  quantity: z.number().int('Quantity must be an integer').positive('Quantity must be at least 1'),
});

module.exports = {
  addItemSchema,
  updateItemSchema,
};
