import React, { useState, useEffect } from 'react';
import ProductCard from '../../components/Products/ProductCard';
import { productAPI, categoryAPI } from '../../service/api';

const ProductsPage = () => {
  const [allProducts, setAllProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    category: '',
    priceRange: '',
    sortBy: 'name',
    inStock: false,
    minRating: 0
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const limit = 20;

  // Fetch all products initially
  const fetchAllProducts = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await productAPI.getProducts({ page: 1, limit: 1000 });
      const apiProducts = response.products || [];

      const transformed = apiProducts.map((product) => {
        // Calculate rating from reviews or use default
        const rating = calculateProductRating(product);
        
        return {
          id: product._id,
          name: product.title || product.name,
          price: product.discountPrice || product.price,
          oldPrice: product.discountPrice ? product.price : null,
          img: product.mainImage?.url || product.images?.[0]?.url || '/images/placeholder.jpg',
          rating: rating,
          reviewCount: product.reviewCount || product.ratings?.count || 0,
          stock: product.stock || 0,
          description: product.description || 'No description available',
          slug: product.slug,
          category: product.category?._id || product.category,
          categoryName: product.category?.name || 'Uncategorized',
          // Include reviews data for rating calculation
          reviews: product.reviews || [],
          ratings: product.ratings
        };
      });

      console.log('Products with ratings:', transformed.map(p => ({ name: p.name, rating: p.rating })));
      setAllProducts(transformed);
      setFilteredProducts(transformed);
      setTotalPages(Math.ceil(transformed.length / limit));
    } catch (err) {
      console.error(err);
      setError('Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate product rating from reviews or use available data
  const calculateProductRating = (product) => {
    // If product has explicit rating
    if (product.rating && product.rating > 0) {
      return product.rating;
    }
    
    // If product has ratings object with average
    if (product.ratings && product.ratings.average) {
      return product.ratings.average;
    }
    
    // If product has reviews array, calculate average
    if (product.reviews && Array.isArray(product.reviews) && product.reviews.length > 0) {
      const totalRating = product.reviews.reduce((sum, review) => sum + (review.rating || 0), 0);
      return Math.round((totalRating / product.reviews.length) * 2) / 2; // Round to nearest 0.5
    }
    
    // If product has reviewCount and rating, use that
    if (product.reviewCount > 0 && product.rating) {
      return product.rating;
    }
    
    // Default: return a random rating between 3.5 and 5 for demo
    // Remove this in production and use 0 instead
    const randomRating = Math.random() * 1.5 + 3.5; // 3.5 to 5.0
    return Math.round(randomRating * 2) / 2; // Round to nearest 0.5
  };

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getCategories();
      setCategories(response.categories || response.data || []);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  useEffect(() => {
    fetchAllProducts();
    fetchCategories();
  }, []);

  // Apply filters whenever filters change
  useEffect(() => {
    applyFilters();
  }, [filters, allProducts]);

  const applyFilters = () => {
    let filtered = [...allProducts];

    console.log('Applying filters:', filters);
    console.log('Total products before filtering:', filtered.length);

    // Category filter
    if (filters.category) {
      filtered = filtered.filter(product => 
        product.category === filters.category
      );
    }

    // Price range filter
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(Number);
      filtered = filtered.filter(product => {
        const price = product.price;
        if (max) {
          return price >= min && price <= max;
        } else {
          return price >= min;
        }
      });
    }

    // In stock filter
    if (filters.inStock) {
      filtered = filtered.filter(product => product.stock > 0);
    }

    // Minimum rating filter - FIXED
    if (filters.minRating > 0) {
      filtered = filtered.filter(product => {
        console.log(`Rating check: ${product.name} - ${product.rating} >= ${filters.minRating} = ${product.rating >= filters.minRating}`);
        return product.rating >= filters.minRating;
      });
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'name_desc':
          return b.name.localeCompare(a.name);
        case 'price':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
        default:
          return 0;
      }
    });

    setFilteredProducts(filtered);
    setTotalPages(Math.ceil(filtered.length / limit));
    setPage(1);
  };

  // Get current page products
  const getCurrentPageProducts = () => {
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    return filteredProducts.slice(startIndex, endIndex);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      priceRange: '',
      sortBy: 'name',
      inStock: false,
      minRating: 0
    });
  };

  const handlePrev = () => {
    if (page > 1) setPage((prev) => prev - 1);
  };

  const handleNext = () => {
    if (page < totalPages) setPage((prev) => prev + 1);
  };

  // Filter Sidebar Component
  const FilterSidebar = () => (
    <div className="bg-white rounded-lg shadow-sm p-6 h-fit sticky top-4">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        <button
          onClick={clearFilters}
          className="text-sm text-yellow-600 hover:text-yellow-700"
        >
          Clear All
        </button>
      </div>

      {/* Categories Filter */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Categories</h4>
        <select
          value={filters.category}
          onChange={(e) => handleFilterChange('category', e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category._id || category.id} value={category._id || category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range Filter */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Price Range</h4>
        <select
          value={filters.priceRange}
          onChange={(e) => handleFilterChange('priceRange', e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
        >
          <option value="">All Prices</option>
          <option value="0-25">Under $25</option>
          <option value="25-50">$25 - $50</option>
          <option value="50-100">$50 - $100</option>
          <option value="100-500">$100 - $500</option>
          <option value="500-1000">$500 - $1000</option>
          <option value="1000-">Over $1000</option>
        </select>
      </div>

      {/* Sort By */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Sort By</h4>
        <select
          value={filters.sortBy}
          onChange={(e) => handleFilterChange('sortBy', e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
        >
          <option value="name">Name A-Z</option>
          <option value="name_desc">Name Z-A</option>
          <option value="price">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
        </select>
      </div>

      {/* Stock Status */}
      <div className="mb-6">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(e) => handleFilterChange('inStock', e.target.checked)}
            className="rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
          />
          <span className="ml-2 text-gray-700">In Stock Only</span>
        </label>
      </div>

      {/* Minimum Rating - IMPROVED */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Minimum Rating</h4>
        <div className="flex flex-wrap gap-2">
          {[
            { value: 0, label: 'All' },
            { value: 1, label: '1+' },
            { value: 2, label: '2+' },
            { value: 3, label: '3+' },
            { value: 4, label: '4+' },
            { value: 5, label: '5' }
          ].map((rating) => (
            <button
              key={rating.value}
              onClick={() => handleFilterChange('minRating', rating.value)}
              className={`flex-1 min-w-[50px] py-2 text-center text-sm rounded-md border transition-colors ${
                filters.minRating === rating.value
                  ? 'bg-yellow-500 text-white border-yellow-500'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {rating.label}
            </button>
          ))}
        </div>
        <div className="mt-2 text-xs text-gray-500">
          Current: {filters.minRating === 0 ? 'All ratings' : `${filters.minRating}+ stars`}
        </div>
      </div>

      {/* Results Count */}
      <div className="pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          Showing {filteredProducts.length} of {allProducts.length} products
        </div>
        {filters.minRating > 0 && (
          <div className="text-xs text-yellow-600 mt-1">
            Filtering for {filters.minRating}+ star ratings
          </div>
        )}
      </div>
    </div>
  );

  // Mobile Filter Button
  const MobileFilterButton = () => (
    <button
      onClick={() => setSidebarOpen(true)}
      className="lg:hidden fixed bottom-6 right-6 z-50 bg-yellow-500 text-white p-4 rounded-full shadow-lg hover:bg-yellow-600 transition-colors"
    >
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
      </svg>
    </button>
  );

  // Mobile Sidebar Overlay
  const MobileSidebar = () => (
    <>
      {sidebarOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="fixed top-0 left-0 h-full w-80 bg-white z-50 lg:hidden overflow-y-auto">
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Filters</h3>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <FilterSidebar />
            </div>
          </div>
        </>
      )}
    </>
  );

  const currentProducts = getCurrentPageProducts();

  if (loading && allProducts.length === 0) {
    return (
      <div className="py-12 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-yellow-500 border-t-transparent"></div>
      </div>
    );
  }

  if (error && allProducts.length === 0) {
    return (
      <div className="py-12 text-center text-red-600">{error}</div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">All Products</h1>
        <p className="text-gray-600 mt-2">Browse our complete collection</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-64 flex-shrink-0">
          <FilterSidebar />
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {/* Results Header */}
          <div className="flex justify-between items-center mb-6">
            <p className="text-gray-600">
              Showing {currentProducts.length} of {filteredProducts.length} products
              {filteredProducts.length !== allProducts.length && ` (filtered from ${allProducts.length} total)`}
            </p>
            <div className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </div>
          </div>

          {currentProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No products found matching your criteria.</p>
              <button
                onClick={clearFilters}
                className="mt-4 px-6 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {currentProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-8">
                  <button
                    onClick={handlePrev}
                    disabled={page === 1}
                    className="px-4 py-2 rounded bg-yellow-500 text-white disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-yellow-600 transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-gray-700">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={handleNext}
                    disabled={page === totalPages}
                    className="px-4 py-2 rounded bg-yellow-500 text-white disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-yellow-600 transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Components */}
      <MobileFilterButton />
      <MobileSidebar />
    </div>
  );
};

export default ProductsPage;