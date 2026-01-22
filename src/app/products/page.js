'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import ProductCard from '@/components/products/ProductCard';
import ProductFilters from '@/components/products/ProductFilters';
import { useToast } from '@/hooks/useToast';

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);

  // Extract filters from URL
  const currentPage = parseInt(searchParams.get('page')) || 1;
  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortOrder = searchParams.get('sortOrder') || 'desc';

  useEffect(() => {
    fetchProducts();
  }, [searchParams]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      // Build query string
      const params = new URLSearchParams();
      params.set('page', currentPage.toString());
      if (category) params.set('category', category);
      if (search) params.set('search', search);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      params.set('sortBy', sortBy);
      params.set('sortOrder', sortOrder);

      const response = await fetch(`/api/products?${params.toString()}`);
      const data = await response.json();

      if (data.success) {
        setProducts(data.data.products || []);
        setPagination(data.pagination);
      } else {
        showToast('Failed to load products', 'error');
      }
    } catch (error) {
      console.error('Fetch products error:', error);
      showToast('Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filters) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.set(key, value);
      }
    });
    router.push(`/products?${params.toString()}`);
  };

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', newPage.toString());
    router.push(`/products?${params.toString()}`);
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-sand-50">
        {/* Hero/Breadcrumb section */}
        <section className="bg-white border-b border-sand-200 py-8">
          <div className="container mx-auto px-6">
            <h1 className="text-4xl font-serif font-semibold text-sand-900 mb-2">
              Our Collection
            </h1>
            <p className="text-sand-600">
              Discover timeless furniture pieces for your home
            </p>
          </div>
        </section>

        {/* Main content */}
        <div className="container mx-auto px-6 py-12">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters sidebar */}
            <aside className="w-full lg:w-64 flex-shrink-0">
              <ProductFilters
                onFilterChange={handleFilterChange}
                currentFilters={{ category, minPrice, maxPrice, sortBy, sortOrder }}
              />
            </aside>

            {/* Products grid */}
            <div className="flex-1">
              {/* Results header */}
              <div className="mb-6 flex items-center justify-between">
                <p className="text-sand-600">
                  {pagination ? `${pagination.total} product${pagination.total !== 1 ? 's' : ''} found` : 'Loading...'}
                </p>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
              ) : products.length === 0 ? (
                <div className="card text-center py-12">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-serif font-semibold text-sand-900 mb-2">
                    No products found
                  </h3>
                  <p className="text-sand-600 mb-6">
                    Try adjusting your filters or search terms
                  </p>
                  <button
                    onClick={() => router.push('/products')}
                    className="btn-secondary"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <>
                  {/* Products grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {pagination && pagination.totalPages > 1 && (
                    <div className="mt-12 flex justify-center items-center gap-2">
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={!pagination.hasPrevPage}
                        className="px-4 py-2 border border-sand-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-sand-50"
                      >
                        Previous
                      </button>

                      <div className="flex items-center gap-2">
                        {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
                          let pageNum;
                          if (pagination.totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= pagination.totalPages - 2) {
                            pageNum = pagination.totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }

                          return (
                            <button
                              key={pageNum}
                              onClick={() => handlePageChange(pageNum)}
                              className={`px-4 py-2 border rounded-md ${
                                currentPage === pageNum
                                  ? 'bg-primary-600 text-white border-primary-600'
                                  : 'border-sand-300 hover:bg-sand-50'
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={!pagination.hasNextPage}
                        className="px-4 py-2 border border-sand-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-sand-50"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <>
        <Header />
        <main className="min-h-screen bg-sand-50">
          <section className="bg-white border-b border-sand-200 py-8">
            <div className="container mx-auto px-6">
              <div className="animate-pulse">
                <div className="h-10 bg-gray-200 rounded w-1/3 mb-2"></div>
                <div className="h-6 bg-gray-200 rounded w-1/4"></div>
              </div>
            </div>
          </section>
          <div className="container mx-auto px-6 py-12">
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          </div>
        </main>
      </>
    }>
      <ProductsContent />
    </Suspense>
  );
}
