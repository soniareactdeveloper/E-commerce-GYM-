import React, { useState, useEffect } from 'react';
import { FaShoppingCart } from 'react-icons/fa';
import { productAPI } from '../../service/api';

const IMG_URL = import.meta.env.VITE_IMG_URL;

const RelatedProduct = ({ categoryId }) => {
  const [products, setProducts] = useState([]);
  const [index, setIndex] = useState(0);

  // Fetch products from category
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await productAPI.getProducts();
        console.log(response.products);
        const allProducts = response.products || [];
        setProducts(allProducts);
      } catch (err) {
        console.error('Failed to fetch related products:', err);
      }
    };

    fetchProducts();
  }, [categoryId]);

  // Auto-slide
  useEffect(() => {
    if (products.length === 0) return;
    const interval = setInterval(
      () => setIndex((prev) => (prev + 1) % products.length),
      4000
    );
    return () => clearInterval(interval);
  }, [products.length]);

  if (products.length === 0) {
    return (
      <p className="text-gray-500 text-center py-4">
        No related products found.
      </p>
    );
  }

  const current = products[index];
  const inStock = current?.stock > 0;

  return (
    <div className="w-full flex justify-center px-4 sm:px-6 md:px-8">
      <div
        className="bg-white rounded-2xl hover:shadow-2xl transition-all duration-300 
        w-full max-w-[320px] sm:max-w-[360px] md:max-w-[380px] overflow-hidden border border-gray-100"
      >
        {/* Image */}
        <div className="relative">
          {/* Image */}
          <div className="relative">
            <img
              src={
                current?.mainImage?.url
                  ? `${IMG_URL}${current.mainImage.url}`
                  : '/placeholder.jpg'
              }
              alt={current?.title}
              loading="lazy"
              className="w-full h-56 sm:h-64 md:h-72 object-cover"
            />

            {/* Add to Cart Button */}
            <button
              disabled={!inStock}
              className={`absolute bottom-3 right-3 flex items-center rounded-full px-3 py-2 
      transition-all duration-300 overflow-hidden group shadow-md
      ${
        inStock
          ? 'bg-black text-white hover:bg-gray-900'
          : 'bg-gray-300 text-gray-200 cursor-not-allowed'
      }`}
            >
              <FaShoppingCart className="text-lg" />
              <span
                className="ml-2 opacity-0 max-w-0 group-hover:opacity-100 group-hover:max-w-xs 
      transition-all duration-300 whitespace-nowrap text-sm"
              >
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </span>
            </button>
          </div>

          {/* Add to Cart Button */}
          <button
            disabled={!inStock}
            className={`absolute bottom-3 right-3 flex items-center rounded-full px-3 py-2 
              transition-all duration-300 overflow-hidden group shadow-md
              ${
                inStock
                  ? 'bg-black text-white hover:bg-gray-900'
                  : 'bg-gray-300 text-gray-200 cursor-not-allowed'
              }`}
          >
            <FaShoppingCart className="text-lg" />
            <span
              className="ml-2 opacity-0 max-w-0 group-hover:opacity-100 group-hover:max-w-xs 
              transition-all duration-300 whitespace-nowrap text-sm"
            >
              {inStock ? 'Add to Cart' : 'Out of Stock'}
            </span>
          </button>
        </div>

        {/* Product Info */}
        <div className="p-4 sm:p-5">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
            {current?.title}
          </h3>
          <p className="text-yellow-600 font-bold text-sm sm:text-base">
            ${current?.price?.toFixed(2)}
          </p>
          <p
            className={`text-xs sm:text-sm mt-1 font-medium ${
              inStock ? 'text-green-600' : 'text-red-500'
            }`}
          >
            {inStock ? 'In Stock' : 'Out of Stock'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default RelatedProduct;
