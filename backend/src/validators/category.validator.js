const { z } = require('zod');

const createCategorySchema = z.object({
  name: z.string({
    required_error: 'Category name is required',
  }).min(2, 'Category name must be at least 2 characters'),
  slug: z.string().optional(),
  description: z.string().optional(),
  image: z.string().url('Image must be a valid URL').optional().or(z.literal('')),
  parentId: z.string().uuid('Invalid parent category ID').optional().or(z.literal('')),
  bannerImage: z.string().url('Banner must be a valid URL').optional().or(z.literal('')),
  thumbnailImage: z.string().url('Thumbnail must be a valid URL').optional().or(z.literal('')),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  seoUrl: z.string().optional(),
  sortOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
});

const updateCategorySchema = createCategorySchema.partial();

module.exports = {
  createCategorySchema,
  updateCategorySchema,
};
