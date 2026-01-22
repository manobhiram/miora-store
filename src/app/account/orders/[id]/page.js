'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useToast } from '@/hooks/useToast';

export default function CustomerOrderDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user && params.id) {
      fetchOrder();
    }
  }, [user, authLoading, params.id]);

  const fetchOrder = async () => {
    try {
      const response = await fetch(`/api/orders/${params.id}`);
      const data = await response.json();

      if (data.success) {
        // Verify this order belongs to the logged-in user
        if (data.data.order.user._id !== user._id) {
          showToast('Unauthorized access', 'error');
          router.push('/account/orders');
          return;
        }
        setOrder(data.data.order);
      } else {
        showToast('Failed to load order', 'error');
        router.push('/account/orders');
      }
    } catch (error) {
      console.error('Fetch order error:', error);
      showToast('Failed to load order', 'error');
      router.push('/account/orders');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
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

  if (!order) {
    return null;
  }

  return (
    <div className="min-h-screen bg-sand-50 py-12">
      <div className="container-custom">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-sand-600 mb-6">
          <Link href="/account/orders" className="hover:text-primary-600">
            My Orders
          </Link>
          <span>/</span>
          <span className="text-sand-900">
            Order #{order.orderNumber || order._id.slice(-8).toUpperCase()}
          </span>
        </div>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-4xl font-serif font-semibold text-sand-900 mb-2">
              Order #{order.orderNumber || order._id.slice(-8).toUpperCase()}
            </h1>
            <p className="text-sand-600">Placed on {formatDate(order.createdAt)}</p>
          </div>
          <div className="mt-4 md:mt-0">
            <span
              className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(
                order.status
              )}`}
            >
              {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <div className="card">
              <h2 className="text-xl font-serif font-semibold text-sand-900 mb-6">
                Order Items
              </h2>
              <div className="space-y-4">
                {order.items?.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 pb-4 border-b border-sand-200 last:border-0"
                  >
                    {item.product?.mainImage && (
                      <div className="w-20 h-20 bg-sand-100 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={item.product.mainImage}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.product?.slug}`}
                        className="font-medium text-sand-900 hover:text-primary-600 block truncate"
                      >
                        {item.product?.name || 'Product'}
                      </Link>
                      <p className="text-sm text-sand-600">
                        SKU: {item.product?.sku}
                      </p>
                      <p className="text-sm text-sand-700 mt-1">
                        {formatCurrency(item.price)} × {item.quantity}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sand-900">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="card">
              <h3 className="text-lg font-serif font-semibold text-sand-900 mb-4">
                Shipping Address
              </h3>
              {order.shippingAddress && (
                <div className="text-sand-700">
                  <p className="font-medium text-sand-900">
                    {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                  </p>
                  <p>{order.shippingAddress.street}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                    {order.shippingAddress.zipCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                  {order.shippingAddress.phone && (
                    <p className="mt-2">Phone: {order.shippingAddress.phone}</p>
                  )}
                </div>
              )}
            </div>

            {/* Billing Address */}
            {order.billingAddress && (
              <div className="card">
                <h3 className="text-lg font-serif font-semibold text-sand-900 mb-4">
                  Billing Address
                </h3>
                <div className="text-sand-700">
                  <p className="font-medium text-sand-900">
                    {order.billingAddress.firstName} {order.billingAddress.lastName}
                  </p>
                  <p>{order.billingAddress.street}</p>
                  <p>
                    {order.billingAddress.city}, {order.billingAddress.state}{' '}
                    {order.billingAddress.zipCode}
                  </p>
                  <p>{order.billingAddress.country}</p>
                  {order.billingAddress.phone && (
                    <p className="mt-2">Phone: {order.billingAddress.phone}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Order Summary */}
            <div className="card sticky top-6">
              <h3 className="text-lg font-serif font-semibold text-sand-900 mb-4">
                Order Summary
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sand-700">
                  <span>Subtotal</span>
                  <span>{formatCurrency(order.subtotal || 0)}</span>
                </div>
                <div className="flex justify-between text-sand-700">
                  <span>Shipping</span>
                  <span>{formatCurrency(order.shippingCost || 0)}</span>
                </div>
                <div className="flex justify-between text-sand-700">
                  <span>Tax</span>
                  <span>{formatCurrency(order.tax || 0)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-{formatCurrency(order.discount)}</span>
                  </div>
                )}
                <div className="border-t border-sand-200 pt-3 flex justify-between text-lg font-semibold text-sand-900">
                  <span>Total</span>
                  <span>{formatCurrency(order.totalAmount)}</span>
                </div>
              </div>

              {/* Payment Method */}
              <div className="mt-6 pt-6 border-t border-sand-200">
                <h4 className="text-sm font-medium text-sand-700 mb-2">
                  Payment Method
                </h4>
                <p className="text-sand-900">
                  {order.paymentMethod === 'card' ? 'Credit Card' : order.paymentMethod}
                </p>
                <p className="text-sm text-sand-600 mt-1">
                  Status:{' '}
                  <span
                    className={
                      order.paymentStatus === 'paid'
                        ? 'text-green-600'
                        : 'text-yellow-600'
                    }
                  >
                    {order.paymentStatus?.charAt(0).toUpperCase() +
                      order.paymentStatus?.slice(1)}
                  </span>
                </p>
              </div>

              {/* Tracking */}
              {order.trackingNumber && (
                <div className="mt-6 pt-6 border-t border-sand-200">
                  <h4 className="text-sm font-medium text-sand-700 mb-2">
                    Tracking Number
                  </h4>
                  <p className="text-sand-900 font-mono text-sm">
                    {order.trackingNumber}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
