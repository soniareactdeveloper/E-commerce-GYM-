import React, { useState, useEffect } from 'react';

import {
  FaCheckCircle,
  FaShippingFast,
  FaMapMarkerAlt,
  FaCreditCard,
  FaPrint,
  FaEnvelope,
  FaHome,
  FaPhone,
  FaBox,
  FaClock,
} from 'react-icons/fa';
import { orderAPI } from '../../service/api';
import { Link, useParams } from 'react-router';

const OrderConfirmation = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        console.log('Fetching order with ID:', orderId); // Debug log
        const orderData = await orderAPI.getOrderById(orderId);
        console.log('Order data received:', orderData); // Debug log
        setOrder(orderData);
      } catch (err) {
        console.error('Order fetch error details:', err); // More detailed error log
        setError(
          err.message || 'Failed to load order details. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrderDetails();
    } else {
      setError('No order ID provided');
      setLoading(false);
    }
  }, [orderId]);

  // Debug: Check what's being rendered
  console.log('Current state:', { loading, error, order });

  const handlePrint = () => {
    window.print();
  };

  const handleEmailInvoice = async () => {
    try {
      alert('Invoice will be sent to your email shortly!');
    } catch (err) {
      console.log(err);
      alert('Failed to send email. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaBox className="text-red-600 text-2xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Error Loading Order
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <p className="text-sm text-gray-500 mb-6">Order ID: {orderId}</p>
          <div className="space-x-4">
            <Link
              to="/orders"
              className="bg-yellow-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-yellow-600 transition-colors"
            >
              View All Orders
            </Link>
            <Link
              to="/products"
              className="bg-gray-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaBox className="text-gray-600 text-2xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Order Not Found
          </h2>
          <p className="text-gray-600 mb-4">
            No order data was returned from the server.
          </p>
          <p className="text-sm text-gray-500 mb-6">Order ID: {orderId}</p>
          <div className="space-x-4">
            <Link
              to="/orders"
              className="bg-yellow-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-yellow-600 transition-colors"
            >
              View All Orders
            </Link>
            <Link
              to="/products"
              className="bg-gray-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaCheckCircle className="text-green-600 text-3xl" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Order Confirmed!
          </h1>
          <p className="text-gray-600 text-lg">
            Thank you for your purchase. Your order has been received.
          </p>
          <div className="flex justify-center gap-4 mt-4">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FaPrint className="text-gray-600" />
              Print Invoice
            </button>
            <button
              onClick={handleEmailInvoice}
              className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FaEnvelope className="text-gray-600" />
              Email Invoice
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Order Summary */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Status Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FaShippingFast className="text-yellow-600" />
                Order Status & Tracking
              </h2>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Order Number:</span>
                  <span className="font-semibold text-gray-900">
                    {order.orderId || 'N/A'}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Order Date:</span>
                  <span className="font-semibold text-gray-900">
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })
                      : 'N/A'}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Status:</span>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      order.status === 'delivered'
                        ? 'bg-green-100 text-green-800'
                        : order.status === 'shipped'
                        ? 'bg-blue-100 text-blue-800'
                        : order.status === 'processing'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {order.status
                      ? order.status.charAt(0).toUpperCase() +
                        order.status.slice(1)
                      : 'Pending'}
                  </span>
                </div>

                {order.estimatedDelivery && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Estimated Delivery:</span>
                    <span className="font-semibold text-gray-900 flex items-center gap-2">
                      <FaClock className="text-yellow-600" />
                      {new Date(order.estimatedDelivery).toLocaleDateString(
                        'en-US',
                        {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        }
                      )}
                    </span>
                  </div>
                )}
              </div>

              {/* Tracking Progress */}
              {order.trackingHistory && order.trackingHistory.length > 0 ? (
                <div className="mt-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Tracking History
                  </h3>
                  <div className="space-y-3">
                    {order.trackingHistory.map((tracking, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">
                            {tracking.status || 'Status update'}
                          </p>
                          <p className="text-xs text-gray-600">
                            {tracking.location || 'Location not specified'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {tracking.timestamp || tracking.date
                              ? new Date(
                                  tracking.timestamp || tracking.date
                                ).toLocaleString()
                              : 'Date not available'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-6 text-center text-gray-500">
                  <p>No tracking information available yet.</p>
                </div>
              )}
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Order Items
              </h2>
              {order.items && order.items.length > 0 ? (
                <div className="space-y-4">
                  {order.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4 pb-4 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                        <FaBox className="text-gray-400" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">
                          {item.product?.title || item.name || 'Product'}
                        </h4>
                        <p className="text-sm text-gray-600">
                          Quantity: {item.quantity || 1}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          $
                          {(
                            (item.product?.price || item.price || 0) *
                            (item.quantity || 1)
                          ).toFixed(2)}
                        </p>
                        <p className="text-sm text-gray-600">
                          ${(item.product?.price || item.price || 0).toFixed(2)}{' '}
                          each
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center">
                  No items found in this order.
                </p>
              )}
            </div>
          </div>

          {/* Right Column - Order Details */}
          <div className="space-y-6">
            {/* Shipping Address */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FaMapMarkerAlt className="text-yellow-600" />
                Shipping Address
              </h2>
              {order.shippingAddress ? (
                <div className="space-y-2">
                  <p className="font-semibold text-gray-900">
                    {order.shippingAddress.fullName || 'Name not provided'}
                  </p>
                  <p className="text-gray-600">
                    {order.shippingAddress.street || 'Address not provided'}
                  </p>
                  <p className="text-gray-600">
                    {order.shippingAddress.city || 'City'},{' '}
                    {order.shippingAddress.state || 'State'}{' '}
                    {order.shippingAddress.postalCode || ''}
                  </p>
                  <p className="text-gray-600">
                    {order.shippingAddress.country || 'Country not specified'}
                  </p>
                  {order.shippingAddress.phone && (
                    <p className="text-gray-600 flex items-center gap-2 mt-2">
                      <FaPhone className="text-gray-400" />
                      {order.shippingAddress.phone}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-gray-500">Shipping address not available.</p>
              )}
            </div>

            {/* Payment Information */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FaCreditCard className="text-yellow-600" />
                Payment Information
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-700">Method:</span>
                  <span className="font-semibold text-gray-900">
                    {order.paymentMethod || 'Not specified'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Status:</span>
                  <span
                    className={`font-semibold ${
                      order.paymentStatus === 'paid'
                        ? 'text-green-600'
                        : 'text-yellow-600'
                    }`}
                  >
                    {order.paymentStatus
                      ? order.paymentStatus.charAt(0).toUpperCase() +
                        order.paymentStatus.slice(1)
                      : 'Pending'}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Order Summary
              </h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-700">Subtotal:</span>
                  <span className="font-semibold text-gray-900">
                    ${(order.total || 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Discount:</span>
                  <span className="font-semibold text-green-600">
                    -${(order.discountTotal || 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Shipping:</span>
                  <span className="font-semibold text-gray-900">
                    {(order.total || 0) > 50 ? 'FREE' : '$9.99'}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                  <span className="text-gray-900">Total:</span>
                  <span className="text-yellow-600">
                    ${(order.grandTotal || order.total || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Link
                to="/products"
                className="w-full bg-yellow-500 text-white py-3 rounded-lg font-semibold hover:bg-yellow-600 transition-colors text-center block"
              >
                Continue Shopping
              </Link>
              <Link
                to="/orders"
                className="w-full bg-white border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors text-center block"
              >
                View All Orders
              </Link>
              <Link
                to="/"
                className="w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors text-center block"
              >
                <FaHome className="inline mr-2" />
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
