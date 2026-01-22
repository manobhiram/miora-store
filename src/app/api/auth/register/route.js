import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { hashPassword, generateToken } from '@/lib/auth';
import { registerSchema } from '@/lib/validators';
import { apiResponse } from '@/utils/helpers';

export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();

    // Validate input
    const validatedData = registerSchema.parse(body);

    // Check if user already exists
    const existingUser = await User.findOne({ email: validatedData.email });
    if (existingUser) {
      return NextResponse.json(
        apiResponse(false, null, { message: 'User with this email already exists', code: 'USER_EXISTS' }),
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedData.password);

    // Create new user
    const user = await User.create({
      ...validatedData,
      password: hashedPassword,
    });

    // Generate JWT token
    const token = generateToken({
      userId: user._id,
      email: user.email,
      role: user.role,
    });

    // Create response with token in HTTP-only cookie
    const response = NextResponse.json(
      apiResponse(true, { user: user.toSafeObject() }, null),
      { status: 201 }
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
    console.error('Registration error:', error);

    // Validation error
    if (error.name === 'ZodError') {
      return NextResponse.json(
        apiResponse(false, null, { message: error.errors[0].message, code: 'VALIDATION_ERROR' }),
        { status: 400 }
      );
    }

    // MongoDB duplicate key error
    if (error.code === 11000) {
      return NextResponse.json(
        apiResponse(false, null, { message: 'User with this email already exists', code: 'DUPLICATE_KEY' }),
        { status: 400 }
      );
    }

    return NextResponse.json(
      apiResponse(false, null, { message: 'Registration failed', code: 'SERVER_ERROR' }),
      { status: 500 }
    );
  }
}
