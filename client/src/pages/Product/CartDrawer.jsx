import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchCart } from '../../store/slices/cartSlice';
import { FiX, FiShoppingBag, FiAlertCircle } from 'react-icons/fi';
import { useNavigate } from 'react-router';

const CartDrawer = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading, error } = useSelector((state) => state.cart);

  // Access the env variable
  const IMG_URL = import.meta.env.VITE_IMG_URL;

  useEffect(() => {
    if (isOpen) {
      dispatch(fetchCart());
    }
  }, [isOpen, dispatch]);

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  const handleViewCart = () => {
    onClose();
    navigate('/cart');
  };

  const handleContinueShopping = () => {
    onClose();
    navigate('/products');
  };

  // Safely get cart items array
  const cartItems = Array.isArray(items) ? items : [];
  const itemCount = cartItems.length;

  // Calculate total price
  const totalPrice = cartItems.reduce((total, item) => {
    const price = item.discountPrice || item.price || item.product?.price || 0;
    const qty = item.quantity || 1;
    return total + price * qty;
  }, 0);

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end transition-all ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black transition-opacity duration-300 ${
          isOpen ? 'opacity-50' : 'opacity-0'
        }`}
        onClick={onClose}
      ></div>

      {/* Drawer */}
      <div
        className={`relative w-full max-w-md bg-white shadow-2xl h-full transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-100 bg-white">
          <div className="flex items-center space-x-3">
            <div className="bg-yellow-500 p-2 rounded-lg">
              <FiShoppingBag className="text-white text-lg" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Your Cart</h2>
              <p className="text-sm text-gray-500">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500 hover:text-gray-700"
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Cart Content */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 px-4">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-yellow-500 border-t-transparent mb-4"></div>
              <p className="text-gray-600 text-lg font-medium">
                Loading your cart...
              </p>
              <p className="text-gray-400 text-sm mt-2">Please wait</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <FiAlertCircle className="text-red-500 text-4xl mb-4" />
              <p className="text-red-600 text-lg font-medium mb-2">
                Failed to load cart
              </p>
              <p className="text-gray-500 text-sm mb-6">
                There was an error loading your cart items
              </p>
              <button
                onClick={() => dispatch(fetchCart())}
                className="bg-yellow-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-yellow-600 transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : itemCount === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="bg-yellow-50 p-6 rounded-full mb-6">
                <FiShoppingBag className="text-yellow-500 text-4xl" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Your cart is empty
              </h3>
              <p className="text-gray-500 mb-8 max-w-sm">
                Looks like you haven't added any items to your cart yet. Start
                shopping to find amazing products!
              </p>
              <button
                onClick={handleContinueShopping}
                className="bg-yellow-500 text-white px-8 py-4 rounded-lg font-semibold hover:bg-yellow-600 transition-colors w-full max-w-xs"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="p-4 sm:p-6">
              {/* Cart Items List */}
              <ul className="space-y-4">
                {cartItems.map((item) => {
                  // Safely extract item details with fallbacks
                  const product = item.product || {};
                  const price =
                    item.discountPrice || item.price || product.price || 0;
                  const qty = item.quantity || 1;
                  const total = price * qty;
                  const itemName =
                    item.name || product.title || 'Unknown Product';
                  const imageUrl = product.mainImage?.url
                    ? `${IMG_URL}${product.mainImage.url}`
                    : product.mainImage
                    ? `${IMG_URL}${product.mainImage}`
                    : '/placeholder-image.jpg';

                  return (
                    <li
                      key={item._id || item.id || Math.random()}
                      className="flex items-center space-x-4 bg-white p-4 rounded-xl border border-gray-100 hover:border-yellow-200 transition-colors"
                    >
                      <div className="flex-shrink-0">
                        <img
                          src={imageUrl}
                          alt={itemName}
                          className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg"
                          onError={(e) => {
                            e.target.src = '/placeholder-image.jpg';
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm sm:text-base font-semibold text-gray-900 truncate mb-1">
                          {itemName}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-500 mb-2">
                          Quantity: {qty}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-sm sm:text-base font-semibold text-gray-900">
                            ${price.toFixed(2)}
                          </span>
                          <span className="text-sm sm:text-base font-bold text-yellow-600">
                            ${total.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Total Price */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-between items-center text-lg sm:text-xl font-bold text-gray-900 mb-2">
                  <span>Subtotal:</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 text-center">
                  Shipping & taxes calculated at checkout
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {!loading && !error && itemCount > 0 && (
          <div className="border-t border-gray-100 p-4 sm:p-6 space-y-3 bg-white">
            <button
              onClick={handleViewCart}
              className="w-full py-3 sm:py-4 bg-white border-2 border-yellow-500 text-yellow-600 rounded-xl font-semibold hover:bg-yellow-50 transition-colors text-sm sm:text-base"
            >
              View Full Cart
            </button>
            <button
              onClick={handleCheckout}
              className="w-full py-3 sm:py-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-xl font-semibold hover:from-yellow-600 hover:to-yellow-700 transition-all shadow-lg hover:shadow-xl text-sm sm:text-base"
            >
              Secure Checkout - ${totalPrice.toFixed(2)}
            </button>
            <button
              onClick={handleContinueShopping}
              className="w-full py-3 text-gray-600 hover:text-gray-800 transition-colors text-sm sm:text-base font-medium"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
