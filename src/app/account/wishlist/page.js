'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useToast } from '@/hooks/useToast';

export default function WishlistPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const [wishlist, setWishlist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [removingItems, setRemovingItems] = useState(new Set());

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user) {
      fetchWishlist();
    }
  }, [user, authLoading]);

  const fetchWishlist = async () => {
    try {
      const response = await fetch('/api/wishlist');
      const data = await response.json();

      if (data.success) {
        setWishlist(data.data.wishlist);
      } else {
        showToast('Failed to load wishlist', 'error');
      }
    } catch (error) {
      console.error('Fetch wishlist error:', error);
      showToast('Failed to load wishlist', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveItem = async (productId) => {
    setRemovingItems(prev => new Set(prev).add(productId));

    try {
      const response = await fetch(`/api/wishlist?productId=${productId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        showToast('Item removed from wishlist', 'success');
        fetchWishlist();
      } else {
        showToast(data.error?.message || 'Failed to remove item', 'error');
      }
    } catch (error) {
      console.error('Remove item error:', error);
      showToast('Failed to remove item', 'error');
    } finally {
      setRemovingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-sand-50 py-12">
        <div className="container-custom">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sand-50 py-12">
      <div className="container-custom">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-semibold text-sand-900 mb-2">
            My Wishlist
          </h1>
          <p className="text-sand-600">
            {wishlist?.items?.length > 0
              ? `${wishlist.items.length} item(s) in your wishlist`
              : 'Save your favorite items here'}
          </p>
        </div>

        {/* Wishlist Items */}
        {!wishlist?.items || wishlist.items.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-6xl mb-4">💝</div>
            <h3 className="text-xl font-serif font-semibold text-sand-900 mb-2">
              Your wishlist is empty
            </h3>
            <p className="text-sand-600 mb-6">
              Start adding items you love to your wishlist
            </p>
            <Link href="/products" className="btn-primary">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlist.items.map((item) => (
              <div
                key={item.product._id}
                className="card group relative overflow-hidden"
              >
                {/* Remove Button */}
                <button
                  onClick={() => handleRemoveItem(item.product._id)}
                  disabled={removingItems.has(item.product._id)}
                  className="absolute top-4 right-4 z-10 bg-white rounded-full p-2 shadow-md hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-50"
                  title="Remove from wishlist"
                >
                  {removingItems.has(item.product._id) ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600"></div>
                  ) : (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  )}
                </button>

                {/* Product Image */}
                <Link href={`/products/${item.product.slug}`}>
                  <div className="aspect-square bg-sand-100 rounded-lg overflow-hidden mb-4">
                    {item.product.mainImage ? (
                      <img
                        src={item.product.mainImage}
                        alt={item.product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-sand-400">
                        No image
                      </div>
                    )}
                  </div>
                </Link>

                {/* Product Info */}
                <div className="space-y-2">
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="block"
                  >
                    <h3 className="font-serif font-semibold text-sand-900 group-hover:text-primary-600 transition-colors line-clamp-2">
                      {item.product.name}
                    </h3>
                  </Link>

                  <div className="flex items-baseline gap-2">
                    {item.product.salePrice ? (
                      <>
                        <span className="text-xl font-semibold text-primary-600">
                          {formatCurrency(item.product.salePrice)}
                        </span>
                        <span className="text-sm text-sand-500 line-through">
                          {formatCurrency(item.product.price)}
                        </span>
                      </>
                    ) : (
                      <span className="text-xl font-semibold text-sand-900">
                        {formatCurrency(item.product.price)}
                      </span>
                    )}
                  </div>

                  {/* Stock Status */}
                  {item.product.stock <= 0 ? (
                    <p className="text-sm text-red-600 font-medium">Out of Stock</p>
                  ) : item.product.stock < 5 ? (
                    <p className="text-sm text-orange-600">
                      Only {item.product.stock} left
                    </p>
                  ) : (
                    <p className="text-sm text-green-600">In Stock</p>
                  )}

                  {/* Add to Cart Button */}
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="btn-primary w-full text-center mt-4"
                  >
                    View Product
                  </Link>
                </div>

                {/* Added Date */}
                <p className="text-xs text-sand-500 mt-3">
                  Added {new Date(item.addedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
