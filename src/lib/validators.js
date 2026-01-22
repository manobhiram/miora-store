import { z } from 'zod';

// User validation schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// Product validation schemas
export const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  shortDescription: z.string().optional(),
  price: z.number().positive('Price must be a positive number'),
  salePrice: z.number().positive().optional(),
  category: z.string().min(1, 'Category is required'),
  sku: z.string().min(1, 'SKU is required'),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  material: z.string().optional(),
  color: z.string().optional(),
  dimensions: z.object({
    length: z.number().positive().optional(),
    width: z.number().positive().optional(),
    height: z.number().positive().optional(),
    unit: z.string().default('inches'),
  }).optional(),
  weight: z.object({
    value: z.number().positive().optional(),
    unit: z.string().default('lbs'),
  }).optional(),
});

// Enhanced product schema for creation (with all fields)
export const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  shortDescription: z.string().max(500).optional(),
  price: z.number().positive('Price must be positive'),
  salePrice: z.number().positive().optional().nullable(),
  category: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID'),
  sku: z.string().min(1, 'SKU is required').max(50),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  mainImage: z.string().min(1, 'Main image is required').refine(
    (val) => val.startsWith('/') || val.startsWith('http://') || val.startsWith('https://'),
    'Main image must be a valid URL or path'
  ),
  images: z.array(z.string().refine(
    (val) => val.startsWith('/') || val.startsWith('http://') || val.startsWith('https://'),
    'Images must be valid URLs or paths'
  )).max(8).optional(),
  material: z.string().max(100).optional(),
  color: z.string().max(50).optional(),
  dimensions: z.object({
    length: z.number().positive().optional(),
    width: z.number().positive().optional(),
    height: z.number().positive().optional(),
    unit: z.enum(['inches', 'cm']).default('inches'),
  }).optional(),
  weight: z.object({
    value: z.number().positive().optional(),
    unit: z.enum(['lbs', 'kg']).default('lbs'),
  }).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
}).refine(
  (data) => !data.salePrice || data.salePrice < data.price,
  { message: 'Sale price must be less than regular price', path: ['salePrice'] }
);

// Enhanced product schema for updates (all fields optional)
export const updateProductSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(200).optional(),
  description: z.string().min(10, 'Description must be at least 10 characters').optional(),
  shortDescription: z.string().max(500).optional(),
  price: z.number().positive('Price must be positive').optional(),
  salePrice: z.number().positive().optional().nullable(),
  category: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID').optional(),
  sku: z.string().min(1, 'SKU is required').max(50).optional(),
  stock: z.number().int().min(0, 'Stock cannot be negative').optional(),
  mainImage: z.string().refine(
    (val) => val.startsWith('/') || val.startsWith('http://') || val.startsWith('https://'),
    'Main image must be a valid URL or path'
  ).optional(),
  images: z.array(z.string().refine(
    (val) => val.startsWith('/') || val.startsWith('http://') || val.startsWith('https://'),
    'Images must be valid URLs or paths'
  )).max(8).optional(),
  material: z.string().max(100).optional(),
  color: z.string().max(50).optional(),
  dimensions: z.object({
    length: z.number().positive().optional(),
    width: z.number().positive().optional(),
    height: z.number().positive().optional(),
    unit: z.enum(['inches', 'cm']).optional(),
  }).optional(),
  weight: z.object({
    value: z.number().positive().optional(),
    unit: z.enum(['lbs', 'kg']).optional(),
  }).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
}).refine(
  (data) => {
    if (data.salePrice !== undefined && data.salePrice !== null && data.price !== undefined) {
      return data.salePrice < data.price;
    }
    return true;
  },
  { message: 'Sale price must be less than regular price', path: ['salePrice'] }
);

// Category validation schema
export const categorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  description: z.string().optional(),
  parentCategory: z.string().optional(),
});

// Order validation schema
export const orderSchema = z.object({
  shippingAddress: z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    street: z.string().min(1, 'Street address is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    zipCode: z.string().min(1, 'ZIP code is required'),
    country: z.string().min(1, 'Country is required'),
    phone: z.string().min(1, 'Phone number is required'),
  }),
  billingAddress: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    street: z.string().min(1),
    city: z.string().min(1),
    state: z.string().min(1),
    zipCode: z.string().min(1),
    country: z.string().min(1),
    phone: z.string().min(1),
  }).optional(),
});

// Review validation schema
export const reviewSchema = z.object({
  product: z.string().min(1, 'Product ID is required'),
  rating: z.number().int().min(1).max(5, 'Rating must be between 1 and 5'),
  title: z.string().optional(),
  comment: z.string().min(10, 'Review must be at least 10 characters'),
});
