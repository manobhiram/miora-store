'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useToast } from '@/hooks/useToast';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/orders');
      const data = await response.json();

      if (data.success) {
        setOrders(data.data.orders || []);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      showToast('Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800',
      shipped: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      refunded: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-serif font-semibold text-sand-900 mb-2">Orders</h1>
          <p className="text-sand-600">Manage and track customer orders</p>
        </div>
      </div>

      {/* Orders Table */}
      {orders.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-serif font-semibold text-sand-900 mb-2">No orders yet</h3>
          <p className="text-sand-600">Orders will appear here when customers make purchases</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full">
            <thead className="bg-sand-50 border-b border-sand-200">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Order #</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Customer</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Date</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Items</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Total</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Status</th>
                <th className="text-right px-6 py-4 text-sm font-medium text-sand-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-sand-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-sand-900">{order.orderNumber}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm">
                      <div className="font-medium text-sand-900">
                        {order.user?.firstName} {order.user?.lastName}
                      </div>
                      <div className="text-sand-500">{order.user?.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-sand-700">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-6 py-4 text-sm text-sand-700">
                    {order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}
                  </td>
                  <td className="px-6 py-4 text-sm text-sand-900 font-medium">
                    ${order.totals?.grandTotal?.toFixed(2) || '0.00'}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus?.charAt(0).toUpperCase() + order.orderStatus?.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                      >
                        View
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
