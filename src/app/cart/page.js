'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useToast } from '@/hooks/useToast';
import Header from '@/components/layout/Header';

export default function CartPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingItems, setUpdatingItems] = useState(new Set());

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user) {
      fetchCart();
    }
  }, [user, authLoading]);

  const fetchCart = async () => {
    try {
      const response = await fetch('/api/cart');
      const data = await response.json();

      if (data.success) {
        setCart(data.data.cart);
      } else {
        showToast('Failed to load cart', 'error');
      }
    } catch (error) {
      console.error('Fetch cart error:', error);
      showToast('Failed to load cart', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 0) return;

    setUpdatingItems(prev => new Set(prev).add(productId));

    try {
      const response = await fetch('/api/cart', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity: newQuantity }),
      });

      const data = await response.json();

      if (data.success) {
        if (newQuantity === 0) {
          showToast('Item removed from cart', 'success');
        }
        fetchCart();
      } else {
        showToast(data.error?.message || 'Failed to update cart', 'error');
      }
    } catch (error) {
      console.error('Update quantity error:', error);
      showToast('Failed to update cart', 'error');
    } finally {
      setUpdatingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
    }
  };

  const removeItem = async (productId) => {
    setUpdatingItems(prev => new Set(prev).add(productId));

    try {
      const response = await fetch(`/api/cart?productId=${productId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        showToast('Item removed from cart', 'success');
        fetchCart();
      } else {
        showToast(data.error?.message || 'Failed to remove item', 'error');
      }
    } catch (error) {
      console.error('Remove item error:', error);
      showToast('Failed to remove item', 'error');
    } finally {
      setUpdatingItems(prev => {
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

  const getItemPrice = (item) => {
    return item.product?.salePrice || item.product?.price || item.price;
  };

  const calculateSubtotal = () => {
    if (!cart?.items) return 0;
    return cart.items.reduce((sum, item) => {
      return sum + (getItemPrice(item) * item.quantity);
    }, 0);
  };

  if (authLoading || loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-sand-50 py-12">
          <div className="container-custom">
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          </div>
        </div>
      </>
    );
  }

  const subtotal = calculateSubtotal();
  const shipping = subtotal > 0 ? (subtotal > 100 ? 0 : 15) : 0;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  return (
    <>
      <Header />
      <div className="min-h-screen bg-sand-50 py-12">
        <div className="container-custom">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-serif font-semibold text-sand-900 mb-2">
              Shopping Cart
            </h1>
            <p className="text-sand-600">
              {cart?.items?.length > 0
                ? `${cart.items.length} item(s) in your cart`
                : 'Your cart is empty'}
            </p>
          </div>

          {!cart?.items || cart.items.length === 0 ? (
            <div className="card text-center py-12">
              <div className="text-6xl mb-4">🛒</div>
              <h3 className="text-xl font-serif font-semibold text-sand-900 mb-2">
                Your cart is empty
              </h3>
              <p className="text-sand-600 mb-6">
                Add some items to get started
              </p>
              <Link href="/products" className="btn-primary">
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                {cart.items.map((item) => {
                  const price = getItemPrice(item);
                  const isUpdating = updatingItems.has(item.product._id);

                  return (
                    <div
                      key={item.product._id}
                      className="card flex items-center gap-6"
                    >
                      {/* Product Image */}
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="w-24 h-24 bg-sand-100 rounded-lg overflow-hidden flex-shrink-0"
                      >
                        {item.product.mainImage ? (
                          <img
                            src={item.product.mainImage}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-sand-400">
                            No image
                          </div>
                        )}
                      </Link>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/products/${item.product.slug}`}
                          className="block"
                        >
                          <h3 className="font-serif font-semibold text-sand-900 hover:text-primary-600 transition-colors mb-1">
                            {item.product.name}
                          </h3>
                        </Link>
                        <p className="text-sm text-sand-600 mb-2">
                          SKU: {item.product.sku}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-semibold text-sand-900">
                            {formatCurrency(price)}
                          </span>
                          {item.product.salePrice && (
                            <span className="text-sm text-sand-500 line-through">
                              {formatCurrency(item.product.price)}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-4">
                        <div className="flex items-center border border-sand-300 rounded-lg">
                          <button
                            onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                            disabled={isUpdating || item.quantity <= 1}
                            className="px-3 py-2 text-sand-700 hover:bg-sand-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            −
                          </button>
                          <span className="px-4 py-2 text-sand-900 font-medium min-w-[3rem] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                            disabled={isUpdating || item.quantity >= item.product.stock}
                            className="px-3 py-2 text-sand-700 hover:bg-sand-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right min-w-[5rem]">
                          <p className="text-lg font-semibold text-sand-900">
                            {formatCurrency(price * item.quantity)}
                          </p>
                        </div>

                        <button
                          onClick={() => removeItem(item.product._id)}
                          disabled={isUpdating}
                          className="text-red-600 hover:text-red-700 p-2 disabled:opacity-50"
                          title="Remove item"
                        >
                          {isUpdating ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600"></div>
                          ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="card sticky top-6">
                  <h2 className="text-xl font-serif font-semibold text-sand-900 mb-6">
                    Order Summary
                  </h2>

                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between text-sand-700">
                      <span>Subtotal</span>
                      <span>{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sand-700">
                      <span>Shipping</span>
                      <span>
                        {shipping === 0 ? (
                          <span className="text-green-600">Free</span>
                        ) : (
                          formatCurrency(shipping)
                        )}
                      </span>
                    </div>
                    {subtotal > 0 && subtotal < 100 && (
                      <p className="text-xs text-sand-600">
                        Add {formatCurrency(100 - subtotal)} more for free shipping
                      </p>
                    )}
                    <div className="flex justify-between text-sand-700">
                      <span>Tax (8%)</span>
                      <span>{formatCurrency(tax)}</span>
                    </div>
                    <div className="border-t border-sand-200 pt-4 flex justify-between text-xl font-semibold text-sand-900">
                      <span>Total</span>
                      <span>{formatCurrency(total)}</span>
                    </div>
                  </div>

                  <button className="btn-primary w-full mb-3">
                    Proceed to Checkout
                  </button>
                  <Link
                    href="/products"
                    className="btn-secondary w-full text-center block"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
