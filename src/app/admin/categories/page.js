'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useToast } from '@/hooks/useToast';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();

      if (data.success) {
        setCategories(data.data.categories || []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      showToast('Failed to load categories', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this category?')) {
      return;
    }

    try {
      const response = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        showToast('Category deleted successfully', 'success');
        fetchCategories();
      } else {
        showToast(data.error.message || 'Failed to delete category', 'error');
      }
    } catch (error) {
      console.error('Error deleting category:', error);
      showToast('Failed to delete category', 'error');
    }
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
          <h1 className="text-4xl font-serif font-semibold text-sand-900 mb-2">Categories</h1>
          <p className="text-sand-600">Organize your products into categories</p>
        </div>
        <Link href="/admin/categories/new" className="btn-primary">
          + Add Category
        </Link>
      </div>

      {/* Categories Table */}
      {categories.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">📁</div>
          <h3 className="text-xl font-serif font-semibold text-sand-900 mb-2">No categories yet</h3>
          <p className="text-sand-600 mb-6">Get started by adding your first category</p>
          <Link href="/admin/categories/new" className="btn-primary">
            Add Your First Category
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full">
            <thead className="bg-sand-50 border-b border-sand-200">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Category</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Slug</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Description</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-sand-700">Status</th>
                <th className="text-right px-6 py-4 text-sm font-medium text-sand-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {categories.map((category) => (
                <tr key={category._id} className="hover:bg-sand-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      {category.image && (
                        <div className="w-12 h-12 bg-sand-200 rounded-lg mr-3 flex-shrink-0">
                          <img
                            src={category.image}
                            alt={category.name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        </div>
                      )}
                      <div className="font-medium text-sand-900">{category.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-sand-600">
                    {category.slug}
                  </td>
                  <td className="px-6 py-4 text-sm text-sand-700">
                    {category.description ? (
                      <span className="line-clamp-2">{category.description}</span>
                    ) : (
                      <span className="text-sand-400 italic">No description</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        category.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {category.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Link
                        href={`/admin/categories/${category._id}/edit`}
                        className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(category._id)}
                        className="text-red-600 hover:text-red-700 text-sm font-medium"
                      >
                        Delete
                      </button>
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
