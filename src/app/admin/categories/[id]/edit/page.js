'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import CategoryForm from '@/components/categories/CategoryForm';
import { useToast } from '@/hooks/useToast';

export default function EditCategoryPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchCategory();
    }
  }, [params.id]);

  const fetchCategory = async () => {
    try {
      const response = await fetch(`/api/categories/${params.id}`);
      const data = await response.json();

      if (data.success) {
        setCategory(data.data.category);
      } else {
        showToast('Failed to load category', 'error');
        router.push('/admin/categories');
      }
    } catch (error) {
      console.error('Fetch category error:', error);
      showToast('Failed to load category', 'error');
      router.push('/admin/categories');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!category) {
    return null;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-sand-600 mb-4">
          <Link href="/admin/categories" className="hover:text-primary-600">
            Categories
          </Link>
          <span>/</span>
          <span className="text-sand-900">Edit {category.name}</span>
        </div>
        <h1 className="text-4xl font-serif font-semibold text-sand-900">Edit Category</h1>
      </div>

      {/* Form */}
      <CategoryForm initialData={category} isEditing={true} />
    </div>
  );
}
