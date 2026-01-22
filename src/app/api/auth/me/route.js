import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { verifyToken } from '@/lib/auth';
import { apiResponse } from '@/utils/helpers';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    // Get token from cookies
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        apiResponse(false, null, { message: 'Not authenticated', code: 'NO_TOKEN' }),
        { status: 401 }
      );
    }

    // Verify token
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (error) {
      return NextResponse.json(
        apiResponse(false, null, { message: 'Invalid or expired token', code: 'INVALID_TOKEN' }),
        { status: 401 }
      );
    }

    await dbConnect();

    // Get user from database
    const user = await User.findById(decoded.userId);

    if (!user) {
      return NextResponse.json(
        apiResponse(false, null, { message: 'User not found', code: 'USER_NOT_FOUND' }),
        { status: 404 }
      );
    }

    return NextResponse.json(
      apiResponse(true, { user: user.toSafeObject() }, null),
      { status: 200 }
    );
  } catch (error) {
    console.error('Get current user error:', error);

    return NextResponse.json(
      apiResponse(false, null, { message: 'Failed to get user information', code: 'SERVER_ERROR' }),
      { status: 500 }
    );
  }
}
