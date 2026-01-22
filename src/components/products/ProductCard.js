'use client';

import Link from 'next/link';
import { formatPrice } from '@/utils/helpers';

export default function ProductCard({ product, variant = 'grid' }) {
  return (
    <Link href={`/products/${product.slug}`}>
      <div className="card group hover:shadow-lg transition-shadow cursor-pointer overflow-hidden h-full">
        {/* Product image */}
        <div className="aspect-square bg-sand-100 overflow-hidden mb-4">
          {product.mainImage ? (
            <img
              src={product.mainImage}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sand-400">
              <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

        {/* Product info */}
        <div className="p-4">
          {/* Category badge */}
          {product.category && (
            <span className="text-xs text-primary-600 font-medium uppercase tracking-wide">
              {product.category.name}
            </span>
          )}

          {/* Product name */}
          <h3 className="text-lg font-serif font-semibold text-sand-900 mt-1 mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">
            {product.name}
          </h3>

          {/* Short description */}
          {product.shortDescription && (
            <p className="text-sm text-sand-600 mb-3 line-clamp-2">
              {product.shortDescription}
            </p>
          )}

          {/* Price */}
          <div className="flex items-center gap-2 mb-2">
            {product.salePrice ? (
              <>
                <span className="text-lg font-semibold text-primary-600">
                  {formatPrice(product.salePrice)}
                </span>
                <span className="text-sm text-sand-500 line-through">
                  {formatPrice(product.price)}
                </span>
                {product.discountPercentage > 0 && (
                  <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                    {product.discountPercentage}% OFF
                  </span>
                )}
              </>
            ) : (
              <span className="text-lg font-semibold text-sand-900">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {/* Stock status */}
          <div className="mt-2">
            {product.inStock || product.stock > 0 ? (
              <span className="text-xs text-green-700 font-medium">In Stock</span>
            ) : (
              <span className="text-xs text-red-700 font-medium">Out of Stock</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
