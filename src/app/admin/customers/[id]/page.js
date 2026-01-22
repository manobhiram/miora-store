'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useToast } from '@/hooks/useToast';

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchCustomer();
      fetchCustomerOrders();
    }
  }, [params.id]);

  const fetchCustomer = async () => {
    try {
      const response = await fetch(`/api/customers/${params.id}`);
      const data = await response.json();

      if (data.success) {
        setCustomer(data.data.customer);
      } else {
        showToast('Failed to load customer', 'error');
        router.push('/admin/customers');
      }
    } catch (error) {
      console.error('Fetch customer error:', error);
      showToast('Failed to load customer', 'error');
      router.push('/admin/customers');
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerOrders = async () => {
    try {
      const response = await fetch(`/api/orders?userId=${params.id}`);
      const data = await response.json();

      if (data.success) {
        setOrders(data.data.orders || []);
      }
    } catch (error) {
      console.error('Fetch orders error:', error);
    } finally {
      setOrdersLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!customer) {
    return null;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-sand-600 mb-4">
          <Link href="/admin/customers" className="hover:text-primary-600">
            Customers
          </Link>
          <span>/</span>
          <span className="text-sand-900">
            {customer.firstName} {customer.lastName}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-serif font-semibold text-sand-900">
            Customer Details
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Customer Info */}
        <div className="lg:col-span-1 space-y-6">
          {/* Customer Card */}
          <div className="card">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-primary-700 font-medium text-2xl">
                  {customer.firstName?.charAt(0)}
                  {customer.lastName?.charAt(0)}
                </span>
              </div>
              <h2 className="text-2xl font-serif font-semibold text-sand-900">
                {customer.firstName} {customer.lastName}
              </h2>
              <p className="text-sand-600 mt-1">{customer.email}</p>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium mt-3 ${
                  customer.role === 'admin'
                    ? 'bg-purple-100 text-purple-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {customer.role?.charAt(0).toUpperCase() + customer.role?.slice(1)}
              </span>
            </div>

            <div className="space-y-4 border-t border-sand-200 pt-6">
              <div>
                <label className="text-sm text-sand-600">Phone</label>
                <p className="text-sand-900">
                  {customer.phone || 'Not provided'}
                </p>
              </div>
              <div>
                <label className="text-sm text-sand-600">Member Since</label>
                <p className="text-sand-900">{formatDate(customer.createdAt)}</p>
              </div>
              <div>
                <label className="text-sm text-sand-600">Email Verified</label>
                <p className="text-sand-900">
                  {customer.isEmailVerified ? (
                    <span className="text-green-600">✓ Verified</span>
                  ) : (
                    <span className="text-red-600">✗ Not Verified</span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Order Statistics */}
          <div className="card">
            <h3 className="text-lg font-serif font-semibold text-sand-900 mb-4">
              Order Statistics
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sand-600">Total Orders</span>
                <span className="text-2xl font-semibold text-sand-900">
                  {customer.orderStats?.totalOrders || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sand-600">Total Spent</span>
                <span className="text-2xl font-semibold text-sand-900">
                  {formatCurrency(customer.orderStats?.totalSpent || 0)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sand-600">Average Order</span>
                <span className="text-xl font-semibold text-sand-900">
                  {formatCurrency(
                    customer.orderStats?.totalOrders > 0
                      ? customer.orderStats.totalSpent / customer.orderStats.totalOrders
                      : 0
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Addresses */}
          {customer.addresses && customer.addresses.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-serif font-semibold text-sand-900 mb-4">
                Saved Addresses
              </h3>
              <div className="space-y-4">
                {customer.addresses.map((address, index) => (
                  <div
                    key={index}
                    className="p-4 bg-sand-50 rounded-lg text-sm"
                  >
                    {address.isDefault && (
                      <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded mb-2 inline-block">
                        Default
                      </span>
                    )}
                    <p className="text-sand-900 font-medium">
                      {address.firstName} {address.lastName}
                    </p>
                    <p className="text-sand-700">{address.street}</p>
                    <p className="text-sand-700">
                      {address.city}, {address.state} {address.zipCode}
                    </p>
                    <p className="text-sand-700">{address.country}</p>
                    {address.phone && (
                      <p className="text-sand-700 mt-1">{address.phone}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Orders */}
        <div className="lg:col-span-2">
          <div className="card">
            <h3 className="text-xl font-serif font-semibold text-sand-900 mb-6">
              Order History
            </h3>

            {ordersLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📦</div>
                <p className="text-sand-600">No orders yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-sand-50 border-b border-sand-200">
                    <tr>
                      <th className="text-left px-6 py-3 text-xs font-medium text-sand-700 uppercase">
                        Order ID
                      </th>
                      <th className="text-left px-6 py-3 text-xs font-medium text-sand-700 uppercase">
                        Date
                      </th>
                      <th className="text-left px-6 py-3 text-xs font-medium text-sand-700 uppercase">
                        Status
                      </th>
                      <th className="text-right px-6 py-3 text-xs font-medium text-sand-700 uppercase">
                        Total
                      </th>
                      <th className="text-right px-6 py-3 text-xs font-medium text-sand-700 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-200">
                    {orders.map((order) => (
                      <tr key={order._id} className="hover:bg-sand-50">
                        <td className="px-6 py-4 text-sm font-medium text-sand-900">
                          #{order.orderNumber || order._id.slice(-8)}
                        </td>
                        <td className="px-6 py-4 text-sm text-sand-700">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                              order.status
                            )}`}
                          >
                            {order.status?.charAt(0).toUpperCase() +
                              order.status?.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-sand-900 text-right font-medium">
                          {formatCurrency(order.totalAmount)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link
                            href={`/admin/orders/${order._id}`}
                            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
