'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { createProductSchema } from '@/lib/validators';
import { useToast } from '@/hooks/useToast';
import ImageUpload from './ImageUpload';

export default function ProductForm({
  initialData,
  onSubmit,
  isSubmitting,
  isEditing = false,
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    control,
  } = useForm({
    resolver: zodResolver(createProductSchema),
    defaultValues: initialData || {
      name: '',
      description: '',
      shortDescription: '',
      price: '',
      salePrice: '',
      category: '',
      sku: '',
      stock: 0,
      mainImage: '',
      images: [],
      material: '',
      color: '',
      dimensions: {
        length: '',
        width: '',
        height: '',
        unit: 'inches',
      },
      weight: {
        value: '',
        unit: 'lbs',
      },
      tags: [],
      isActive: true,
      isFeatured: false,
    },
  });

  const images = watch('images') || [];
  const mainImage = watch('mainImage');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();

      if (data.success) {
        setCategories(data.data.categories || []);
      } else {
        showToast('Failed to load categories', 'error');
      }
    } catch (error) {
      console.error('Fetch categories error:', error);
      showToast('Failed to load categories', 'error');
    } finally {
      setLoadingCategories(false);
    }
  };

  const handleFormSubmit = (data) => {
    // Transform data for API
    const formattedData = {
      ...data,
      price: parseFloat(data.price),
      salePrice: data.salePrice ? parseFloat(data.salePrice) : null,
      stock: parseInt(data.stock),
      dimensions: data.dimensions.length ? {
        length: parseFloat(data.dimensions.length),
        width: parseFloat(data.dimensions.width),
        height: parseFloat(data.dimensions.height),
        unit: data.dimensions.unit,
      } : undefined,
      weight: data.weight.value ? {
        value: parseFloat(data.weight.value),
        unit: data.weight.unit,
      } : undefined,
      tags: data.tags?.filter(tag => tag.trim()).map(tag => tag.trim()) || [],
      mainImage: data.images?.[0] || data.mainImage,
      images: data.images || [],
    };

    onSubmit(formattedData);
  };

  const handleImagesChange = (urls) => {
    setValue('images', urls, { shouldValidate: true });
    if (urls.length > 0) {
      setValue('mainImage', urls[0], { shouldValidate: true });
    } else {
      setValue('mainImage', '', { shouldValidate: true });
    }
  };

  const handleTagsChange = (e) => {
    const tagsString = e.target.value;
    const tagsArray = tagsString.split(',').map(tag => tag.trim()).filter(Boolean);
    setValue('tags', tagsArray);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-8">
      {/* Basic Information Section */}
      <div className="card">
        <h2 className="text-xl font-serif font-semibold text-sand-900 mb-6">
          Basic Information
        </h2>
        <div className="space-y-6">
          {/* Product Name */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register('name')}
              className="input"
              placeholder="e.g., Mid-Century Modern Sofa"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          {/* Short Description */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Short Description
            </label>
            <input
              type="text"
              {...register('shortDescription')}
              className="input"
              placeholder="Brief one-line description"
              maxLength={500}
            />
            {errors.shortDescription && (
              <p className="mt-1 text-sm text-red-600">{errors.shortDescription.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              {...register('description')}
              className="input"
              rows={6}
              placeholder="Detailed product description..."
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Category <span className="text-red-500">*</span>
            </label>
            {loadingCategories ? (
              <div className="input flex items-center text-sand-500">Loading categories...</div>
            ) : (
              <select {...register('category')} className="input">
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            )}
            {errors.category && (
              <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
            )}
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Tags
            </label>
            <input
              type="text"
              defaultValue={initialData?.tags?.join(', ') || ''}
              onChange={handleTagsChange}
              className="input"
              placeholder="modern, sofa, living-room (comma-separated)"
            />
            <p className="mt-1 text-xs text-sand-500">
              Separate tags with commas
            </p>
          </div>
        </div>
      </div>

      {/* Pricing & Inventory Section */}
      <div className="card">
        <h2 className="text-xl font-serif font-semibold text-sand-900 mb-6">
          Pricing & Inventory
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Price */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Regular Price ($) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              {...register('price', { valueAsNumber: true })}
              className="input"
              placeholder="999.99"
            />
            {errors.price && (
              <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
            )}
          </div>

          {/* Sale Price */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Sale Price ($)
            </label>
            <input
              type="number"
              step="0.01"
              {...register('salePrice', { valueAsNumber: true })}
              className="input"
              placeholder="799.99"
            />
            {errors.salePrice && (
              <p className="mt-1 text-sm text-red-600">{errors.salePrice.message}</p>
            )}
          </div>

          {/* SKU */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              SKU <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register('sku')}
              className="input"
              placeholder="SOF-MCM-001"
            />
            {errors.sku && (
              <p className="mt-1 text-sm text-red-600">{errors.sku.message}</p>
            )}
          </div>

          {/* Stock */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Stock Quantity <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              {...register('stock', { valueAsNumber: true })}
              className="input"
              placeholder="10"
            />
            {errors.stock && (
              <p className="mt-1 text-sm text-red-600">{errors.stock.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Images Section */}
      <div className="card">
        <h2 className="text-xl font-serif font-semibold text-sand-900 mb-6">
          Product Images
        </h2>
        <Controller
          name="images"
          control={control}
          render={({ field }) => (
            <ImageUpload
              value={field.value || []}
              onChange={handleImagesChange}
              maxImages={8}
              label="Product Images"
              required
            />
          )}
        />
        {errors.mainImage && (
          <p className="mt-2 text-sm text-red-600">{errors.mainImage.message}</p>
        )}
      </div>

      {/* Physical Attributes Section */}
      <div className="card">
        <h2 className="text-xl font-serif font-semibold text-sand-900 mb-6">
          Physical Attributes
        </h2>
        <div className="space-y-6">
          {/* Material */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Material
            </label>
            <input
              type="text"
              {...register('material')}
              className="input"
              placeholder="e.g., Premium Linen Fabric"
            />
          </div>

          {/* Color */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Color
            </label>
            <input
              type="text"
              {...register('color')}
              className="input"
              placeholder="e.g., Charcoal Gray"
            />
          </div>

          {/* Dimensions */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Dimensions
            </label>
            <div className="grid grid-cols-4 gap-4">
              <input
                type="number"
                step="0.1"
                {...register('dimensions.length', { valueAsNumber: true })}
                className="input"
                placeholder="Length"
              />
              <input
                type="number"
                step="0.1"
                {...register('dimensions.width', { valueAsNumber: true })}
                className="input"
                placeholder="Width"
              />
              <input
                type="number"
                step="0.1"
                {...register('dimensions.height', { valueAsNumber: true })}
                className="input"
                placeholder="Height"
              />
              <select {...register('dimensions.unit')} className="input">
                <option value="inches">Inches</option>
                <option value="cm">CM</option>
              </select>
            </div>
          </div>

          {/* Weight */}
          <div>
            <label className="block text-sm font-medium text-sand-700 mb-2">
              Weight
            </label>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                step="0.1"
                {...register('weight.value', { valueAsNumber: true })}
                className="input"
                placeholder="Value"
              />
              <select {...register('weight.unit')} className="input">
                <option value="lbs">LBS</option>
                <option value="kg">KG</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Status Section */}
      <div className="card">
        <h2 className="text-xl font-serif font-semibold text-sand-900 mb-6">
          Status
        </h2>
        <div className="space-y-4">
          {/* Is Active */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              {...register('isActive')}
              className="w-4 h-4 text-primary-600 border-sand-300 rounded focus:ring-primary-500"
            />
            <label htmlFor="isActive" className="ml-3 text-sm font-medium text-sand-700">
              Active (visible to customers)
            </label>
          </div>

          {/* Is Featured */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="isFeatured"
              {...register('isFeatured')}
              className="w-4 h-4 text-primary-600 border-sand-300 rounded focus:ring-primary-500"
            />
            <label htmlFor="isFeatured" className="ml-3 text-sm font-medium text-sand-700">
              Featured (show on homepage)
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
            ? 'Update Product'
            : 'Create Product'}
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
