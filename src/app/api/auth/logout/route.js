import { NextResponse } from 'next/server';
import { apiResponse } from '@/utils/helpers';

export async function POST(request) {
  try {
    // Create response
    const response = NextResponse.json(
      apiResponse(true, { message: 'Logged out successfully' }, null),
      { status: 200 }
    );

    // Clear auth token cookie
    response.cookies.set('auth-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Logout error:', error);

    return NextResponse.json(
      apiResponse(false, null, { message: 'Logout failed', code: 'SERVER_ERROR' }),
      { status: 500 }
    );
  }
}
