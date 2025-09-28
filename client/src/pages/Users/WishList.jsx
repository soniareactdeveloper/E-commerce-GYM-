import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { cartAPI, userAPI } from '../../service/api';
import {
  FaHeart,
  FaShoppingCart,
  FaEye,
  FaTrash,
  FaStar,
  FaSpinner,
} from 'react-icons/fa';
import { toast } from 'react-toastify';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingItems, setRemovingItems] = useState(new Set());
  const [addingToCart, setAddingToCart] = useState(new Set());

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const data = await userAPI.getWishlist();
      console.log(data);

      // Handle different response formats
      if (Array.isArray(data)) {
        setWishlist(data);
      } else if (data && Array.isArray(data.items)) {
        setWishlist(data.items);
      } else if (data && Array.isArray(data.products)) {
        setWishlist(data.products);
      } else if (data && Array.isArray(data.wishlist)) {
        setWishlist(data.wishlist);
      } else {
        setWishlist([]);
      }
    } catch (error) {
      console.error('Error fetching wishlist:', error);
      toast.error('Failed to load wishlist');
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = async (productId) => {
    try {
      setRemovingItems((prev) => new Set(prev).add(productId));
      await userAPI.toggleWishlist(productId);
      toast.success('Item removed from wishlist');
      fetchWishlist(); // refresh
    } catch (error) {
      console.error('Error removing item:', error);
      toast.error('Failed to remove item from wishlist');
    } finally {
      setRemovingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
    }
  };

  const addToCart = async (product) => {
    try {
      setAddingToCart((prev) => new Set(prev).add(product._id));

      const cartData = {
        productId: product._id,
        quantity: 1,
        price: product.price,
        discountPrice: product.oldPrice || product.discountPrice || 0,
      };

      await cartAPI.addToCart(cartData);
      toast.success(`${product.title} added to cart!`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add item to cart');
    } finally {
      setAddingToCart((prev) => {
        const newSet = new Set(prev);
        newSet.delete(product._id);
        return newSet;
      });
    }
  };

  const clearWishlist = async () => {
    if (wishlist.length === 0) return;

    if (
      !window.confirm('Are you sure you want to clear your entire wishlist?')
    ) {
      return;
    }

    try {
      setLoading(true);
      // Remove all items one by one (you might want to implement a bulk remove API)
      for (const item of wishlist) {
        await userAPI.toggleWishlist(item._id);
      }
      toast.success('Wishlist cleared successfully');
      fetchWishlist();
    } catch (error) {
      console.error('Error clearing wishlist:', error);
      toast.error('Failed to clear wishlist');
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex justify-center items-center py-20">
          <FaSpinner className="animate-spin text-4xl text-yellow-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Wishlist</h1>
          <p className="text-gray-600">
            {wishlist.length} item{wishlist.length !== 1 ? 's' : ''} in your
            wishlist
          </p>
        </div>

        {wishlist.length > 0 && (
          <button
            onClick={clearWishlist}
            className="flex items-center gap-2 px-4 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors mt-4 md:mt-0"
          >
            <FaTrash size={14} />
            Clear All
          </button>
        )}
      </div>

      {/* Wishlist Items */}
      {wishlist.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
          <FaHeart className="mx-auto text-6xl text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            Your wishlist is empty
          </h3>
          <p className="text-gray-500 mb-6">
            Start adding items you love to your wishlist!
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600 transition-colors"
          >
            <FaShoppingCart />
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-6">
          {wishlist.map((item) => {
            const product = item.product || item;
            const isRemoving = removingItems.has(product._id);
            const isAddingToCart = addingToCart.has(product._id);

            return (
              <div
                key={product._id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all"
              >
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Product Image */}
                  <div className="flex-shrink-0">
                    <div className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden">
                      {product?.mainImage ? (
                        <img
                          src={
                            typeof product.mainImage === 'string'
                              ? `${import.meta.env.VITE_IMG_URL}${
                                  product.mainImage
                                }`
                              : product.mainImage.url.startsWith('http')
                              ? product.mainImage.url
                              : `${import.meta.env.VITE_IMG_URL}${
                                  product.mainImage.url
                                }`
                          }
                          alt={product.title || 'Product Image'}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = '/placeholder-image.jpg';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100">
                          <FaHeart className="text-3xl text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="flex-grow">
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                      <div className="flex-grow">
                        <Link
                          to={`/product/${product.slug || product._id}`}
                          className="text-lg font-semibold text-gray-900 hover:text-yellow-600 transition-colors line-clamp-2"
                        >
                          {product.title}
                        </Link>

                        {/* Rating */}
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex text-yellow-400">
                            {[...Array(5)].map((_, i) => (
                              <FaStar
                                key={i}
                                className={
                                  i < Math.floor(product.rating || 0)
                                    ? 'fill-current'
                                    : 'text-gray-300'
                                }
                                size={14}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-500">
                            ({product.reviews || 0} reviews)
                          </span>
                        </div>

                        {/* Price */}
                        <div className="flex items-center gap-3 mt-3">
                          <span className="text-2xl font-bold text-gray-900">
                            ${(product.price || 0).toFixed(2)}
                          </span>
                          {product.oldPrice &&
                            product.oldPrice > product.price && (
                              <span className="text-lg text-gray-400 line-through">
                                ${product.oldPrice.toFixed(2)}
                              </span>
                            )}
                        </div>

                        {/* Stock Status */}
                        <div className="mt-2">
                          <span
                            className={`text-sm font-medium ${
                              product.stock > 10
                                ? 'text-green-600'
                                : product.stock > 0
                                ? 'text-yellow-600'
                                : 'text-red-600'
                            }`}
                          >
                            {product.stock > 10
                              ? 'In Stock'
                              : product.stock > 0
                              ? `Only ${product.stock} left`
                              : 'Out of Stock'}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col gap-3 min-w-[200px]">
                        <button
                          onClick={() => addToCart(product)}
                          disabled={product.stock <= 0 || isAddingToCart}
                          className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
                            product.stock > 0
                              ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          } ${isAddingToCart ? 'opacity-50' : ''}`}
                        >
                          {isAddingToCart ? (
                            <FaSpinner className="animate-spin" />
                          ) : (
                            <FaShoppingCart />
                          )}
                          {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                        </button>

                        <div className="flex gap-2">
                          <Link
                            to={`/product/${product.slug || product._id}`}
                            className="flex items-center justify-center gap-2 flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            <FaEye size={14} />
                            View Details
                          </Link>

                          <button
                            onClick={() => toggleItem(product._id)}
                            disabled={isRemoving}
                            className="flex items-center justify-center gap-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                          >
                            {isRemoving ? (
                              <FaSpinner className="animate-spin" size={14} />
                            ) : (
                              <FaTrash size={14} />
                            )}
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Actions */}
      {wishlist.length > 0 && (
        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-yellow-800 mb-3">
            Quick Actions
          </h3>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => {
                // Add all available items to cart
                const availableItems = wishlist.filter((item) => {
                  const product = item.product || item;
                  return product.stock > 0;
                });

                if (availableItems.length === 0) {
                  toast.info('No items in stock to add to cart');
                  return;
                }

                if (
                  window.confirm(
                    `Add ${availableItems.length} available items to cart?`
                  )
                ) {
                  availableItems.forEach((item) => {
                    const product = item.product || item;
                    addToCart(product);
                  });
                }
              }}
              className="flex items-center gap-2 bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition-colors"
            >
              <FaShoppingCart />
              Add All Available to Cart
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Wishlist;
