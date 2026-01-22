import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { adminMiddleware } from '@/middleware/auth';
import { apiResponse } from '@/utils/helpers';
import { updateProductSchema } from '@/lib/validators';
import { slugify } from '@/utils/slugify';

export async function GET(request, { params }) {
  try {
    await dbConnect();

    const { id } = params;

    // Try to find by ID first, then by slug
    let product = await Product.findById(id)
      .populate('category', 'name slug description')
      .lean();

    if (!product) {
      // Try finding by slug
      product = await Product.findOne({ slug: id })
        .populate('category', 'name slug description')
        .lean();
    }

    if (!product) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Product not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    // Calculate virtual fields manually since we used .lean()
    product.effectivePrice = product.salePrice || product.price;
    product.discountPercentage = product.salePrice && product.salePrice < product.price
      ? Math.round(((product.price - product.salePrice) / product.price) * 100)
      : 0;
    product.inStock = product.stock > 0;

    return NextResponse.json(
      apiResponse(true, { product }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Get product error:', error);

    // Invalid ObjectId format
    if (error.name === 'CastError') {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Invalid product ID',
          code: 'INVALID_ID'
        }),
        { status: 400 }
      );
    }

    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to fetch product',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

async function handlePUT(request, { params }) {
  try {
    await dbConnect();

    const { id } = params;
    const body = await request.json();

    // Validate input
    const validatedData = updateProductSchema.parse(body);

    // Find existing product
    const existingProduct = await Product.findById(id);
    if (!existingProduct) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Product not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    // If name is being updated, regenerate slug
    if (validatedData.name && validatedData.name !== existingProduct.name) {
      let newSlug = slugify(validatedData.name);

      // Check if new slug conflicts with another product
      const slugConflict = await Product.findOne({
        slug: newSlug,
        _id: { $ne: id }
      });

      if (slugConflict) {
        newSlug = `${newSlug}-${Date.now().toString(36)}`;
      }

      validatedData.slug = newSlug;
    }

    // If category is being updated, verify it exists
    if (validatedData.category) {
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
    }

    // If SKU is being updated, check uniqueness
    if (validatedData.sku && validatedData.sku !== existingProduct.sku) {
      const skuConflict = await Product.findOne({
        sku: validatedData.sku,
        _id: { $ne: id }
      });

      if (skuConflict) {
        return NextResponse.json(
          apiResponse(false, null, {
            message: 'SKU already exists',
            code: 'DUPLICATE_SKU'
          }),
          { status: 400 }
        );
      }
    }

    // Update product
    const product = await Product.findByIdAndUpdate(
      id,
      { $set: validatedData },
      { new: true, runValidators: true }
    ).populate('category', 'name slug');

    return NextResponse.json(
      apiResponse(true, { product }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Update product error:', error);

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

    if (error.name === 'CastError') {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Invalid product ID',
          code: 'INVALID_ID'
        }),
        { status: 400 }
      );
    }

    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to update product',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

async function handleDELETE(request, { params }) {
  try {
    await dbConnect();

    const { id } = params;
    const { searchParams } = new URL(request.url);
    const softDelete = searchParams.get('soft') === 'true';

    // Find product
    const product = await Product.findById(id);

    if (!product) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Product not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    if (softDelete) {
      // Soft delete - mark as inactive
      await Product.findByIdAndUpdate(id, { isActive: false });

      return NextResponse.json(
        apiResponse(true, {
          message: 'Product marked as inactive'
        }, null),
        { status: 200 }
      );
    } else {
      // Hard delete
      await Product.findByIdAndDelete(id);

      return NextResponse.json(
        apiResponse(true, {
          message: 'Product deleted successfully'
        }, null),
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('Delete product error:', error);

    if (error.name === 'CastError') {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Invalid product ID',
          code: 'INVALID_ID'
        }),
        { status: 400 }
      );
    }

    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to delete product',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

export const PUT = adminMiddleware(handlePUT);
export const DELETE = adminMiddleware(handleDELETE);
