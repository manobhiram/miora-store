import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Category from '@/models/Category';
import Product from '@/models/Product';
import { apiResponse } from '@/utils/helpers';

export async function GET(request, { params }) {
  try {
    await dbConnect();
    const { id } = params;

    const category = await Category.findById(id)
      .populate('parentCategory', 'name slug')
      .lean();

    if (!category) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Category not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    return NextResponse.json(
      apiResponse(true, { category }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Get category error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to fetch category',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    await dbConnect();
    const { id } = params;
    const body = await request.json();
    const { name, description, image, parentCategory, isActive } = body;

    const category = await Category.findById(id);

    if (!category) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Category not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    // If name is being updated, check for duplicates and update slug
    if (name && name !== category.name) {
      const slugify = (await import('slugify')).default;
      const newSlug = slugify(name, { lower: true, strict: true });

      const existingCategory = await Category.findOne({
        _id: { $ne: id },
        $or: [{ name }, { slug: newSlug }]
      });

      if (existingCategory) {
        return NextResponse.json(
          apiResponse(false, null, {
            message: 'Category with this name already exists',
            code: 'DUPLICATE_ERROR'
          }),
          { status: 409 }
        );
      }

      category.name = name;
      category.slug = newSlug;
    }

    // Prevent setting parent category to itself or creating circular references
    if (parentCategory && parentCategory !== category.parentCategory?.toString()) {
      if (parentCategory === id) {
        return NextResponse.json(
          apiResponse(false, null, {
            message: 'Category cannot be its own parent',
            code: 'VALIDATION_ERROR'
          }),
          { status: 400 }
        );
      }
      category.parentCategory = parentCategory;
    }

    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;
    if (isActive !== undefined) category.isActive = isActive;

    await category.save();

    return NextResponse.json(
      apiResponse(true, { category }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Update category error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: error.message || 'Failed to update category',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await dbConnect();
    const { id } = params;

    const category = await Category.findById(id);

    if (!category) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Category not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    // Check if category has products
    const productsCount = await Product.countDocuments({ category: id });
    if (productsCount > 0) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: `Cannot delete category with ${productsCount} associated products`,
          code: 'CONSTRAINT_ERROR'
        }),
        { status: 409 }
      );
    }

    // Check if category has child categories
    const childCategoriesCount = await Category.countDocuments({ parentCategory: id });
    if (childCategoriesCount > 0) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: `Cannot delete category with ${childCategoriesCount} child categories`,
          code: 'CONSTRAINT_ERROR'
        }),
        { status: 409 }
      );
    }

    await Category.findByIdAndDelete(id);

    return NextResponse.json(
      apiResponse(true, { message: 'Category deleted successfully' }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete category error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to delete category',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}
