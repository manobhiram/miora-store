import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Category from '@/models/Category';
import { apiResponse } from '@/utils/helpers';

export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const filter = {};

    // Default to active categories only
    if (searchParams.get('isActive') !== 'false') {
      filter.isActive = true;
    }

    const categories = await Category.find(filter)
      .select('name slug description image isActive parentCategory')
      .sort('name')
      .lean();

    return NextResponse.json(
      apiResponse(true, { categories }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Get categories error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to fetch categories',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { name, description, image, parentCategory, isActive } = body;

    if (!name) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Category name is required',
          code: 'VALIDATION_ERROR'
        }),
        { status: 400 }
      );
    }

    const slugify = (await import('slugify')).default;
    const slug = slugify(name, { lower: true, strict: true });

    const existingCategory = await Category.findOne({ $or: [{ name }, { slug }] });
    if (existingCategory) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Category with this name already exists',
          code: 'DUPLICATE_ERROR'
        }),
        { status: 409 }
      );
    }

    const category = await Category.create({
      name,
      slug,
      description,
      image,
      parentCategory: parentCategory || null,
      isActive: isActive !== undefined ? isActive : true
    });

    return NextResponse.json(
      apiResponse(true, { category }, null),
      { status: 201 }
    );
  } catch (error) {
    console.error('Create category error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: error.message || 'Failed to create category',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}
