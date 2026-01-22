import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Wishlist from '@/models/Wishlist';
import Product from '@/models/Product';
import { apiResponse } from '@/utils/helpers';
import { authMiddleware } from '@/middleware/auth';

export const dynamic = 'force-dynamic';

// Get user's wishlist
async function handleGET(request) {
  try {
    await dbConnect();

    let wishlist = await Wishlist.findOne({ user: request.user.userId })
      .populate({
        path: 'items.product',
        select: 'name slug mainImage price salePrice stock isActive'
      })
      .lean();

    if (!wishlist) {
      // Create empty wishlist if it doesn't exist
      wishlist = await Wishlist.create({ user: request.user.userId, items: [] });
    }

    // Filter out products that are inactive or deleted
    const activeItems = wishlist.items.filter(item => item.product && item.product.isActive);

    return NextResponse.json(
      apiResponse(true, {
        wishlist: {
          ...wishlist,
          items: activeItems
        }
      }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Get wishlist error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to fetch wishlist',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

// Add item to wishlist
async function handlePOST(request) {
  try {
    await dbConnect();

    const { productId } = await request.json();

    if (!productId) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Product ID is required',
          code: 'VALIDATION_ERROR'
        }),
        { status: 400 }
      );
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Product not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    // Find or create wishlist
    let wishlist = await Wishlist.findOne({ user: request.user.userId });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: request.user.userId,
        items: [{ product: productId }]
      });
    } else {
      // Check if product already in wishlist
      const existingItem = wishlist.items.find(
        item => item.product.toString() === productId
      );

      if (existingItem) {
        return NextResponse.json(
          apiResponse(false, null, {
            message: 'Product already in wishlist',
            code: 'DUPLICATE_ERROR'
          }),
          { status: 409 }
        );
      }

      wishlist.items.push({ product: productId });
      await wishlist.save();
    }

    return NextResponse.json(
      apiResponse(true, { wishlist }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Add to wishlist error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to add to wishlist',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

// Remove item from wishlist
async function handleDELETE(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    if (!productId) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Product ID is required',
          code: 'VALIDATION_ERROR'
        }),
        { status: 400 }
      );
    }

    const wishlist = await Wishlist.findOne({ user: request.user.userId });

    if (!wishlist) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Wishlist not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    wishlist.items = wishlist.items.filter(
      item => item.product.toString() !== productId
    );

    await wishlist.save();

    return NextResponse.json(
      apiResponse(true, { wishlist }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to remove from wishlist',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

// Export wrapped handlers
export const GET = authMiddleware(handleGET);
export const POST = authMiddleware(handlePOST);
export const DELETE = authMiddleware(handleDELETE);
