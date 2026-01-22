import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { adminMiddleware } from '@/middleware/auth';
import { apiResponse, getPaginationMeta } from '@/utils/helpers';
import { PAGINATION } from '@/utils/constants';
import { createProductSchema } from '@/lib/validators';
import { slugify } from '@/utils/slugify';

export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);

    // Parse query parameters
    const page = parseInt(searchParams.get('page')) || PAGINATION.DEFAULT_PAGE;
    const limit = Math.min(
      parseInt(searchParams.get('limit')) || PAGINATION.DEFAULT_LIMIT,
      PAGINATION.MAX_LIMIT
    );
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};

    // Category filter
    if (searchParams.get('category')) {
      filter.category = searchParams.get('category');
    }

    // Search filter (text search on name, description, tags)
    if (searchParams.get('search')) {
      filter.$text = { $search: searchParams.get('search') };
    }

    // Price range filter
    if (searchParams.get('minPrice') || searchParams.get('maxPrice')) {
      filter.price = {};
      if (searchParams.get('minPrice')) {
        filter.price.$gte = parseFloat(searchParams.get('minPrice'));
      }
      if (searchParams.get('maxPrice')) {
        filter.price.$lte = parseFloat(searchParams.get('maxPrice'));
      }
    }

    // Active filter (default to true for public)
    if (searchParams.get('isActive')) {
      filter.isActive = searchParams.get('isActive') === 'true';
    } else {
      filter.isActive = true; // Default: only show active products
    }

    // Featured filter
    if (searchParams.get('isFeatured')) {
      filter.isFeatured = searchParams.get('isFeatured') === 'true';
    }

    // Build sort object
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') === 'asc' ? 1 : -1;
    const sort = { [sortBy]: sortOrder };

    // Execute query with pagination
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter)
    ]);

    // Calculate virtual fields manually since we used .lean()
    const productsWithVirtuals = products.map(product => ({
      ...product,
      effectivePrice: product.salePrice || product.price,
      discountPercentage: product.salePrice && product.salePrice < product.price
        ? Math.round(((product.price - product.salePrice) / product.price) * 100)
        : 0,
      inStock: product.stock > 0
    }));

    const pagination = getPaginationMeta(total, page, limit);

    return NextResponse.json(
      apiResponse(true, { products: productsWithVirtuals }, null, pagination),
      { status: 200 }
    );
  } catch (error) {
    console.error('Get products error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to fetch products',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

async function handlePOST(request) {
  try {
    await dbConnect();

    const body = await request.json();

    // Validate input
    const validatedData = createProductSchema.parse(body);

    // Generate slug from name
    let slug = slugify(validatedData.name);

    // Check if slug exists, make unique if needed
    const existingProduct = await Product.findOne({ slug });
    if (existingProduct) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    // Check if category exists
    const category = await Category.findById(validatedData.category);
    if (!category) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Category not found',
          code: 'INVALID_CATEGORY'
        }),
        { status: 400 }
      );
    }

    // Check if SKU is unique
    const existingSKU = await Product.findOne({ sku: validatedData.sku });
    if (existingSKU) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'SKU already exists',
          code: 'DUPLICATE_SKU'
        }),
        { status: 400 }
      );
    }

    // Create product
    const product = await Product.create({
      ...validatedData,
      slug,
    });

    // Populate category for response
    await product.populate('category', 'name slug');

    return NextResponse.json(
      apiResponse(true, { product }, null),
      { status: 201 }
    );
  } catch (error) {
    console.error('Create product error:', error);

    if (error.name === 'ZodError') {
      return NextResponse.json(
        apiResponse(false, null, {
          message: error.errors[0].message,
          code: 'VALIDATION_ERROR',
          errors: error.errors
        }),
        { status: 400 }
      );
    }

    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to create product',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

export const POST = adminMiddleware(handlePOST);
