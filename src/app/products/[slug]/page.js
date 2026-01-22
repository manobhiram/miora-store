'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { useToast } from '@/hooks/useToast';
import { formatPrice } from '@/utils/helpers';

export default function ProductDetailPage({ params }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    fetchProduct();
  }, [params.slug]);

  const fetchProduct = async () => {
    try {
      const response = await fetch(`/api/products/${params.slug}`);
      const data = await response.json();

      if (data.success) {
        setProduct(data.data.product);
      } else {
        showToast('Product not found', 'error');
        router.push('/products');
      }
    } catch (error) {
      console.error('Fetch product error:', error);
      showToast('Failed to load product', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="container mx-auto px-6 py-12">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        </div>
      </>
    );
  }

  if (!product) {
    return null;
  }

  const images = product.images && product.images.length > 0
    ? product.images
    : product.mainImage
    ? [product.mainImage]
    : [];

  return (
    <>
      <Header />
      <main className="min-h-screen bg-white">
        {/* Breadcrumbs */}
        <nav className="container mx-auto px-6 py-6 border-b border-sand-200">
          <ol className="flex items-center space-x-2 text-sm text-sand-600">
            <li><Link href="/" className="hover:text-sand-900">Home</Link></li>
            <li>/</li>
            <li><Link href="/products" className="hover:text-sand-900">Products</Link></li>
            {product.category && (
              <>
                <li>/</li>
                <li>
                  <Link href={`/products?category=${product.category._id}`} className="hover:text-sand-900">
                    {product.category.name}
                  </Link>
                </li>
              </>
            )}
            <li>/</li>
            <li className="text-sand-900">{product.name}</li>
          </ol>
        </nav>

        {/* Product details */}
        <div className="container mx-auto px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Image gallery */}
            <div>
              {/* Main image */}
              <div className="aspect-square bg-sand-100 rounded-lg mb-4 overflow-hidden">
                {images.length > 0 ? (
                  <img
                    src={images[selectedImage]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sand-400">
                    <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                )}
              </div>

              {/* Thumbnail gallery */}
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-4">
                  {images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`aspect-square bg-sand-100 rounded-lg overflow-hidden border-2 transition-colors ${
                        selectedImage === index
                          ? 'border-primary-600'
                          : 'border-transparent hover:border-sand-300'
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${product.name} - ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product info */}
            <div>
              <h1 className="text-4xl font-serif font-semibold text-sand-900 mb-4">
                {product.name}
              </h1>

              {/* Price */}
              <div className="mb-6">
                {product.salePrice ? (
                  <div className="flex items-center gap-4">
                    <span className="text-3xl font-semibold text-primary-600">
                      {formatPrice(product.salePrice)}
                    </span>
                    <span className="text-xl text-sand-500 line-through">
                      {formatPrice(product.price)}
                    </span>
                    {product.discountPercentage > 0 && (
                      <span className="px-3 py-1 bg-red-100 text-red-700 text-sm font-medium rounded-full">
                        {product.discountPercentage}% OFF
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="text-3xl font-semibold text-sand-900">
                    {formatPrice(product.price)}
                  </span>
                )}
              </div>

              {/* Stock status */}
              <div className="mb-6">
                {product.inStock ? (
                  <span className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                    In Stock ({product.stock} available)
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
                    Out of Stock
                  </span>
                )}
              </div>

              {/* Short description */}
              {product.shortDescription && (
                <p className="text-lg text-sand-600 mb-8">
                  {product.shortDescription}
                </p>
              )}

              {/* Add to cart button (placeholder for future) */}
              <button
                disabled={!product.inStock}
                className="btn-primary w-full mb-8"
              >
                {product.inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>

              {/* Product details */}
              <div className="border-t border-sand-200 pt-8">
                <h2 className="text-xl font-serif font-semibold text-sand-900 mb-4">
                  Product Details
                </h2>

                <dl className="space-y-4">
                  {product.sku && (
                    <div>
                      <dt className="text-sm font-medium text-sand-600">SKU</dt>
                      <dd className="text-sand-900">{product.sku}</dd>
                    </div>
                  )}

                  {product.category && (
                    <div>
                      <dt className="text-sm font-medium text-sand-600">Category</dt>
                      <dd className="text-sand-900">{product.category.name}</dd>
                    </div>
                  )}

                  {product.material && (
                    <div>
                      <dt className="text-sm font-medium text-sand-600">Material</dt>
                      <dd className="text-sand-900">{product.material}</dd>
                    </div>
                  )}

                  {product.color && (
                    <div>
                      <dt className="text-sm font-medium text-sand-600">Color</dt>
                      <dd className="text-sand-900">{product.color}</dd>
                    </div>
                  )}

                  {product.dimensions && product.dimensions.length && (
                    <div>
                      <dt className="text-sm font-medium text-sand-600">Dimensions</dt>
                      <dd className="text-sand-900">
                        {product.dimensions.length}&quot; L x {product.dimensions.width}&quot; W x {product.dimensions.height}&quot; H
                      </dd>
                    </div>
                  )}

                  {product.weight && product.weight.value && (
                    <div>
                      <dt className="text-sm font-medium text-sand-600">Weight</dt>
                      <dd className="text-sand-900">
                        {product.weight.value} {product.weight.unit}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Description */}
              {product.description && (
                <div className="border-t border-sand-200 mt-8 pt-8">
                  <h2 className="text-xl font-serif font-semibold text-sand-900 mb-4">
                    Description
                  </h2>
                  <div className="text-sand-700 leading-relaxed whitespace-pre-line">
                    {product.description}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
