const { z } = require('zod');

const signupSchema = z.object({
  name: z.string({
    required_error: 'Name is required',
  }).min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address').optional(),
  phone: z.string().min(10, 'Phone number must be at least 10 characters').optional(),
  password: z.string({
    required_error: 'Password is required',
  }).min(6, 'Password must be at least 6 characters'),
  role: z.enum(['USER', 'ADMIN']).optional().default('USER'),
}).refine(data => data.email || data.phone, {
  message: 'Either email or phone number is required',
  path: ['email'],
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address').optional(),
  phone: z.string().optional(),
  password: z.string({
    required_error: 'Password is required',
  }),
}).refine(data => data.email || data.phone, {
  message: 'Either email or phone number must be provided to log in',
  path: ['email'],
});

module.exports = {
  signupSchema,
  loginSchema,
};
