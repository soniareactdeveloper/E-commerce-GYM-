import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router';
// import { Helmet } from 'react-helmet';
import { productAPI } from '../../service/api';
import ProductSidebar from '../../components/Products/ProductSidebar';
import ProductCard from '../../components/Products/ProductCard';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [wishlist, setWishlist] = useState([]);
  const [compare, setCompare] = useState([]);

  // Filter states
  const [filters, setFilters] = useState({
    category: '',
    priceRange: { min: 0, max: 5000 },
    rating: 0,
    inStock: false,
    onSale: false,
  });

  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState('grid');
  const location = useLocation();

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await productAPI.getProducts();
        console.log('API Response:', response); // Debug log

        // Ensure we have a valid array and clean the data
        const productsArray = Array.isArray(response.products)
          ? response.products
          : Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
          ? response.data
          : [];

        console.log('Products Array:', productsArray); // Debug log

        // Clean products - ensure required fields exist
        const cleanedProducts = productsArray.map((product) => ({
          ...product,
          name: product.name || product.title || 'Unnamed Product',
          price: Number(product.price) || 0,
          rating: Number(product.rating) || 0,
          stock: Number(product.stock) || 0,
          id:
            product.id ||
            product._id ||
            Math.random().toString(36).substr(2, 9),
          // Ensure image fields are properly structured
          mainImage:
            product.mainImage || product.image || product.images?.[0] || null,
          oldPrice: product.oldPrice || product.originalPrice || null,
        }));

        setProducts(cleanedProducts);
        setFilteredProducts(cleanedProducts);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Failed to load products');
        setProducts([]);
        setFilteredProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Apply filters when filters state changes
  useEffect(() => {
    applyFilters();
  }, [filters, sortBy, products]);

  // Handle category filter from URL
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const category = searchParams.get('category');
    if (category) {
      setFilters((prev) => ({ ...prev, category }));
    }
  }, [location.search]);

  const applyFilters = () => {
    if (!products || products.length === 0) {
      setFilteredProducts([]);
      return;
    }

    let filtered = [...products];

    // Category filter
    if (filters.category) {
      filtered = filtered.filter(
        (product) =>
          (product.category?.toLowerCase() || '').includes(
            filters.category.toLowerCase()
          ) ||
          (product.name?.toLowerCase() || '').includes(
            filters.category.toLowerCase()
          )
      );
    }

    // Price range filter
    filtered = filtered.filter(
      (product) =>
        (product.price || 0) >= filters.priceRange.min &&
        (product.price || 0) <= filters.priceRange.max
    );

    // Rating filter
    if (filters.rating > 0) {
      filtered = filtered.filter(
        (product) => (product.rating || 0) >= filters.rating
      );
    }

    // In stock filter
    if (filters.inStock) {
      filtered = filtered.filter((product) => (product.stock || 0) > 0);
    }

    // On sale filter
    if (filters.onSale) {
      filtered = filtered.filter(
        (product) => product.oldPrice && product.oldPrice > (product.price || 0)
      );
    }

    // Sort products with safe comparison
    filtered.sort((a, b) => {
      const aName = (a.name || '').toString().toLowerCase();
      const bName = (b.name || '').toString().toLowerCase();
      const aPrice = a.price || 0;
      const bPrice = b.price || 0;
      const aRating = a.rating || 0;
      const bRating = b.rating || 0;

      switch (sortBy) {
        case 'price-low':
          return aPrice - bPrice;
        case 'price-high':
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

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleSortChange = (sortType) => {
    setSortBy(sortType);
  };

  const handleClearFilters = () => {
    setFilters({
      category: '',
      priceRange: { min: 0, max: 5000 },
      rating: 0,
      inStock: false,
      onSale: false,
    });
  };

  const handleToggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleToggleCompare = (productId) => {
    setCompare((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleViewDetails = (product) => {
    // Navigate to product detail page
    window.location.href = `/product/${product.slug || product.id}`;
  };

  if (loading) {
    return (
      <>
        {/* <Helmet>
          <title>Products - Loading... | Your Store Name</title>
          <meta
            name="description"
            content="Browse our amazing collection of products"
          />
        </Helmet> */}
        <div className="min-h-screen bg-gray-50 py-8">
          <div className="max-w-7xl mx-auto px-4">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="md:col-span-1">
                  <div className="h-96 bg-gray-200 rounded"></div>
                </div>
                <div className="md:col-span-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <div
                        key={`skeleton-${n}`}
                        className="h-80 bg-gray-200 rounded"
                      ></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* <Helmet>
        <title>Products ({filteredProducts.length}) | Your Store Name</title>
        <meta
          name="description"
          content={`Browse ${filteredProducts.length} amazing products. Find the best deals and highest quality items in our collection.`}
        />
        <meta property="og:title" content="Products | Your Store Name" />
        <meta
          property="og:description"
          content="Discover our wide range of products at great prices"
        />
        <meta property="og:type" content="website" />
      </Helmet> */}

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">All Products</h1>
            <p className="text-gray-600 mt-2">
              Showing {filteredProducts.length} of {products.length} products
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <ProductSidebar
                filters={filters}
                onFilterChange={handleFilterChange}
                onClearFilters={handleClearFilters}
                productCount={filteredProducts.length}
                totalProducts={products.length}
              />
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Toolbar */}
              <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">Sort by:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => handleSortChange(e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                    >
                      <option value="name">Name A-Z</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="rating">Highest Rated</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === 'grid'
                          ? 'bg-yellow-100 text-yellow-600 border border-yellow-200'
                          : 'text-gray-400 hover:text-yellow-600 hover:bg-yellow-50'
                      }`}
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === 'list'
                          ? 'bg-yellow-100 text-yellow-600 border border-yellow-200'
                          : 'text-gray-400 hover:text-yellow-600 hover:bg-yellow-50'
                      }`}
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 6h16M4 12h16M4 18h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* Products Grid */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <p className="text-red-600">{error}</p>
                </div>
              )}

              {filteredProducts.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                  <div className="text-gray-400 text-6xl mb-4">🔍</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No products found
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Try adjusting your filters or search terms
                  </p>
                  <button
                    onClick={handleClearFilters}
                    className="bg-yellow-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-yellow-600 transition-colors"
                  >
                    Clear All Filters
                  </button>
                </div>
              ) : (
                <div
                  className={`gap-6 ${
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                      : 'flex flex-col space-y-6'
                  }`}
                >
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      wishlist={wishlist}
                      compare={compare}
                      onToggleWishlist={handleToggleWishlist}
                      onToggleCompare={handleToggleCompare}
                      onViewDetails={handleViewDetails}
                    />
                  ))}
                </div>
              )}

              {/* Load More (if needed) */}
              {filteredProducts.length > 0 &&
                filteredProducts.length < products.length && (
                  <div className="text-center mt-8">
                    <button className="bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                      Load More Products
                    </button>
                  </div>
                )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductsPage;
