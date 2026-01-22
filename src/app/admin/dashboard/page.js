'use client';

import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

export default function AdminDashboard() {
  const { user } = useAuth();

  const stats = [
    { name: 'Total Products', value: '0', icon: '🛋️', href: '/admin/products' },
    { name: 'Total Orders', value: '0', icon: '📦', href: '/admin/orders' },
    { name: 'Total Customers', value: '0', icon: '👥', href: '/admin/customers' },
    { name: 'Categories', value: '0', icon: '📁', href: '/admin/categories' },
  ];

  const recentActivity = [
    { type: 'info', message: 'Admin dashboard initialized', time: 'Just now' },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-serif font-semibold text-sand-900 mb-2">
          Welcome back, {user?.firstName}
        </h1>
        <p className="text-sand-600">Here&apos;s what&apos;s happening with your store today</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <Link
            key={stat.name}
            href={stat.href}
            className="card hover:border-primary-200 border border-transparent transition-all"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-sand-600 mb-1">{stat.name}</p>
                <p className="text-3xl font-serif font-semibold text-sand-900">{stat.value}</p>
              </div>
              <div className="text-4xl opacity-50">{stat.icon}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="card">
          <h2 className="text-xl font-serif font-semibold text-sand-900 mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="w-2 h-2 bg-primary-500 rounded-full mt-2"></div>
                </div>
                <div className="ml-4">
                  <p className="text-sm text-sand-900">{activity.message}</p>
                  <p className="text-xs text-sand-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-xl font-serif font-semibold text-sand-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              href="/admin/products/new"
              className="flex items-center justify-between p-4 bg-sand-50 hover:bg-sand-100 rounded-lg transition-colors group"
            >
              <div className="flex items-center">
                <span className="text-2xl mr-3">➕</span>
                <span className="text-sm font-medium text-sand-900">Add New Product</span>
              </div>
              <svg className="w-5 h-5 text-sand-400 group-hover:text-sand-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <Link
              href="/admin/categories"
              className="flex items-center justify-between p-4 bg-sand-50 hover:bg-sand-100 rounded-lg transition-colors group"
            >
              <div className="flex items-center">
                <span className="text-2xl mr-3">📁</span>
                <span className="text-sm font-medium text-sand-900">Manage Categories</span>
              </div>
              <svg className="w-5 h-5 text-sand-400 group-hover:text-sand-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <Link
              href="/admin/orders"
              className="flex items-center justify-between p-4 bg-sand-50 hover:bg-sand-100 rounded-lg transition-colors group"
            >
              <div className="flex items-center">
                <span className="text-2xl mr-3">📦</span>
                <span className="text-sm font-medium text-sand-900">View Orders</span>
              </div>
              <svg className="w-5 h-5 text-sand-400 group-hover:text-sand-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Setup Guide */}
      <div className="card mt-6 bg-primary-50 border border-primary-200">
        <h2 className="text-xl font-serif font-semibold text-sand-900 mb-4">🚀 Getting Started</h2>
        <p className="text-sand-700 mb-4">Complete these steps to set up your store:</p>
        <div className="space-y-3">
          <div className="flex items-center text-sm">
            <svg className="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sand-700">Admin account created</span>
          </div>
          <div className="flex items-center text-sm">
            <svg className="w-5 h-5 text-sand-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <Link href="/admin/categories" className="text-sand-700 hover:text-primary-700 underline">
              Add product categories
            </Link>
          </div>
          <div className="flex items-center text-sm">
            <svg className="w-5 h-5 text-sand-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <Link href="/admin/products/new" className="text-sand-700 hover:text-primary-700 underline">
              Add your first product
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
