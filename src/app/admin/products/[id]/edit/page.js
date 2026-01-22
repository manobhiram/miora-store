'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProductForm from '@/components/products/ProductForm';
import { useToast } from '@/hooks/useToast';

export default function EditProductPage({ params }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [params.id]);

  const fetchProduct = async () => {
    try {
      const response = await fetch(`/api/products/${params.id}`);
      const data = await response.json();

      if (data.success) {
        // Transform data to match form format
        const productData = {
          ...data.data.product,
          category: data.data.product.category._id,
        };
        setProduct(productData);
      } else {
        showToast('Product not found', 'error');
        router.push('/admin/products');
      }
    } catch (error) {
      console.error('Fetch product error:', error);
      showToast('Failed to load product', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/products/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        showToast('Product updated successfully', 'success');
        router.push('/admin/products');
      } else {
        showToast(data.error.message || 'Failed to update product', 'error');
      }
    } catch (error) {
      console.error('Update product error:', error);
      showToast('Failed to update product', 'error');
    } finally {
      setIsSubmitting(false);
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
      <div className="mb-8">
        <h1 className="text-4xl font-serif font-semibold text-sand-900 mb-2">
          Edit Product
        </h1>
        <p className="text-sand-600">Update product information</p>
      </div>

      <ProductForm
        initialData={product}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        isEditing
      />
    </div>
  );
}
