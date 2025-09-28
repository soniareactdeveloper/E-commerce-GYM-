import React, { useState, useEffect } from 'react';
import { userAPI } from '../../service/api';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router';
import { fetchWishlist } from '../../store/slices/wishlistSlice';
import { fetchCart } from '../../store/slices/cartSlice';
import {
  FaHeart,
  FaShoppingCart,
  FaEye,
  FaTrash,
  FaStar,
  FaSpinner,
  FaExclamationTriangle,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { cartAPI } from '../../service/api';

const Wishlist = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [removingItems, setRemovingItems] = useState(new Set());
  const [addingToCart, setAddingToCart] = useState(new Set());
  const IMG_URL = import.meta.env.VITE_IMG_URL;

  // Get wishlist state from Redux to trigger re-fetches
  const { items: reduxWishlistItems } = useSelector((state) => state.wishlist);

  // Load wishlist data on component mount AND when Redux wishlist changes
  useEffect(() => {
    const fetchWishlistData = async () => {
      try {
        setLoading(true);
        const wishlistData = await userAPI.getWishlist();
        console.log('Wishlist data from API:', wishlistData);
        processWishlistData(wishlistData);
      } catch (err) {
        setError('Failed to load wishlist');
        console.error('Wishlist fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlistData();
  }, [reduxWishlistItems]);

  // Process wishlist data from API
  const processWishlistData = (wishlistData) => {
    let items = [];

    // Handle different response formats
    if (Array.isArray(wishlistData)) {
      items = wishlistData;
    } else if (wishlistData && Array.isArray(wishlistData.items)) {
      items = wishlistData.items;
    } else if (wishlistData && Array.isArray(wishlistData.products)) {
      items = wishlistData.products;
    } else if (wishlistData && Array.isArray(wishlistData.wishlist)) {
      items = wishlistData.wishlist;
    } else {
      items = [];
    }

    setWishlist(items);
  };

  // Remove item from wishlist
  const removeItem = async (productId) => {
    try {
      setRemovingItems((prev) => new Set(prev).add(productId));

      // Optimistic removal
      setWishlist((prev) =>
        prev.filter((item) => {
          const itemProductId = item.product?._id || item._id || item.id;
          return itemProductId !== productId;
        })
      );

      await userAPI.toggleWishlist(productId);
      toast.success('Item removed from wishlist');

      // Update Redux store
      dispatch(fetchWishlist());
    } catch (err) {
      // Revert on error
      setError('Failed to remove item from wishlist');
      console.error('Remove item error:', err);

      // Refetch wishlist to get correct state
      const wishlistData = await userAPI.getWishlist();
      processWishlistData(wishlistData);

      // Still update Redux store
      dispatch(fetchWishlist());
    } finally {
      setRemovingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
    }
  };

  // Add item to cart from wishlist
  const addToCartFromWishlist = async (product) => {
    try {
      setAddingToCart((prev) => new Set(prev).add(product._id));

      const cartData = {
        productId: product._id || product.id,
        quantity: 1,
        price: product.price,
        discountPrice: product.oldPrice || product.discountPrice || 0,
      };

      await cartAPI.addToCart(cartData);
      toast.success(`${product.title || product.name} added to cart!`);

      // Update Redux cart
      dispatch(fetchCart());
    } catch (err) {
      console.error('Error adding to cart:', err);
      toast.error('Failed to add item to cart');
    } finally {
      setAddingToCart((prev) => {
        const newSet = new Set(prev);
        newSet.delete(product._id);
        return newSet;
      });
    }
  };

  // Add all available items to cart
  const addAllToCart = async () => {
    const availableItems = wishlist.filter((item) => {
      const product = item.product || item;
      return product.stock > 0;
    });

    if (availableItems.length === 0) {
      toast.info('No items in stock to add to cart');
      return;
    }

    if (
      !window.confirm(`Add ${availableItems.length} available items to cart?`)
    ) {
      return;
    }

    try {
      setAddingToCart(
        new Set(availableItems.map((item) => item._id || item.product?._id))
      );

      for (const item of availableItems) {
        const product = item.product || item;
        const cartData = {
          productId: product._id || product.id,
          quantity: 1,
          price: product.price,
          discountPrice: product.oldPrice || product.discountPrice || 0,
        };

        await cartAPI.addToCart(cartData);
      }

      toast.success(`${availableItems.length} items added to cart!`);
      dispatch(fetchCart());
    } catch (err) {
      console.error('Error adding items to cart:', err);
      toast.error('Failed to add some items to cart');
    } finally {
      setAddingToCart(new Set());
    }
  };

  // Clear entire wishlist
  const clearWishlist = async () => {
    if (wishlist.length === 0) return;

    if (
      !window.confirm('Are you sure you want to clear your entire wishlist?')
    ) {
      return;
    }

    try {
      setLoading(true);
      // Remove all items one by one
      for (const item of wishlist) {
        const productId = item.product?._id || item._id || item.id;
        await userAPI.toggleWishlist(productId);
      }

      toast.success('Wishlist cleared successfully');
      setWishlist([]);
      dispatch(fetchWishlist());
    } catch (err) {
      setError('Failed to clear wishlist');
      console.error('Clear wishlist error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Clear error message
  const clearError = () => {
    setError(null);
    // Reload wishlist data
    const fetchWishlistData = async () => {
      try {
        setLoading(true);
        const wishlistData = await userAPI.getWishlist();
        processWishlistData(wishlistData);
      } catch (err) {
        console.log(err);
        setError('Failed to load wishlist');
      } finally {
        setLoading(false);
      }
    };
    fetchWishlistData();
  };

  // Continue shopping
  const continueShopping = () => {
    navigate('/products');
  };

  // View product details
  const viewProductDetails = (product) => {
    const productId = product.slug || product._id || product.id;
    navigate(`/product/${productId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-yellow-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <FaExclamationTriangle className="text-yellow-500 text-4xl mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Oops!</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={clearError}
              className="bg-yellow-500 text-white px-6 py-2 rounded-lg hover:bg-yellow-600 transition-colors font-medium"
            >
              Try Again
            </button>
            <button
              onClick={continueShopping}
              className="bg-gray-100 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <FaHeart className="text-gray-300 text-6xl mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Your wishlist is empty
          </h2>
          <p className="text-gray-600 mb-8">
            Start adding items you love to your wishlist!
          </p>
          <button
            onClick={continueShopping}
            className="bg-yellow-500 text-white px-8 py-3 rounded-lg hover:bg-yellow-600 transition-colors font-medium shadow-sm flex items-center gap-2 mx-auto"
          >
            <FaShoppingCart />
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
            <p className="text-gray-600 mt-2">
              {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'} in
              your wishlist
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={addAllToCart}
              disabled={addingToCart.size > 0}
              className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 disabled:bg-gray-300 transition-colors"
            >
              {addingToCart.size > 0 ? (
                <FaSpinner className="animate-spin" />
              ) : (
                <FaShoppingCart />
              )}
              Add All to Cart
            </button>

            <button
              onClick={clearWishlist}
              className="flex items-center gap-2 px-4 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              <FaTrash size={14} />
              Clear All
            </button>
          </div>
        </div>

        <div className="grid gap-6">
          {wishlist.map((item) => {
            const product = item.product || item;
            const imageSrc = product.mainImage.url || product.img;
            console.log(imageSrc);
            const productId = product._id || product.id;
            const isRemoving = removingItems.has(productId);
            const isAddingToCart = addingToCart.has(productId);

            return (
              <div
                key={productId}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all"
              >
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Product Image */}
                  <div className="flex-shrink-0">
                    <div className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden">
                      {product.mainImage || product.img ? (
                        <img
                          src={
                            typeof imageSrc === 'string'
                              ? imageSrc.startsWith('http')
                                ? imageSrc
                                : `${IMG_URL}${imageSrc}`
                              : `${IMG_URL}fallback.jpg` // fallback if it's not a string
                          }
                          alt={product.title || product.name}
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                          <FaLayerGroup className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="flex-grow">
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                      <div className="flex-grow">
                        <Link
                          to={`/product/${product.slug || productId}`}
                          className="text-xl font-semibold text-gray-900 hover:text-yellow-600 transition-colors line-clamp-2 mb-2"
                        >
                          {product.title || product.name}
                        </Link>

                        {/* Rating */}
                        <div className="flex items-center gap-2 mb-3">
                          <div className="flex text-yellow-400">
                            {[...Array(5)].map((_, i) => (
                              <FaStar
                                key={i}
                                className={
                                  i < Math.floor(product.rating || 0)
                                    ? 'fill-current'
                                    : 'text-gray-300'
                                }
                                size={16}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-500">
                            ({product.reviews || 0} reviews)
                          </span>
                        </div>

                        {/* Price */}
                        <div className="flex items-center gap-3 mb-3">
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
                        <div className="mb-3">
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

                        {/* Description */}
                        {product.description && (
                          <p className="text-gray-600 text-sm line-clamp-2">
                            {product.description}
                          </p>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col gap-3 min-w-[200px]">
                        <button
                          onClick={() => addToCartFromWishlist(product)}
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
                          <button
                            onClick={() => viewProductDetails(product)}
                            className="flex items-center justify-center gap-2 flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            <FaEye size={14} />
                            View Details
                          </button>

                          <button
                            onClick={() => removeItem(productId)}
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
      </div>
    </div>
  );
};

export default Wishlist;
