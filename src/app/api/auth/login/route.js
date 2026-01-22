import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { comparePassword, generateToken } from '@/lib/auth';
import { loginSchema } from '@/lib/validators';
import { apiResponse } from '@/utils/helpers';

export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();

    // Validate input
    const validatedData = loginSchema.parse(body);

    // Find user by email (include password field)
    const user = await User.findOne({ email: validatedData.email }).select('+password');

    if (!user) {
      return NextResponse.json(
        apiResponse(false, null, { message: 'Invalid email or password', code: 'INVALID_CREDENTIALS' }),
        { status: 401 }
      );
    }

    // Check password
    const isPasswordValid = await comparePassword(validatedData.password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        apiResponse(false, null, { message: 'Invalid email or password', code: 'INVALID_CREDENTIALS' }),
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = generateToken({
      userId: user._id,
      email: user.email,
      role: user.role,
    });

    // Create response with token in HTTP-only cookie
    const response = NextResponse.json(
      apiResponse(true, { user: user.toSafeObject() }, null),
      { status: 200 }
    );

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);

    // Validation error
    if (error.name === 'ZodError') {
      return NextResponse.json(
        apiResponse(false, null, { message: error.errors[0].message, code: 'VALIDATION_ERROR' }),
        { status: 400 }
      );
    }

    return NextResponse.json(
      apiResponse(false, null, { message: 'Login failed', code: 'SERVER_ERROR' }),
      { status: 500 }
    );
  }
}
