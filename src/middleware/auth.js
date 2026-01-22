import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { apiResponse } from '@/utils/helpers';
import { USER_ROLES } from '@/utils/constants';

/**
 * Middleware to verify JWT token and attach user info to request
 * Use this for API routes that require authentication
 */
export function authMiddleware(handler, options = {}) {
  return async (request, context) => {
    try {
      // Get token from cookies
      const token = request.cookies.get('auth-token')?.value;

      if (!token) {
        return NextResponse.json(
          apiResponse(false, null, { message: 'Authentication required', code: 'NO_TOKEN' }),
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

      // Attach user info to request
      request.user = {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
      };

      // Check for admin-only routes
      if (options.adminOnly && decoded.role !== USER_ROLES.ADMIN) {
        return NextResponse.json(
          apiResponse(false, null, { message: 'Admin access required', code: 'FORBIDDEN' }),
          { status: 403 }
        );
      }

      // Call the actual handler
      return handler(request, context);
    } catch (error) {
      console.error('Auth middleware error:', error);
      return NextResponse.json(
        apiResponse(false, null, { message: 'Authentication failed', code: 'SERVER_ERROR' }),
        { status: 500 }
      );
    }
  };
}

/**
 * Middleware specifically for admin-only routes
 */
export function adminMiddleware(handler) {
  return authMiddleware(handler, { adminOnly: true });
}
