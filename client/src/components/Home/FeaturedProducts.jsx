import React, { useState, useEffect } from 'react';
import { productAPI } from '../../service/api';
import footerBanner from '../../assets/Banner/footerBanner.png';

const IMG_URL = import.meta.env.VITE_IMG_URL;

const ProductCard = ({ product, index }) => (
  <div className="group flex items-start gap-3 p-3 rounded-xl bg-gradient-to-br from-white to-gray-50/50 hover:from-gray-50 hover:to-white border border-gray-100/80 hover:border-yellow-200/50 shadow-sm hover:shadow-md transition-all duration-300 ease-out min-h-[100px] w-full">
    {/* Product Image with Consistent Size */}
    <div className="relative flex-shrink-0">
      <div className="w-16 h-16 bg-gradient-to-br from-gray-50 to-white rounded-lg p-1 shadow-inner border border-gray-100/50 group-hover:border-yellow-300/30 transition-colors">
        {product.image ? (
          <img
            src={
              product.image.startsWith('http')
                ? product.image
                : `${IMG_URL}${product.image}`
            }
            alt={product.name}
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/64x64?text=🏋️';
              e.target.className = 'w-full h-full object-cover rounded';
            }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 rounded flex items-center justify-center">
            <span className="text-xl">🏋️</span>
          </div>
        )}
      </div>

      {/* Premium Badge for First Item */}
      {index === 0 && (
        <div className="absolute -top-1 -right-1">
          <span className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-lg">
            HOT
          </span>
        </div>
      )}
    </div>

    {/* Product Info - Consistent Layout */}
    <div className="flex-1 min-w-0 flex flex-col justify-between h-full py-1">
      <div>
        <h4 className="text-xs font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-tight mb-1">
          {product.name}
        </h4>

        {/* Rating Stars */}
        {product.rating > 0 && (
          <div className="flex items-center gap-1 mb-1">
            <div className="flex text-yellow-400 text-[10px]">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={
                    star <= product.rating ? 'text-yellow-400' : 'text-gray-300'
                  }
                >
                  ★
                </span>
              ))}
            </div>
            <span className="text-[10px] text-gray-500 font-medium">
              {product.rating.toFixed(1)}
            </span>
          </div>
        )}
      </div>

      {/* Price Section */}
      <div className="flex items-center gap-1">
        <span
          className={`text-sm font-bold ${
            product.oldPrice ? 'text-yellow-500' : 'text-gray-900'
          }`}
        >
          ${product.price.toFixed(2)}
        </span>
        {product.oldPrice && (
          <span className="text-xs line-through text-gray-400 font-medium">
            ${product.oldPrice.toFixed(2)}
          </span>
        )}
      </div>
    </div>
  </div>
);

const ProductSection = ({ title, products }) => (
  <div className="flex-1 w-full">
    {/* Section Header */}
    <div className="relative mb-4">
      <h3 className="text-base sm:text-lg font-bold text-gray-900 relative inline-block">
        {title}
        <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full"></span>
      </h3>
    </div>

    {/* Products Grid with Consistent Heights */}
    <div className="space-y-2 sm:space-y-3">
      {products.map((product, index) => (
        <ProductCard key={index} product={product} index={index} />
      ))}

      {/* Empty State */}
      {products.length === 0 && (
        <div className="text-center py-6 bg-gradient-to-br from-gray-50 to-white rounded-xl border-2 border-dashed border-gray-200 min-h-[100px] flex items-center justify-center">
          <div>
            <div className="text-2xl mb-1">🏋️</div>
            <p className="text-gray-500 text-xs font-medium">No products</p>
          </div>
        </div>
      )}
    </div>
  </div>
);

const FeaturedProducts = () => {
  const [products, setProducts] = useState({
    featured: [],
    topSelling: [],
    onSale: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await productAPI.getProducts();
        const apiProducts = response.products || response.data || [];

        // Transform API data to match your structure
        const transformedProducts = {
          featured: apiProducts.slice(0, 3).map((p) => ({
            name: p.title || p.name,
            price: p.price || 0,
            oldPrice: p.discountPrice > 0 ? p.discountPrice : null,
            rating: p.ratings?.average || Math.random() * 2 + 3,
            image: p.mainImage?.url || p.image || p.img,
          })),
          topSelling: apiProducts.slice(3, 6).map((p) => ({
            name: p.title || p.name,
            price: p.price || 0,
            oldPrice: p.discountPrice > 0 ? p.discountPrice : null,
            rating: p.ratings?.average || Math.random() * 2 + 3,
            image: p.mainImage?.url || p.image || p.img,
          })),
          onSale: apiProducts
            .filter((p) => p.discountPrice > 0)
            .slice(0, 3)
            .map((p) => ({
              name: p.title || p.name,
              price: p.discountPrice || p.price,
              oldPrice: p.discountPrice > 0 ? p.price : null,
              rating: p.ratings?.average || Math.random() * 2 + 3,
              image: p.mainImage?.url || p.image || p.img,
            })),
        };

        setProducts(transformedProducts);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-3 sm:px-4 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {/* Loading Skeleton */}
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="animate-pulse">
              <div className="h-5 sm:h-6 bg-gray-200 rounded w-3/4 mb-4 sm:mb-6"></div>
              <div className="space-y-3 sm:space-y-4">
                {[1, 2, 3].map((card) => (
                  <div key={card} className="flex gap-3 p-3">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-gray-200 rounded w-full"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="bg-gradient-to-b from-gray-50 to-white py-8 sm:py-12">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {/* 3 product columns */}
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            <ProductSection
              title="Featured Products"
              products={products.featured}
            />
            <ProductSection
              title="Top Selling"
              products={products.topSelling}
            />
            <ProductSection title="Hot Deals" products={products.onSale} />
          </div>

          {/* Sidebar Ad - Full Image Display */}
          <div className="lg:col-span-1 flex justify-center lg:justify-start">
            <div className="relative group w-full max-w-xs lg:max-w-none">
              <div className="w-full h-[400px]">
                <img
                  src={footerBanner}
                  alt="Premium Gym Equipment"
                  className="w-full h-full object-contain transform group-hover:scale-[1.02] transition-transform duration-300"
                  onError={(e) => {
                    e.target.src =
                      'https://via.placeholder.com/400x600/4A5568/FFFFFF?text=Gym+Equipment+Ad';
                    e.target.className = 'w-full h-full object-contain';
                  }}
                />
              </div>
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 bg-black/70 backdrop-blur-sm rounded-lg sm:rounded-xl p-2 sm:p-4 transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 z-20">
                <p className="text-white text-xs sm:text-sm font-semibold text-center">
                  Limited Time Offer
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
