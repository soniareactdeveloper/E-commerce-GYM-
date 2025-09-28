import React, { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { cartAPI, productAPI, categoryAPI } from '../../service/api';
import ProductCard from '../Products/ProductCard';

const TrendingProduct = () => {
  const [wishlist, setWishlist] = useState([]);
  const [compare, setCompare] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch trending products
  useEffect(() => {
    const fetchTrendingProducts = async () => {
      try {
        setLoading(true);

        // Fetch categories
        const categoriesResponse = await categoryAPI.getCategories();
        const activeCategories = (categoriesResponse.categories || [])
          .filter((cat) => cat.isActive)
          .slice(0, 4);

        // Fetch all products
        const productsResponse = await productAPI.getProducts();
        const allProducts = productsResponse.products || [];

        // Get trending products (top 2 from each active category)
        const trendingProducts = getTrendingProductsByCategory(
          allProducts,
          activeCategories
        );

        setProducts(trendingProducts.map(transformProduct));
      } catch (err) {
        console.error('Error fetching trending products:', err);
        setError('Failed to load trending products. Showing sample products.');
        setProducts(getSampleProducts());
      } finally {
        setLoading(false);
      }
    };

    fetchTrendingProducts();
  }, []);

  const getTrendingProductsByCategory = (allProducts, categories) => {
    let trendingProducts = [];
    categories.forEach((cat) => {
      const catProducts = allProducts.filter(
        (p) => p.category?._id === cat._id && p.isActive !== false
      );
      const sorted = catProducts
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 2);
      trendingProducts.push(...sorted);
    });

    // Fill remaining slots if < 8
    if (trendingProducts.length < 8) {
      const remaining = allProducts
        .filter(
          (p) =>
            !trendingProducts.some((tp) => tp._id === p._id) &&
            p.isActive !== false
        )
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 8 - trendingProducts.length);
      trendingProducts.push(...remaining);
    }

    return trendingProducts.slice(0, 8);
  };

  const getSampleProducts = () => [
    {
      _id: 1,
      name: 'Sample Laptop',
      title: 'Sample Laptop',
      price: 2299,
      discountPrice: null,
      mainImage: { url: 'https://via.placeholder.com/300' },
      rating: 4.5,
      reviewCount: 12,
      stock: 5,
      description: 'High-performance laptop.',
      category: { name: 'Electronics' },
      slug: 'sample-laptop',
    },
    {
      _id: 2,
      name: 'Sample Keyboard',
      title: 'Sample Keyboard',
      price: 89,
      discountPrice: 99,
      mainImage: { url: 'https://via.placeholder.com/300' },
      rating: 4.3,
      reviewCount: 8,
      stock: 0,
      description: 'Mechanical keyboard.',
      category: { name: 'Accessories' },
      slug: 'sample-keyboard',
    },
  ];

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
    slug: apiProduct.slug,
    category: apiProduct.category?.name || 'Uncategorized',
  });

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
          <h2 className="h-8 bg-gray-200 rounded w-48 animate-pulse mb-6"></h2>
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
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
            Trending Products
          </h2>
          <a
            href="/products?filter=trending"
            className="text-yellow-600 font-medium flex items-end gap-1 hover:text-yellow-700 transition cursor-pointer"
          >
            see all trending products <span>&rarr;</span>
          </a>
        </div>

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

        {products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No trending products found.</p>
          </div>
        ) : (
          <div className="relative">
            <Swiper
              modules={[Navigation, Pagination]}
              pagination={{ clickable: true, el: '.swiper-pagination-custom' }}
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
              {products.map((product) => (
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

export default TrendingProduct;
