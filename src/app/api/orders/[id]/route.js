import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { apiResponse } from '@/utils/helpers';
import { ORDER_STATUS, PAYMENT_STATUS } from '@/utils/constants';

export async function GET(request, { params }) {
  try {
    await dbConnect();
    const { id } = params;

    const order = await Order.findById(id)
      .populate('user', 'firstName lastName email phone')
      .populate('items.product', 'name sku images')
      .lean();

    if (!order) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Order not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    return NextResponse.json(
      apiResponse(true, { order }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to fetch order',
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
    const {
      orderStatus,
      paymentStatus,
      trackingNumber,
      trackingMessage,
      shippingAddress,
      notes
    } = body;

    const order = await Order.findById(id);

    if (!order) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Order not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    // Update order status and add tracking history
    if (orderStatus && Object.values(ORDER_STATUS).includes(orderStatus)) {
      if (orderStatus !== order.orderStatus) {
        order.addTrackingUpdate(
          orderStatus,
          trackingMessage || `Order status updated to ${orderStatus}`
        );
      }
    }

    // Update payment status
    if (paymentStatus && Object.values(PAYMENT_STATUS).includes(paymentStatus)) {
      order.paymentInfo.status = paymentStatus;
    }

    // Update tracking number
    if (trackingNumber !== undefined) {
      order.trackingNumber = trackingNumber;
    }

    // Update shipping address
    if (shippingAddress) {
      order.shippingAddress = { ...order.shippingAddress, ...shippingAddress };
    }

    // Update notes
    if (notes !== undefined) {
      order.notes = notes;
    }

    await order.save();

    const updatedOrder = await Order.findById(id)
      .populate('user', 'firstName lastName email phone')
      .populate('items.product', 'name sku images');

    return NextResponse.json(
      apiResponse(true, { order: updatedOrder }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: error.message || 'Failed to update order',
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

    const order = await Order.findById(id);

    if (!order) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Order not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    // Only allow deletion of pending or cancelled orders
    if (![ORDER_STATUS.PENDING, ORDER_STATUS.CANCELLED].includes(order.orderStatus)) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: `Cannot delete order with status: ${order.orderStatus}`,
          code: 'INVALID_OPERATION'
        }),
        { status: 400 }
      );
    }

    // Restore product stock if order is being deleted
    if (order.orderStatus === ORDER_STATUS.PENDING) {
      for (const item of order.items) {
        if (item.product) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: item.quantity }
          });
        }
      }
    }

    await Order.findByIdAndDelete(id);

    return NextResponse.json(
      apiResponse(true, { message: 'Order deleted successfully' }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete order error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to delete order',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}
