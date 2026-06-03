const { z } = require('zod');

const createAddressSchema = z.object({
  name: z.string({
    required_error: 'Full name is required',
  }).min(2, 'Name must be at least 2 characters'),
  phone: z.string({
    required_error: 'Phone number is required',
  }).min(10, 'Phone number must be at least 10 characters'),
  streetAddress: z.string({
    required_error: 'Street address is required',
  }).min(5, 'Street address must be at least 5 characters'),
  city: z.string({
    required_error: 'City is required',
  }).min(2, 'City must be at least 2 characters'),
  state: z.string({
    required_error: 'State is required',
  }).min(2, 'State must be at least 2 characters'),
  postalCode: z.string({
    required_error: 'Postal code is required',
  }).min(6, 'Postal code must be at least 6 characters'),
  country: z.string().optional().default('India'),
  isDefault: z.boolean().optional().default(false),
});

const updateAddressSchema = createAddressSchema.partial();

module.exports = {
  createAddressSchema,
  updateAddressSchema,
};
