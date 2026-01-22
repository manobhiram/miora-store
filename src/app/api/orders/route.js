import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { apiResponse } from '@/utils/helpers';
import { ORDER_STATUS, PAYMENT_STATUS } from '@/utils/constants';

function generateOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `ORD-${timestamp}-${random}`;
}

export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;
    const skip = (page - 1) * limit;

    const filter = {};

    if (userId) {
      filter.user = userId;
    }

    if (status && Object.values(ORDER_STATUS).includes(status)) {
      filter.orderStatus = status;
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'firstName lastName email')
        .populate('items.product', 'name sku')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(filter)
    ]);

    return NextResponse.json(
      apiResponse(true, {
        orders,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to fetch orders',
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
    const {
      userId,
      items,
      shippingAddress,
      billingAddress,
      paymentMethod,
      notes
    } = body;

    // Validation
    if (!userId) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'User ID is required',
          code: 'VALIDATION_ERROR'
        }),
        { status: 400 }
      );
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Order must contain at least one item',
          code: 'VALIDATION_ERROR'
        }),
        { status: 400 }
      );
    }

    if (!shippingAddress) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Shipping address is required',
          code: 'VALIDATION_ERROR'
        }),
        { status: 400 }
      );
    }

    // Validate and enrich items with product data
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);

      if (!product) {
        return NextResponse.json(
          apiResponse(false, null, {
            message: `Product not found: ${item.productId}`,
            code: 'NOT_FOUND'
          }),
          { status: 404 }
        );
      }

      if (product.stock < item.quantity) {
        return NextResponse.json(
          apiResponse(false, null, {
            message: `Insufficient stock for ${product.name}`,
            code: 'INSUFFICIENT_STOCK'
          }),
          { status: 400 }
        );
      }

      const itemSubtotal = product.price * item.quantity;
      subtotal += itemSubtotal;

      orderItems.push({
        product: product._id,
        productSnapshot: {
          name: product.name,
          image: product.images?.[0] || '',
          sku: product.sku
        },
        quantity: item.quantity,
        price: product.price,
        subtotal: itemSubtotal
      });

      // Reduce product stock
      product.stock -= item.quantity;
      await product.save();
    }

    // Calculate totals
    const tax = subtotal * 0.08; // 8% tax rate
    const shippingCost = subtotal > 100 ? 0 : 10; // Free shipping over $100
    const totalAmount = subtotal + tax + shippingCost;

    // Create order
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: userId,
      items: orderItems,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      paymentInfo: {
        method: paymentMethod || 'mock',
        status: PAYMENT_STATUS.PENDING
      },
      orderStatus: ORDER_STATUS.PENDING,
      subtotal,
      tax,
      shippingCost,
      totalAmount,
      notes,
      trackingHistory: [{
        status: ORDER_STATUS.PENDING,
        message: 'Order created',
        timestamp: new Date()
      }]
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'name sku');

    return NextResponse.json(
      apiResponse(true, { order: populatedOrder }, null),
      { status: 201 }
    );
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: error.message || 'Failed to create order',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}
