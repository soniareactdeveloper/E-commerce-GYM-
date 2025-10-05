import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { productAPI } from '../../service/api';
import ProductCard from '../../components/Products/ProductCard';

const EllipticalExplorePage = () => {
  const { optionSlug } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const exploreMap = {
    'brands': {
      title: 'Elliptical Brands',
      description: 'Explore elliptical trainers by leading brands in fitness equipment.',
      content: [
        { name: 'NordicTrack', count: '15+ models' },
        { name: 'ProForm', count: '12+ models' },
        { name: 'Bowflex', count: '8+ models' },
        { name: 'Precor', count: '6+ models' },
        { name: 'Life Fitness', count: '10+ models' },
        { name: 'Sole Fitness', count: '7+ models' }
      ]
    },
    'models': {
      title: 'Elliptical Models',
      description: 'Discover different elliptical models and their unique features.',
      content: [
        { name: 'Front Drive', description: 'Smooth forward motion' },
        { name: 'Rear Drive', description: 'Compact and stable' },
        { name: 'Center Drive', description: 'Natural stride motion' },
        { name: 'Compact', description: 'Space-saving design' },
        { name: 'Commercial', description: 'Gym-grade durability' },
        { name: 'Hybrid', description: 'Multiple workout options' }
      ]
    },
    'features': {
      title: 'Elliptical Features',
      description: 'Explore elliptical trainers by their key features and specifications.',
      content: [
        { name: 'Incline Training', description: 'Adjustable ramp levels' },
        { name: 'Heart Rate Monitoring', description: 'Built-in pulse sensors' },
        { name: 'Programmed Workouts', description: 'Pre-set exercise routines' },
        { name: 'Bluetooth Connectivity', description: 'App integration' },
        { name: 'Foldable Design', description: 'Easy storage' },
        { name: 'Large Stride Length', description: 'Comfortable motion' }
      ]
    },
    'colors': {
      title: 'Color Options',
      description: 'Choose from various color options for your elliptical trainer.',
      content: [
        { name: 'Black', description: 'Classic and professional' },
        { name: 'Silver', description: 'Modern and sleek' },
        { name: 'White', description: 'Clean and contemporary' },
        { name: 'Blue Accents', description: 'Energetic and vibrant' },
        { name: 'Red Accents', description: 'Bold and dynamic' },
        { name: 'Gray', description: 'Neutral and versatile' }
      ]
    }
  };

  const exploreInfo = exploreMap[optionSlug] || {
    title: 'Explore Ellipticals',
    description: 'Discover our elliptical trainers collection.',
    content: []
  };

  useEffect(() => {
    fetchProducts();
  }, [optionSlug]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getProducts({ page: 1, limit: 50 });
      const allProducts = response.products || [];
      
      console.log('All products for explore:', allProducts); // Debug log
      
      // Filter elliptical products - FIXED: Safe category access
      const ellipticalProducts = allProducts.filter(product => {
        // Safe access to category data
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
                            productDescription.includes('cross trainer') ||
                            productName.includes('elliptical trainer') ||
                            productDescription.includes('elliptical trainer');

        return isElliptical;
      });

      console.log('Filtered elliptical products for explore:', ellipticalProducts); // Debug log
      setProducts(ellipticalProducts);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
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
        <span className="text-gray-900 font-medium">{exploreInfo.title}</span>
      </nav>

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{exploreInfo.title}</h1>
        <p className="text-gray-600 text-lg max-w-3xl">{exploreInfo.description}</p>
      </div>

      {/* Explore Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {exploreInfo.content.map((item, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow cursor-pointer group"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-yellow-600 transition-colors">
              {item.name}
            </h3>
            <p className="text-gray-600 text-sm">{item.description || item.count}</p>
          </div>
        ))}
      </div>

      {/* Featured Products */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Elliptical Trainers</h2>
        
        {products.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <div className="max-w-md mx-auto">
              <div className="text-6xl mb-4">🏃‍♂️</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Ellipticals Available</h3>
              <p className="text-gray-600 mb-6">
                We're working on adding elliptical trainers to our collection. Please check back soon!
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/ellipticals"
                  className="px-6 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition-colors"
                >
                  Back to Ellipticals
                </Link>
                <Link
                  to="/products"
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Browse All Products
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.slice(0, 8).map((product) => (
                <ProductCard 
                  key={product.id || product._id} 
                  product={product} 
                />
              ))}
            </div>
            
            {products.length > 8 && (
              <div className="text-center mt-8">
                <Link
                  to="/products?category=elliptical"
                  className="inline-block px-6 py-3 bg-yellow-500 text-white rounded-lg font-semibold hover:bg-yellow-600 transition-colors"
                >
                  View All {products.length} Ellipticals
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      {/* Additional Information based on explore option */}
      {optionSlug === 'brands' && (
        <div className="mt-12 bg-blue-50 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">About Elliptical Brands</h3>
          <p className="text-gray-600 mb-4">
            Each brand offers unique features and warranty options. Consider factors like:
          </p>
          <ul className="list-disc list-inside text-gray-600 space-y-2">
            <li>Warranty coverage and duration</li>
            <li>Customer support and service network</li>
            <li>Available replacement parts</li>
            <li>Brand reputation and user reviews</li>
            <li>Technology and innovation features</li>
          </ul>
        </div>
      )}

      {optionSlug === 'features' && (
        <div className="mt-12 bg-green-50 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Key Elliptical Features</h3>
          <p className="text-gray-600 mb-4">
            When choosing an elliptical, consider these important features:
          </p>
          <ul className="list-disc list-inside text-gray-600 space-y-2">
            <li><strong>Stride Length:</strong> 18-22 inches for most users</li>
            <li><strong>Resistance Levels:</strong> More levels offer better progression</li>
            <li><strong>Console Features:</strong> Heart rate monitoring, workout programs</li>
            <li><strong>Build Quality:</strong> Weight capacity and frame construction</li>
            <li><strong>Noise Level:</strong> Important for home use</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default EllipticalExplorePage;


