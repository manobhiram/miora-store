'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';

export default function Header() {
  const { user, logout, loading } = useAuth();
  const { showToast } = useToast();

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      showToast('Logged out successfully', 'success');
    }
  };

  return (
    <header className="bg-white shadow-soft border-b border-sand-200 sticky top-0 z-50">
      <nav className="container mx-auto px-6 py-5">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="text-3xl font-serif font-semibold text-sand-900 tracking-tight hover:text-primary-700 transition-colors">
             MIORA
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-10">
            <Link href="/" className="text-sm uppercase tracking-wider text-sand-700 hover:text-primary-600 transition-colors font-medium">
              Home
            </Link>
            <Link href="/products" className="text-sm uppercase tracking-wider text-sand-700 hover:text-primary-600 transition-colors font-medium">
              Shop
            </Link>
            {user && user.role === 'customer' && (
              <>
                <Link href="/cart" className="text-sm uppercase tracking-wider text-sand-700 hover:text-primary-600 transition-colors font-medium">
                  Cart
                </Link>
                <Link href="/account/wishlist" className="text-sm uppercase tracking-wider text-sand-700 hover:text-primary-600 transition-colors font-medium">
                  Wishlist
                </Link>
                <Link href="/account/orders" className="text-sm uppercase tracking-wider text-sand-700 hover:text-primary-600 transition-colors font-medium">
                  Orders
                </Link>
              </>
            )}
            {user && user.role === 'admin' && (
              <Link href="/admin/dashboard" className="text-sm uppercase tracking-wider text-sand-700 hover:text-primary-600 transition-colors font-medium">
                Dashboard
              </Link>
            )}
          </div>

          {/* Auth Actions */}
          <div className="flex items-center space-x-6">
            {loading ? (
              <div className="text-sand-500 text-sm">Loading...</div>
            ) : user ? (
              <>
                <span className="text-sm text-sand-700">
                  {user.firstName}
                  {user.role === 'admin' && (
                    <span className="ml-2 px-2.5 py-0.5 bg-primary-100 text-primary-800 text-xs rounded-full font-medium">
                      Admin
                    </span>
                  )}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm text-sand-600 hover:text-sand-900 transition-colors font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm text-sand-700 hover:text-sand-900 transition-colors font-medium"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="btn-primary text-sm"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
