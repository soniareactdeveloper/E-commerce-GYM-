import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { productAPI } from '../../service/api';
import ProductCard from '../../components/Products/ProductCard';

const EllipticalCategoryPage = () => {
  const { categorySlug } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [filters, setFilters] = useState({
    priceRange: '',
    brand: '',
    sortBy: 'name'
  });

  const categoryMap = {
    'compact-ellipticals': {
      title: 'Compact Ellipticals',
      description: 'Space-saving elliptical trainers perfect for home use with compact designs and easy storage.',
      brands: ['ProForm', 'NordicTrack', 'Bowflex', 'Sunny Health & Fitness'],
      keywords: ['compact', 'space saving', 'small', 'portable']
    },
    'folding-ellipticals': {
      title: 'Folding Ellipticals',
      description: 'Easy-to-store folding elliptical machines with convenient foldable designs.',
      brands: ['Stamina', 'Exerpeutic', 'Marcy', 'Body Rider'],
      keywords: ['folding', 'foldable', 'fold', 'storage']
    },
    'commercial-grade': {
      title: 'Commercial Grade Ellipticals',
      description: 'Professional-grade elliptical trainers built for gyms and heavy usage.',
      brands: ['Precor', 'Life Fitness', 'Matrix', 'Cybex'],
      keywords: ['commercial', 'gym', 'professional', 'heavy duty']
    },
    'hybrid-trainers': {
      title: 'Hybrid Elliptical Trainers',
      description: 'Versatile machines combining elliptical motion with other exercise functions.',
      brands: ['Bowflex', 'NordicTrack', 'ProForm', 'Sole Fitness'],
      keywords: ['hybrid', 'multi', 'combination', 'versatile']
    }
  };

  const categoryInfo = categoryMap[categorySlug] || {
    title: 'Ellipticals',
    description: 'Browse our elliptical trainers collection.',
    brands: [],
    keywords: []
  };

  useEffect(() => {
    fetchProducts();
  }, [categorySlug]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getProducts({ page: 1, limit: 100 });
      const allProducts = response.products || [];
      
      console.log('All products:', allProducts); // Debug log
      
      // Filter products based on category and keywords
      const categoryProducts = allProducts.filter(product => {
        // Check if product has elliptical in title, description, or category
        const productName = product.title?.toLowerCase() || product.name?.toLowerCase() || '';
        const productDescription = product.description?.toLowerCase() || '';
        const productCategory = product.category?.name?.toLowerCase() || 
                               product.category?.title?.toLowerCase() || 
                               product.categoryName?.toLowerCase() || 
                               '';
        
        // Check for elliptical products
        const isElliptical = productName.includes('elliptical') ||
                            productDescription.includes('elliptical') ||
                            productCategory.includes('elliptical') ||
                            productName.includes('cross trainer') ||
                            productDescription.includes('cross trainer');

        if (!isElliptical) return false;

        // If we have specific category keywords, filter by them
        if (categoryInfo.keywords.length > 0) {
          const matchesKeyword = categoryInfo.keywords.some(keyword => 
            productName.includes(keyword) || 
            productDescription.includes(keyword)
          );
          return matchesKeyword;
        }

        return true;
      });

      console.log('Filtered elliptical products:', categoryProducts); // Debug log
      setProducts(categoryProducts);
      setFilteredProducts(categoryProducts);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    applyFilters();
  }, [filters, products]);

  const applyFilters = () => {
    let filtered = [...products];

    // Price range filter
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(Number);
      filtered = filtered.filter(product => {
        const price = product.price || product.discountPrice || 0;
        if (max) {
          return price >= min && price <= max;
        } else {
          return price >= min;
        }
      });
    }

    // Brand filter
    if (filters.brand) {
      filtered = filtered.filter(product => {
        const productBrand = product.brand || '';
        return productBrand.toLowerCase().includes(filters.brand.toLowerCase());
      });
    }

    // Sorting
    filtered.sort((a, b) => {
      const aPrice = a.price || a.discountPrice || 0;
      const bPrice = b.price || b.discountPrice || 0;
      const aName = a.title || a.name || '';
      const bName = b.title || b.name || '';
      const aRating = a.rating || 0;
      const bRating = b.rating || 0;

      switch (filters.sortBy) {
        case 'price':
          return aPrice - bPrice;
        case 'price_desc':
          return bPrice - aPrice;
        case 'rating':
          return bRating - aRating;
        case 'name':
        default:
          return aName.localeCompare(bName);
      }
    });

    setFilteredProducts(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      priceRange: '',
      brand: '',
      sortBy: 'name'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-yellow-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
        <Link to="/" className="hover:text-yellow-600">Home</Link>
        <span>/</span>
        <Link to="/ellipticals" className="hover:text-yellow-600">Ellipticals</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">{categoryInfo.title}</span>
      </nav>

      {/* Category Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{categoryInfo.title}</h1>
        <p className="text-gray-600 text-lg max-w-3xl">{categoryInfo.description}</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
            {/* Price Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
              <select
                value={filters.priceRange}
                onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-yellow-500"
              >
                <option value="">All Prices</option>
                <option value="0-500">Under $500</option>
                <option value="500-1000">$500 - $1000</option>
                <option value="1000-2000">$1000 - $2000</option>
                <option value="2000-">Over $2000</option>
              </select>
            </div>

            {/* Brand Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
              <select
                value={filters.brand}
                onChange={(e) => handleFilterChange('brand', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-yellow-500"
              >
                <option value="">All Brands</option>
                {categoryInfo.brands.map(brand => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-yellow-500"
              >
                <option value="name">Name A-Z</option>
                <option value="price">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>
          
          {/* Clear Filters Button */}
          {(filters.priceRange || filters.brand || filters.sortBy !== 'name') && (
            <button
              onClick={clearFilters}
              className="px-4 py-2 text-sm text-yellow-600 hover:text-yellow-700 border border-yellow-600 rounded-md hover:bg-yellow-50 transition-colors"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Products Grid */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-600">
            Showing {filteredProducts.length} of {products.length} products
          </p>
          
          {filteredProducts.length > 0 && (
            <div className="text-sm text-gray-500">
              {categoryInfo.keywords.length > 0 && (
                <span>Filtered by: {categoryInfo.keywords.join(', ')}</span>
              )}
            </div>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <div className="max-w-md mx-auto">
              <div className="text-6xl mb-4">🏃‍♂️</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Ellipticals Found</h3>
              <p className="text-gray-600 mb-6">
                {products.length === 0 
                  ? "We don't have any elliptical products in this category yet."
                  : "No products match your current filters."
                }
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                {products.length === 0 ? (
                  <Link
                    to="/ellipticals"
                    className="px-6 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition-colors"
                  >
                    Back to Ellipticals
                  </Link>
                ) : (
                  <>
                    <button
                      onClick={clearFilters}
                      className="px-6 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition-colors"
                    >
                      Clear Filters
                    </button>
                    <Link
                      to="/ellipticals"
                      className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Back to Ellipticals
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id || product._id} product={product} />
              ))}
            </div>
            
            {/* No results message for specific filters */}
            {filteredProducts.length === 0 && products.length > 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">No products match your selected filters.</p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EllipticalCategoryPage;