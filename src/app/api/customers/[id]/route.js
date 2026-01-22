import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Order from '@/models/Order';
import { apiResponse } from '@/utils/helpers';
import bcrypt from 'bcryptjs';

export async function GET(request, { params }) {
  try {
    await dbConnect();
    const { id } = params;

    const customer = await User.findById(id)
      .select('-password')
      .lean();

    if (!customer) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Customer not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    // Get customer's order statistics
    const orderStats = await Order.aggregate([
      { $match: { user: customer._id } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' }
        }
      }
    ]);

    const stats = orderStats[0] || { totalOrders: 0, totalSpent: 0 };

    return NextResponse.json(
      apiResponse(true, {
        customer: {
          ...customer,
          orderStats: {
            totalOrders: stats.totalOrders,
            totalSpent: stats.totalSpent
          }
        }
      }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Get customer error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to fetch customer',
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
      firstName,
      lastName,
      email,
      phone,
      password,
      addresses,
      role,
      isEmailVerified
    } = body;

    const customer = await User.findById(id);

    if (!customer) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Customer not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    // Check for email uniqueness if email is being updated
    if (email && email !== customer.email) {
      const existingUser = await User.findOne({ email, _id: { $ne: id } });
      if (existingUser) {
        return NextResponse.json(
          apiResponse(false, null, {
            message: 'Email already in use',
            code: 'DUPLICATE_ERROR'
          }),
          { status: 409 }
        );
      }
      customer.email = email;
    }

    // Update fields
    if (firstName !== undefined) customer.firstName = firstName;
    if (lastName !== undefined) customer.lastName = lastName;
    if (phone !== undefined) customer.phone = phone;
    if (role !== undefined) customer.role = role;
    if (isEmailVerified !== undefined) customer.isEmailVerified = isEmailVerified;

    // Update password if provided
    if (password) {
      if (password.length < 8) {
        return NextResponse.json(
          apiResponse(false, null, {
            message: 'Password must be at least 8 characters',
            code: 'VALIDATION_ERROR'
          }),
          { status: 400 }
        );
      }
      customer.password = await bcrypt.hash(password, 10);
    }

    // Update addresses
    if (addresses !== undefined) {
      customer.addresses = addresses;
    }

    await customer.save();

    const updatedCustomer = customer.toSafeObject();

    return NextResponse.json(
      apiResponse(true, { customer: updatedCustomer }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Update customer error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: error.message || 'Failed to update customer',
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

    const customer = await User.findById(id);

    if (!customer) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: 'Customer not found',
          code: 'NOT_FOUND'
        }),
        { status: 404 }
      );
    }

    // Check if customer has orders
    const ordersCount = await Order.countDocuments({ user: id });
    if (ordersCount > 0) {
      return NextResponse.json(
        apiResponse(false, null, {
          message: `Cannot delete customer with ${ordersCount} orders. Consider deactivating instead.`,
          code: 'CONSTRAINT_ERROR'
        }),
        { status: 409 }
      );
    }

    await User.findByIdAndDelete(id);

    return NextResponse.json(
      apiResponse(true, { message: 'Customer deleted successfully' }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete customer error:', error);
    return NextResponse.json(
      apiResponse(false, null, {
        message: 'Failed to delete customer',
        code: 'SERVER_ERROR'
      }),
      { status: 500 }
    );
  }
}
