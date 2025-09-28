import React, { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

import { cartAPI, productAPI } from '../../service/api';
import ProductCard from '../Products/ProductCard';

const ProductTabsGrid = () => {
  const [activeTab, setActiveTab] = useState('featured');
  const [wishlist, setWishlist] = useState([]);
  const [compare, setCompare] = useState([]);
  const [products, setProducts] = useState({
    featured: [],
    sale: [],
    topRated: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const tabs = [
    { id: 'featured', label: 'Featured' },
    { id: 'sale', label: 'On Sale' },
    { id: 'topRated', label: 'Top Rated' },
  ];

  const IMG_URL = import.meta.env.VITE_IMG_URL;

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await productAPI.getProducts();
        const apiProducts = response.products || [];

        const categorizedProducts = {
          featured: apiProducts
            .filter((product) => product.isFeatured)
            .slice(0, 8)
            .map(transformProduct),

          sale: apiProducts
            .filter(
              (product) =>
                product.discountPrice && product.discountPrice < product.price
            )
            .slice(0, 8)
            .map(transformProduct),

          topRated: apiProducts
            .filter((product) => product.rating >= 4)
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 8)
            .map(transformProduct),
        };

        setProducts(categorizedProducts);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const transformProduct = (apiProduct) => ({
    id: apiProduct._id,
    name: apiProduct.title || apiProduct.name,
    price: apiProduct.discountPrice || apiProduct.price,
    oldPrice: apiProduct.discountPrice ? apiProduct.price : null,
    img:
      apiProduct.mainImage?.url ||
      apiProduct.images?.[0]?.url ||
      '/images/placeholder.jpg',
    rating: apiProduct.rating || 4.0,
    reviews: apiProduct.reviewCount || Math.floor(Math.random() * 50) + 1,
    stock: apiProduct.stock || 0,
    description: apiProduct.description || 'No description available',
    isFeatured: apiProduct.isFeatured || false,
    slug: apiProduct.slug,
  });

  const currentProducts = products[activeTab] || [];

  const toggleWishlist = async (productId) => {
    try {
      await productAPI.toggleWishlist(productId);
      setWishlist((prev) =>
        prev.includes(productId)
          ? prev.filter((id) => id !== productId)
          : [...prev, productId]
      );
    } catch (err) {
      console.error('Error updating wishlist:', err);
      setError('Failed to update wishlist');
    }
  };

  const toggleCompare = (productId) => {
    setCompare((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const addToCart = async (product, e) => {
    e.stopPropagation();
    try {
      await cartAPI.addToCart({ productId: product.id, quantity: 1 });
      console.log('Added to cart:', product);
    } catch (err) {
      console.error('Error adding to cart:', err);
      setError('Failed to add product to cart');
    }
  };

  const viewProductDetails = (product) => {
    window.location.href = `/product/${product.slug || product.id}`;
  };

  if (loading) {
    return (
      <div className="w-full py-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex gap-6 border-b border-gray-200 mb-8 justify-start">
            {tabs.map((tab) => (
              <div key={tab.id} className="pb-3">
                <div className="h-6 bg-gray-200 rounded w-24 animate-pulse"></div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full py-10">
      <div className="max-w-7xl mx-auto">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
            <button
              onClick={() => setError('')}
              className="float-right font-bold"
            >
              ×
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-6 border-b border-gray-200 mb-8 justify-start">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 font-semibold text-base md:text-lg transition relative cursor-pointer
                ${
                  activeTab === tab.id
                    ? 'text-yellow-600'
                    : 'text-gray-600 hover:text-yellow-500'
                }
              `}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 w-full h-1 bg-yellow-500 rounded-t"></span>
              )}
            </button>
          ))}
        </div>

        {/* Products Swiper */}
        {currentProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No products found in this category.
            </p>
          </div>
        ) : (
          <div className="relative">
            <Swiper
              modules={[Navigation, Pagination]}
              pagination={{
                clickable: true,
                el: '.swiper-pagination-custom',
              }}
              spaceBetween={20}
              slidesPerView={1}
              breakpoints={{
                480: { slidesPerView: 2 },
                640: { slidesPerView: 2 },
                768: { slidesPerView: 3 },
                1024: { slidesPerView: 4 },
                1280: { slidesPerView: 5 },
              }}
              className="pb-12"
            >
              {currentProducts.map((product) => (
                <SwiperSlide key={product.id}>
                  <ProductCard
                    product={product}
                    wishlist={wishlist}
                    compare={compare}
                    onToggleWishlist={toggleWishlist}
                    onToggleCompare={toggleCompare}
                    onAddToCart={addToCart}
                    onViewDetails={viewProductDetails}
                  />
                </SwiperSlide>
              ))}
            </Swiper>

            <div className="swiper-pagination-custom flex justify-center mt-4 space-x-2"></div>
          </div>
        )}
      </div>

      <style>{`
        .swiper-pagination-bullet {
          width: 10px;
          height: 10px;
          background-color: #d1d5db;
          opacity: 1;
          border-radius: 50%;
          margin: 0 4px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .swiper-pagination-bullet-active {
          background-color: #eab308;
          width: 30px;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default ProductTabsGrid;
