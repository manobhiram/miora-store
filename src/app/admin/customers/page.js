'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useToast } from '@/hooks/useToast';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await fetch('/api/customers');
      const data = await response.json();

      if (data.success) {
        setCustomers(data.data.customers || []);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      showToast('Failed to load customers', 'error');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getRoleBadge = (role) => {
    const colors = {
      admin: 'bg-purple-100 text-purple-800',
      customer: 'bg-blue-100 text-blue-800',
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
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
          <h1 className="text-4xl font-serif font-semibold text-sand-900 mb-2">Customers</h1>
          <p className="text-sand-600">Manage your customer accounts</p>
        </div>
      </div>

      {/* Customers Table */}
      {customers.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-xl font-serif font-semibold text-sand-900 mb-2">No customers yet</h3>
          <p className="text-sand-600">Customer accounts will appear here when they register</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full">
            <thead className="bg-sand-50 border-b border-sand-200">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Customer</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Email</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Role</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Joined</th>
                <th className="text-right px-6 py-4 text-sm font-medium text-sand-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {customers.map((customer) => (
                <tr key={customer._id} className="hover:bg-sand-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                        <span className="text-primary-700 font-medium text-sm">
                          {customer.firstName?.charAt(0)}{customer.lastName?.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-sand-900">
                          {customer.firstName} {customer.lastName}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-sand-700">
                    {customer.email}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadge(
                        customer.role
                      )}`}
                    >
                      {customer.role?.charAt(0).toUpperCase() + customer.role?.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-sand-700">
                    {formatDate(customer.createdAt)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Link
                        href={`/admin/customers/${customer._id}`}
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
