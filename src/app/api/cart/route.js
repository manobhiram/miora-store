import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Cart from '@/models/Cart';
import Product from '@/models/Product';
import { apiResponse } from '@/utils/helpers';
import { authMiddleware } from '@/middleware/auth';

export const dynamic = 'force-dynamic';

// Get user's cart
async function handleGET(request) {
  try {
    await dbConnect();

    let cart = await Cart.findOne({ user: request.user.userId })
      .populate({
        path: 'items.product',
        select: 'name slug mainImage price salePrice stock isActive'
      })
      .lean();

    if (!cart) {
      // Create empty cart if it doesn't exist
      cart = await Cart.create({ user: request.user.userId, items: [], totalAmount: 0 });
    }

    // Filter out products that are inactive or deleted
    const activeItems = cart.items.filter(item => item.product && item.product.isActive);

    // Recalculate total
    const totalAmount = activeItems.reduce((sum, item) => {
      const price = item.product.salePrice || item.product.price;
      return sum + (price * item.quantity);
    }, 0);

    return NextResponse.json(
      apiResponse(true, {
        cart: {
          ...cart,
          items: activeItems,
          totalAmount
        }
      }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Get cart error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to fetch cart',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

// Add or update item in cart
async function handlePOST(request) {
  try {
    await dbConnect();

    const { productId, quantity } = await request.json();

    if (!productId || !quantity || quantity < 1) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Product ID and valid quantity are required',
          code: 'VALIDATION_ERROR'
        }),
        { status: 400 }
      );
    }

    // Check if product exists and is available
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

    if (!product.isActive) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Product is not available',
          code: 'PRODUCT_UNAVAILABLE'
        }),
        { status: 400 }
      );
    }

    if (product.stock < quantity) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: `Only ${product.stock} items available in stock`,
          code: 'INSUFFICIENT_STOCK'
        }),
        { status: 400 }
      );
    }

    // Find or create cart
    let cart = await Cart.findOne({ user: request.user.userId });

    if (!cart) {
      cart = await Cart.create({
        user: request.user.userId,
        items: [{
          product: productId,
          quantity,
          price: product.salePrice || product.price
        }]
      });
    } else {
      // Check if product already in cart
      const existingItemIndex = cart.items.findIndex(
        item => item.product.toString() === productId
      );

      if (existingItemIndex > -1) {
        // Update quantity
        cart.items[existingItemIndex].quantity = quantity;
        cart.items[existingItemIndex].price = product.salePrice || product.price;
      } else {
        // Add new item
        cart.items.push({
          product: productId,
          quantity,
          price: product.salePrice || product.price
        });
      }

      await cart.save();
    }

    // Populate cart for response
    await cart.populate({
      path: 'items.product',
      select: 'name slug mainImage price salePrice stock isActive'
    });

    return NextResponse.json(
      apiResponse(true, { cart }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Add to cart error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to add to cart',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

// Update cart item quantity
async function handlePUT(request) {
  try {
    await dbConnect();

    const { productId, quantity } = await request.json();

    if (!productId || quantity < 0) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Product ID and valid quantity are required',
          code: 'VALIDATION_ERROR'
        }),
        { status: 400 }
      );
    }

    const cart = await Cart.findOne({ user: request.user.userId });

    if (!cart) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Cart not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    if (quantity === 0) {
      // Remove item if quantity is 0
      cart.items = cart.items.filter(
        item => item.product.toString() !== productId
      );
    } else {
      // Update quantity
      const itemIndex = cart.items.findIndex(
        item => item.product.toString() === productId
      );

      if (itemIndex === -1) {
        return NextResponse.json(
          apiResponse(false, null, {
            message: 'Item not found in cart',
            code: 'NOT_FOUND'
          }),
          { status: 404 }
        );
      }

      // Check stock
      const product = await Product.findById(productId);
      if (product.stock < quantity) {
        return NextResponse.json(
          apiResponse(false, null, {
            message: `Only ${product.stock} items available in stock`,
            code: 'INSUFFICIENT_STOCK'
          }),
          { status: 400 }
        );
      }

      cart.items[itemIndex].quantity = quantity;
    }

    await cart.save();

    // Populate cart for response
    await cart.populate({
      path: 'items.product',
      select: 'name slug mainImage price salePrice stock isActive'
    });

    return NextResponse.json(
      apiResponse(true, { cart }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Update cart error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to update cart',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

// Remove item from cart or clear cart
async function handleDELETE(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const clearAll = searchParams.get('clearAll') === 'true';

    const cart = await Cart.findOne({ user: request.user.userId });

    if (!cart) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Cart not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    if (clearAll) {
      // Clear entire cart
      cart.items = [];
    } else if (productId) {
      // Remove specific item
      cart.items = cart.items.filter(
        item => item.product.toString() !== productId
      );
    } else {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Product ID or clearAll parameter required',
          code: 'VALIDATION_ERROR'
        }),
        { status: 400 }
      );
    }

    await cart.save();

    return NextResponse.json(
      apiResponse(true, { cart }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Remove from cart error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to remove from cart',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}

// Export wrapped handlers
export const GET = authMiddleware(handleGET);
export const POST = authMiddleware(handlePOST);
export const PUT = authMiddleware(handlePUT);
export const DELETE = authMiddleware(handleDELETE);
