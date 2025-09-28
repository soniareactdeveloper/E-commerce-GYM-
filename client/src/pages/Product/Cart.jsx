import React, { useState, useEffect } from 'react';
import { cartAPI } from '../../service/api';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';
import { fetchCart } from '../../store/slices/cartSlice';

const Cart = () => {
  const dispatch = useDispatch();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [updatingItems, setUpdatingItems] = useState(new Set());

  // Get cart state from Redux to trigger re-fetches
  const { items: reduxCartItems } = useSelector((state) => state.cart);
  const navigate = useNavigate();

  // Load cart data on component mount AND when Redux cart changes
  useEffect(() => {
    const fetchCartData = async () => {
      try {
        setLoading(true);
        const cartData = await cartAPI.getCart();
        console.log('Cart data from API:', cartData);
        processCartData(cartData);
      } catch (err) {
        setError('Failed to load cart');
        console.error('Cart fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCartData();
  }, [reduxCartItems]); // Re-fetch when Redux cart items change

  // Process cart data from API
  const processCartData = (cartData) => {
    // Extract the actual cart data based on your API response structure
    let items = [];
    let total = 0;

    if (cartData && cartData.data) {
      // If response has data property
      items = cartData.data.items || cartData.data || [];
      total = cartData.data.total || 0;
    } else if (cartData && Array.isArray(cartData.items)) {
      // If response is the cart object directly with items array
      items = cartData.items;
      total = cartData.total || 0;
    } else if (Array.isArray(cartData)) {
      // If response is directly an array of items
      items = cartData;
      total = calculateSubtotal(cartData);
    } else {
      // Handle empty or invalid cart data
      items = [];
      total = 0;
    }

    // Calculate subtotal from items (sum of all item prices * quantities)
    const subtotal = calculateSubtotal(items);

    // Calculate shipping and tax based on subtotal
    const shipping = calculateShipping(subtotal);
    const tax = calculateTax(subtotal);
    const discount = Math.max(0, subtotal + tax + shipping - total);

    setCart({
      items,
      subtotal,
      tax,
      shipping,
      discount,
      total,
    });
  };

  // Helper function to calculate subtotal from items
  const calculateSubtotal = (items) => {
    return items.reduce((total, item) => {
      const itemPrice =
        item.discountPrice || item.price || item.product?.price || 0;
      const itemQuantity = item.quantity || 1;
      return total + itemPrice * itemQuantity;
    }, 0);
  };

  // Calculate shipping based on subtotal
  const calculateShipping = (subtotal) => {
    return subtotal > 50 ? 0 : 9.99; // Free shipping over $50
  };

  // Calculate tax based on subtotal (10% tax)
  const calculateTax = (subtotal) => {
    return subtotal * 0.1;
  };

  // Helper function to recalculate cart totals
  const recalculateTotals = (items, discount = 0) => {
    const subtotal = calculateSubtotal(items);
    const tax = calculateTax(subtotal);
    const shipping = calculateShipping(subtotal);
    const total = Math.max(0, subtotal + tax + shipping - discount);

    return { subtotal, tax, shipping, total };
  };

  // Update item quantity with optimistic UI update
  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      // Optimistic UI update - update locally first
      setUpdatingItems((prev) => new Set(prev).add(itemId));

      // Update local state immediately
      setCart((prevCart) => {
        const updatedItems = prevCart.items.map((item) =>
          item.id === itemId || item._id === itemId
            ? { ...item, quantity: newQuantity }
            : item
        );

        const totals = recalculateTotals(updatedItems, prevCart.discount || 0);

        return {
          ...prevCart,
          items: updatedItems,
          ...totals,
        };
      });

      // Then make API call
      await cartAPI.updateCartItem(itemId, newQuantity);

      // IMPORTANT: Update Redux store to sync with TopBar
      dispatch(fetchCart());
    } catch (err) {
      // Revert on error
      setError('Failed to update quantity');
      console.error('Update quantity error:', err);

      // Refetch cart to get correct state
      const cartData = await cartAPI.getCart();
      processCartData(cartData);

      // Still update Redux store
      dispatch(fetchCart());
    } finally {
      setUpdatingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    }
  };

  // Remove item from cart with optimistic UI update
  const removeItem = async (itemId) => {
    try {
      setUpdatingItems((prev) => new Set(prev).add(itemId));

      // Optimistic removal
      setCart((prevCart) => {
        const updatedItems = prevCart.items.filter(
          (item) => item.id !== itemId && item._id !== itemId
        );

        if (updatedItems.length === 0) {
          return {
            items: [],
            subtotal: 0,
            tax: 0,
            shipping: 0,
            discount: 0,
            total: 0,
          };
        }

        const totals = recalculateTotals(updatedItems, prevCart.discount || 0);

        return {
          ...prevCart,
          items: updatedItems,
          ...totals,
        };
      });

      await cartAPI.removeCartItem(itemId);

      // IMPORTANT: Update Redux store to sync with TopBar
      dispatch(fetchCart());
    } catch (err) {
      // Revert on error
      setError('Failed to remove item');
      console.error('Remove item error:', err);

      // Refetch cart to get correct state
      const cartData = await cartAPI.getCart();
      processCartData(cartData);

      // Still update Redux store
      dispatch(fetchCart());
    } finally {
      setUpdatingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    }
  };

  // Apply coupon code
  const applyCoupon = async () => {
    if (!couponCode.trim()) return;

    try {
      setApplyingCoupon(true);
      const result = await cartAPI.applyCoupon({ code: couponCode });

      const discount = result.discount || result.data?.discount || 0;
      const message =
        result.message ||
        result.data?.message ||
        'Coupon applied successfully!';

      setCart((prevCart) => {
        const totals = recalculateTotals(prevCart.items, discount);
        return {
          ...prevCart,
          ...totals,
          discount: discount,
        };
      });

      setCouponMessage(message);
      setCouponCode('');
    } catch (err) {
      const errorMessage =
        err.message || err.data?.message || 'Invalid coupon code';
      setCouponMessage(errorMessage);
    } finally {
      setApplyingCoupon(false);
    }
  };

  // Clear error message
  const clearError = () => {
    setError(null);
    // Reload cart data
    const fetchCartData = async () => {
      try {
        setLoading(true);
        const cartData = await cartAPI.getCart();
        processCartData(cartData);
      } catch (err) {
        console.log(err);
        setError('Failed to load cart');
      } finally {
        setLoading(false);
      }
    };
    fetchCartData();
  };

  // Continue shopping
  const continueShopping = () => {
    navigate('/products');
  };

  // Proceed to checkout
  const proceedToCheckout = () => {
    navigate('/checkout');
  };

  // Clear entire cart
  const clearCart = async () => {
    if (!cart || cart.items.length === 0) return;

    if (!window.confirm('Are you sure you want to clear your entire cart?')) {
      return;
    }

    try {
      setLoading(true);
      // Remove all items one by one
      for (const item of cart.items) {
        const itemId = item.id || item._id;
        await cartAPI.removeCartItem(itemId);
      }

      // Update local state
      setCart({
        items: [],
        subtotal: 0,
        tax: 0,
        shipping: 0,
        discount: 0,
        total: 0,
      });

      // Update Redux store
      dispatch(fetchCart());
    } catch (err) {
      setError('Failed to clear cart');
      console.error('Clear cart error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your cart...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="text-yellow-500 text-4xl mb-4">⚠️</div>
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

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="text-gray-300 text-6xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Your cart is empty
          </h2>
          <p className="text-gray-600 mb-8">Add some items to get started!</p>
          <button
            onClick={continueShopping}
            className="bg-yellow-500 text-white px-8 py-3 rounded-lg hover:bg-yellow-600 transition-colors font-medium shadow-sm"
          >
            Continue Shopping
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
            <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
            <p className="text-gray-600 mt-2">
              {cart.items.length} {cart.items.length === 1 ? 'item' : 'items'}
            </p>
          </div>

          {cart.items.length > 0 && (
            <button
              onClick={clearCart}
              className="flex items-center gap-2 px-4 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              Clear Cart
            </button>
          )}
        </div>

        <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">
                  Cart Items
                </h2>
              </div>
              <ul className="divide-y divide-gray-100">
                {cart.items.map((item) => {
                  const itemId = item.id || item._id;
                  const isUpdating = updatingItems.has(itemId);
                  const itemPrice =
                    item.discountPrice ||
                    item.price ||
                    item.product?.price ||
                    0;
                  const itemQuantity = item.quantity || 1;
                  const itemTotal = itemPrice * itemQuantity;

                  return (
                    <li
                      key={itemId}
                      className="p-6 flex flex-col sm:flex-row gap-4 relative transition-opacity duration-200"
                    >
                      {isUpdating && (
                        <div className="absolute inset-0 bg-white bg-opacity-80 flex items-center justify-center z-10 rounded-lg">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
                        </div>
                      )}

                      {/* Product Image */}
                      <div className="flex-shrink-0">
                        <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden">
                          <img
                            src={
                              item.product?.mainImage?.url
                                ? `http://localhost:9000${item.product.mainImage.url}`
                                : item.product?.image ||
                                  item.image ||
                                  '/placeholder-image.jpg'
                            }
                            alt={item.name || item.product?.title || 'Product'}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src =
                                'https://via.placeholder.com/80x80?text=No+Image';
                            }}
                          />
                        </div>
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                          <div className="flex-1">
                            <h3 className="text-lg font-medium text-gray-900 line-clamp-2">
                              {item.name ||
                                item.product?.title ||
                                'Unnamed Product'}
                            </h3>
                            {item.brand && (
                              <p className="text-sm text-gray-500 mt-1">
                                Brand: {item.brand}
                              </p>
                            )}
                            {item.product?.brand && (
                              <p className="text-sm text-gray-500 mt-1">
                                Brand: {item.product.brand}
                              </p>
                            )}
                          </div>
                          <p className="text-lg font-semibold text-gray-900 whitespace-nowrap">
                            ${itemPrice.toFixed(2)}
                          </p>
                        </div>

                        {/* Quantity Controls */}
                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className="text-sm text-gray-600 font-medium">
                              Quantity:
                            </span>
                            <div className="flex items-center border border-gray-200 rounded-lg">
                              <button
                                onClick={() =>
                                  updateQuantity(itemId, itemQuantity - 1)
                                }
                                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                                disabled={itemQuantity <= 1 || isUpdating}
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M20 12H4"
                                  />
                                </svg>
                              </button>
                              <span className="px-3 py-1 text-gray-900 font-medium min-w-[40px] text-center">
                                {itemQuantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(itemId, itemQuantity + 1)
                                }
                                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                                disabled={isUpdating}
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 4v16m8-8H4"
                                  />
                                </svg>
                              </button>
                            </div>
                          </div>

                          <button
                            onClick={() => removeItem(itemId)}
                            disabled={isUpdating}
                            className="text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors disabled:opacity-50 p-2 rounded-lg hover:bg-red-50"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                            <span className="text-sm font-medium">Remove</span>
                          </button>
                        </div>

                        {/* Item Summary */}
                        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <span>
                            Item total:{' '}
                            <strong className="text-gray-900">
                              ${itemTotal.toFixed(2)}
                            </strong>
                          </span>
                          {item.stock && (
                            <span>
                              In stock:{' '}
                              <strong className="text-gray-900">
                                {item.stock}
                              </strong>
                            </span>
                          )}
                          {item.product?.stock && (
                            <span>
                              In stock:{' '}
                              <strong className="text-gray-900">
                                {item.product.stock}
                              </strong>
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Order Summary */}
          <div className="mt-8 lg:mt-0 lg:col-span-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 sticky top-8">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">
                  Order Summary
                </h2>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-gray-900">
                    ${(cart.subtotal || 0).toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="font-medium text-gray-900">
                    {cart.shipping === 0
                      ? 'Free'
                      : `$${(cart.shipping || 0).toFixed(2)}`}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Tax</span>
                  <span className="font-medium text-gray-900">
                    ${(cart.tax || 0).toFixed(2)}
                  </span>
                </div>

                {(cart.discount || 0) > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span className="font-medium">
                      -${(cart.discount || 0).toFixed(2)}
                    </span>
                  </div>
                )}

                <div className="border-t border-gray-200 pt-4 flex justify-between text-lg">
                  <span className="font-semibold text-gray-900">Total</span>
                  <span className="font-bold text-gray-900">
                    ${(cart.total || 0).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Coupon Section */}
              <div className="p-6 border-t border-gray-100">
                <label
                  htmlFor="coupon"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Coupon Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    id="coupon"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-colors"
                    placeholder="Enter coupon code"
                    onKeyPress={(e) => e.key === 'Enter' && applyCoupon()}
                  />
                  <button
                    onClick={applyCoupon}
                    disabled={applyingCoupon || !couponCode.trim()}
                    className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium whitespace-nowrap"
                  >
                    {applyingCoupon ? 'Applying...' : 'Apply'}
                  </button>
                </div>
                {couponMessage && (
                  <p
                    className={`mt-2 text-sm ${
                      couponMessage.includes('Invalid') ||
                      couponMessage.includes('error') ||
                      couponMessage.includes('Error')
                        ? 'text-red-600'
                        : 'text-green-600'
                    }`}
                  >
                    {couponMessage}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="p-6 border-t border-gray-100 space-y-3">
                <button
                  onClick={proceedToCheckout}
                  disabled={cart.items.length === 0}
                  className="w-full bg-yellow-500 text-white py-3 px-4 rounded-lg hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-semibold shadow-sm"
                >
                  Proceed to Checkout
                </button>

                <button
                  onClick={continueShopping}
                  className="w-full bg-white text-gray-700 py-2.5 px-4 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors font-medium"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
