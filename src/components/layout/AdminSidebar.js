'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminSidebar() {
  const pathname = usePathname();

  const navigation = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: '📊' },
    { name: 'Products', href: '/admin/products', icon: '🛋️' },
    { name: 'Categories', href: '/admin/categories', icon: '📁' },
    { name: 'Orders', href: '/admin/orders', icon: '📦' },
    { name: 'Customers', href: '/admin/customers', icon: '👥' },
  ];

  return (
    <aside className="w-64 bg-white border-r border-sand-200 min-h-screen fixed left-0 top-0 pt-20">
      <div className="px-6 py-8">
        <h2 className="text-lg font-serif font-semibold text-sand-900 mb-6">Admin Panel</h2>
        <nav className="space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`
                  flex items-center px-4 py-3 rounded-lg transition-colors
                  ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 font-medium'
                      : 'text-sand-700 hover:bg-sand-50 hover:text-sand-900'
                  }
                `}
              >
                <span className="text-xl mr-3">{item.icon}</span>
                <span className="text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="absolute bottom-0 left-0 right-0 px-6 py-6 border-t border-sand-200">
        <Link
          href="/"
          className="flex items-center text-sm text-sand-600 hover:text-sand-900 transition-colors"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Website
        </Link>
      </div>
    </aside>
  );
}
