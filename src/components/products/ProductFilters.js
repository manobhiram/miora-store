'use client';

import { useState, useEffect } from 'react';

export default function ProductFilters({ onFilterChange, currentFilters }) {
  const [categories, setCategories] = useState([]);
  const [minPrice, setMinPrice] = useState(currentFilters.minPrice || '');
  const [maxPrice, setMaxPrice] = useState(currentFilters.maxPrice || '');
  const [selectedCategory, setSelectedCategory] = useState(currentFilters.category || '');
  const [sortBy, setSortBy] = useState(currentFilters.sortBy || 'createdAt');
  const [sortOrder, setSortOrder] = useState(currentFilters.sortOrder || 'desc');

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
      console.error('Fetch categories error:', error);
    }
  };

  const handleApplyFilters = () => {
    onFilterChange({
      category: selectedCategory,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      sortBy,
      sortOrder,
      page: 1, // Reset to page 1 when filters change
    });
  };

  const handleClearFilters = () => {
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('createdAt');
    setSortOrder('desc');
    onFilterChange({
      category: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      sortBy: 'createdAt',
      sortOrder: 'desc',
      page: 1,
    });
  };

  const hasActiveFilters = selectedCategory || minPrice || maxPrice;

  return (
    <div className="card sticky top-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-serif font-semibold text-sand-900">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={handleClearFilters}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="space-y-6">
        {/* Categories */}
        <div>
          <h4 className="text-sm font-medium text-sand-700 mb-3">Category</h4>
          <div className="space-y-2">
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="category"
                value=""
                checked={selectedCategory === ''}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-4 h-4 text-primary-600 border-sand-300 focus:ring-primary-500"
              />
              <span className="ml-3 text-sm text-sand-700">All Categories</span>
            </label>
            {categories.map((category) => (
              <label key={category._id} className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="category"
                  value={category._id}
                  checked={selectedCategory === category._id}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-4 h-4 text-primary-600 border-sand-300 focus:ring-primary-500"
                />
                <span className="ml-3 text-sm text-sand-700">{category.name}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Price Range */}
        <div>
          <h4 className="text-sm font-medium text-sand-700 mb-3">Price Range</h4>
          <div className="space-y-3">
            <input
              type="number"
              placeholder="Min price"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="input text-sm"
            />
            <input
              type="number"
              placeholder="Max price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="input text-sm"
            />
          </div>
        </div>

        {/* Sort */}
        <div>
          <h4 className="text-sm font-medium text-sand-700 mb-3">Sort By</h4>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input text-sm mb-2"
          >
            <option value="createdAt">Newest</option>
            <option value="price">Price</option>
            <option value="name">Name</option>
            <option value="averageRating">Rating</option>
          </select>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="input text-sm"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>

        {/* Apply button */}
        <button onClick={handleApplyFilters} className="btn-primary w-full">
          Apply Filters
        </button>
      </div>
    </div>
  );
}
