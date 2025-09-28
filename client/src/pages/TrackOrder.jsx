import React, { useState } from 'react';
import { Link } from 'react-router';
import {
  FaBox,
  FaArrowLeft,
  FaTruck,
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaUser,
  FaCreditCard,
  FaMapMarkerAlt,
  FaShoppingCart,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { orderAPI } from '../service/api';

const TrackOrder = () => {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();

    if (!orderId.trim()) {
      setError('Please enter an order ID');
      return;
    }

    setLoading(true);
    setError('');
    setOrder(null);

    try {
      // Get all orders first
      const allOrders = await orderAPI.getAllOrders();

      // Find the order by orderId (case insensitive)
      const foundOrder = allOrders.find(
        (ord) =>
          ord.orderId &&
          ord.orderId.toLowerCase() === orderId.trim().toLowerCase()
      );

      if (foundOrder) {
        setOrder(foundOrder);
        toast.success('Order found successfully!');
      } else {
        throw new Error('Order not found');
      }
    } catch (err) {
      console.error('Failed to track order:', err);
      setError('Order not found. Please check your order ID and try again.');
      toast.error('Order not found. Please check your order ID.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 pt-20 pb-20">
      <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 w-full max-w-4xl mx-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-yellow-600 mb-4 sm:mb-6">
          Track Your Order
        </h2>
        <p className="text-center text-gray-600 mb-6 sm:mb-8 text-sm sm:text-base">
          Enter your order ID to see its current status and delivery details.
        </p>

        {/* Search Form */}
        <form
          onSubmit={handleTrack}
          className="space-y-4 sm:space-y-5 mb-6 sm:mb-8"
        >
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              Order ID
            </label>
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent text-sm sm:text-base"
              placeholder="e.g. ORD699941"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter your order ID like ORD699941
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:bg-yellow-300 text-white py-3 rounded-xl font-semibold transition duration-200 flex items-center justify-center text-sm sm:text-base"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Tracking...
              </>
            ) : (
              'Track Order'
            )}
          </button>
        </form>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex items-center">
              <FaBox className="text-red-500 mr-2" />
              <p className="text-red-700 font-medium">{error}</p>
            </div>
            <div className="mt-4">
              <Link
                to="/contact"
                className="text-red-600 hover:text-red-800 text-sm font-medium"
              >
                Need help? Contact support
              </Link>
            </div>
          </div>
        )}

        {/* Order Details */}
        {order && (
          <div className="space-y-6">
            {/* Tracking History */}
            <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6">
              <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
                <FaTruck className="mr-2" />
                Order Tracking History
              </h3>

              {order.trackingHistory && order.trackingHistory.length > 0 ? (
                <div className="space-y-4">
                  {order.trackingHistory.map((tracking, index) => (
                    <div key={tracking._id || index} className="flex">
                      <div className="flex flex-col items-center mr-4">
                        <div
                          className={`rounded-full p-2 ${
                            tracking.status === 'delivered'
                              ? 'bg-green-100 text-green-500'
                              : tracking.status === 'shipped'
                              ? 'bg-blue-100 text-blue-500'
                              : tracking.status === 'processing'
                              ? 'bg-yellow-100 text-yellow-500'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          <FaCalendarAlt className="text-sm" />
                        </div>
                        {index < order.trackingHistory.length - 1 && (
                          <div className="w-0.5 h-16 bg-gray-200 mt-2"></div>
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="font-medium text-gray-900 text-sm sm:text-base">
                          {tracking.status}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          <FaMapMarkerAlt className="inline mr-1" />
                          {tracking.location}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {formatDate(
                            tracking.date ||
                              tracking.timestamp ||
                              order.updatedAt
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FaBox className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                  <p className="text-gray-500 text-lg font-medium">
                    No tracking history available
                  </p>
                  <p className="text-gray-400 text-sm mt-1">
                    Tracking information will appear here once your order starts
                    processing.
                  </p>
                </div>
              )}
            </div>
            {/* Order Items */}
            {order.items && order.items.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6">
                <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
                  <FaShoppingCart className="mr-2" />
                  Order Items ({order.items.length})
                </h3>
                <div className="space-y-4">
                  {order.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-gray-100 pb-4"
                    >
                      <div className="flex-1 mb-2 sm:mb-0">
                        <p className="font-medium text-gray-900 text-sm sm:text-base">
                          {item.product?.title || item.name || 'Product'}
                        </p>
                        {item.variant && (
                          <p className="text-sm text-gray-500">
                            Variant: {item.variant}
                          </p>
                        )}
                        <p className="text-sm text-gray-600 sm:hidden">
                          Quantity: {item.quantity} ×{' '}
                          {formatCurrency(
                            item.price || item.product?.price || 0
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-600 text-sm hidden sm:block">
                          {item.quantity} ×{' '}
                          {formatCurrency(
                            item.price || item.product?.price || 0
                          )}
                        </p>
                        <p className="font-medium text-sm sm:text-base">
                          {formatCurrency(
                            (item.price || item.product?.price || 0) *
                              item.quantity
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Back Link */}
            <div className="text-center">
              <Link
                to="/orders"
                className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition duration-200 text-sm sm:text-base"
              >
                <FaArrowLeft className="mr-2" />
                Back to Orders
              </Link>
            </div>
          </div>
        )}

        {/* No Order Searched Yet */}
        {!order && !error && !loading && (
          <div className="text-center text-gray-500 text-sm py-8">
            <FaBox className="mx-auto h-12 w-12 text-gray-300 mb-2" />
            <p>Enter your order ID above to track your order</p>
            <p className="text-xs text-gray-400 mt-1">Example: ORD699941</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
