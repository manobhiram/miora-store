'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/useToast';
import ImageUpload from '@/components/products/ImageUpload';

export default function CategoryForm({ initialData, isEditing = false }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    image: initialData?.image || '',
    isActive: initialData?.isActive !== undefined ? initialData.isActive : true,
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = (urls) => {
    setFormData(prev => ({
      ...prev,
      image: urls[0] || ''
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Category name is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const url = isEditing
        ? `/api/categories/${initialData._id}`
        : '/api/categories';

      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        showToast(
          isEditing ? 'Category updated successfully' : 'Category created successfully',
          'success'
        );
        router.push('/admin/categories');
        router.refresh();
      } else {
        showToast(data.error?.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Submit error:', error);
      showToast('Failed to save category', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Information */}
      <div className="card">
        <h2 className="text-xl font-serif font-semibold text-sand-900 mb-6">
          Category Information
        </h2>
        <div className="space-y-6">
          {/* Category Name */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Category Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="input"
              placeholder="e.g., Living Room Furniture"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="input"
              rows={4}
              placeholder="Brief description of this category..."
            />
          </div>

          {/* Category Image */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Category Image
            </label>
            <ImageUpload
              value={formData.image ? [formData.image] : []}
              onChange={handleImageChange}
              maxImages={1}
              label="Category Image"
            />
          </div>

          {/* Status */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="w-4 h-4 text-primary-600 border-sand-300 rounded focus:ring-primary-500"
            />
            <label htmlFor="isActive" className="ml-3 text-sm font-medium text-sand-700">
              Active (visible to customers)
            </label>
          </div>
        </div>
      </div>

      {/* Submit Buttons */}
      <div className="flex items-center gap-4 pt-6 border-t border-sand-200">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary"
        >
          {isSubmitting
            ? 'Saving...'
            : isEditing
            ? 'Update Category'
            : 'Create Category'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-secondary"
          disabled={isSubmitting}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
