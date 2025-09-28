import React, { useEffect, useState } from 'react';
import { userAPI } from '../../service/api';
import {
  FaEye,
  FaReceipt,
  FaDownload,
  FaCalendarAlt,
  FaShippingFast,
  FaCreditCard,
  FaBox,
  FaCheckCircle,
  FaClock,
  FaTimesCircle,
  FaShoppingBag,
  FaExclamationTriangle,
} from 'react-icons/fa';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const data = await userAPI.getOrders();
        console.log('Orders data:', data);
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        setError('Failed to fetch orders. Please try again.');
        console.error('Error fetching orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (error) {
      console.log(error);
      return 'Invalid date';
    }
  };

  const formatDateTime = (dateString) => {
    try {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      console.log(error);
      return 'Invalid date';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return <FaCheckCircle className="text-green-600" />;
      case 'pending':
        return <FaClock className="text-yellow-600" />;
      case 'processing':
        return <FaBox className="text-blue-600" />;
      case 'cancelled':
        return <FaTimesCircle className="text-red-600" />;
      case 'delivered':
        return <FaShoppingBag className="text-green-600" />;
      default:
        return <FaBox className="text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase();
    const colors = {
      completed: 'bg-green-100 text-green-800 border-green-200',
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      processing: 'bg-blue-100 text-blue-800 border-blue-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
      delivered: 'bg-green-100 text-green-800 border-green-200',
    };
    return colors[statusLower] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getPaymentStatusColor = (status) => {
    const statusLower = status?.toLowerCase();
    const colors = {
      paid: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800',
      refunded: 'bg-blue-100 text-blue-800',
    };
    return colors[statusLower] || 'bg-gray-100 text-gray-800';
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  // Calculate item total safely
  const calculateItemTotal = (item) => {
    const price = item.product?.price || item.price || 0;
    const quantity = item.quantity || 1;
    return (price * quantity).toFixed(2);
  };

  // Get product title safely
  const getProductTitle = (item) => {
    return item.product?.title || item.title || 'Unknown Product';
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center bg-white rounded-2xl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-500 mx-auto"></div>
          <p className="mt-3 text-gray-600">Loading your orders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-6">
        <div className="flex items-center">
          <FaExclamationTriangle className="text-red-500 mr-3" />
          <div>
            <h3 className="text-red-800 font-semibold">Error Loading Orders</h3>
            <p className="text-red-700 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Orders</h1>
          <p className="text-gray-600">
            {orders.length} order{orders.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="text-yellow-400 text-6xl mb-4">
              <FaReceipt />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No orders yet
            </h3>
            <p className="text-gray-500 max-w-md mx-auto">
              Your orders will appear here once you make a purchase. Start
              shopping to see your order history.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300"
              >
                <div className="p-6">
                  {/* Main Order Info - Mobile First */}
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <div className="text-sm text-gray-500 font-medium mb-1">
                        ORDER #
                        {(order.orderId || order._id).slice(-8).toUpperCase()}
                      </div>
                      <div className="text-lg font-semibold text-gray-900">
                        ${order.grandTotal || order.total || 0}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {getStatusIcon(order.status)}
                        <span className="text-sm font-medium capitalize">
                          {order.status || 'Pending'}
                        </span>
                      </div>

                      <div
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${getPaymentStatusColor(
                          order.paymentStatus
                        )}`}
                      >
                        <span className="text-sm font-medium capitalize">
                          {order.paymentStatus || 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Order Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <FaCalendarAlt className="text-gray-400" />
                      <span className="text-gray-600">
                        {formatDate(order.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <FaCreditCard className="text-gray-400" />
                      <span className="text-gray-600 capitalize">
                        {order.paymentMethod || 'COD'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <FaBox className="text-gray-400" />
                      <span className="text-gray-600">
                        {order.items?.length || 0} items
                      </span>
                    </div>

                    <div className="text-sm text-gray-600">
                      Discount: ${order.discountTotal || 0}
                    </div>
                  </div>

                  {/* Order Items Preview */}
                  {order.items && order.items.length > 0 && (
                    <div className="border-t border-gray-100 pt-4">
                      <div className="text-sm text-gray-500 mb-3">
                        Items in this order
                      </div>
                      <div className="space-y-2">
                        {order.items.slice(0, 3).map((item, index) => (
                          <div
                            key={item._id || index}
                            className="flex justify-between items-center bg-gray-50 rounded-lg px-3 py-2"
                          >
                            <div className="flex-1 min-w-0">
                              <span className="text-sm font-medium text-gray-700 truncate block">
                                {getProductTitle(item)}
                              </span>
                              <span className="text-xs text-gray-500">
                                Qty: {item.quantity || 1}
                              </span>
                            </div>
                            <span className="text-sm font-semibold text-gray-900 ml-2 whitespace-nowrap">
                              ${calculateItemTotal(item)}
                            </span>
                          </div>
                        ))}
                        {order.items.length > 3 && (
                          <div className="text-center">
                            <span className="text-yellow-600 text-sm font-medium">
                              +{order.items.length - 3} more items
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => handleViewDetails(order)}
                      className="flex items-center justify-center gap-2 px-4 py-2 border border-yellow-500 text-yellow-600 rounded-lg hover:bg-yellow-50 transition-colors flex-1 sm:flex-none"
                    >
                      <FaEye />
                      <span>View Details</span>
                    </button>
                    <button className="flex items-center justify-center gap-2 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors flex-1 sm:flex-none">
                      <FaDownload />
                      <span>Download Invoice</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Order Details Modal */}
        {isModalOpen && selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="p-6 border-b border-gray-200 bg-white sticky top-0">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      Order #
                      {(selectedOrder.orderId || selectedOrder._id)
                        .slice(-8)
                        .toUpperCase()}
                    </h2>
                    <p className="text-gray-600 mt-1">
                      Placed on {formatDateTime(selectedOrder.createdAt)}
                    </p>
                  </div>
                  <button
                    onClick={closeModal}
                    className="text-gray-400 hover:text-gray-600 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
                  >
                    ×
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Order Summary */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <FaShoppingBag className="text-yellow-500" />
                      Order Summary
                    </h3>
                    <div className="space-y-3">
                      {selectedOrder.items?.map((item, index) => (
                        <div
                          key={item._id || index}
                          className="flex justify-between items-start p-4 bg-gray-50 rounded-lg"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-gray-900 mb-1">
                              {getProductTitle(item)}
                            </div>
                            <div className="text-sm text-gray-500">
                              Quantity: {item.quantity || 1}
                            </div>
                            {item.product?.brand && (
                              <div className="text-sm text-gray-500">
                                Brand: {item.product.brand}
                              </div>
                            )}
                          </div>
                          <div className="text-right ml-4">
                            <div className="font-semibold text-gray-900">
                              ${calculateItemTotal(item)}
                            </div>
                            <div className="text-sm text-gray-500">
                              ${item.product?.price || item.price || 0} each
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Order Totals */}
                      <div className="border-t border-gray-200 pt-4 mt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Subtotal</span>
                          <span className="text-gray-900">
                            $
                            {selectedOrder.total ||
                              selectedOrder.grandTotal ||
                              0}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Discount</span>
                          <span className="text-green-600">
                            -${selectedOrder.discountTotal || 0}
                          </span>
                        </div>
                        <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-2 mt-2">
                          <span className="text-gray-900">Total</span>
                          <span className="text-yellow-600">
                            $
                            {selectedOrder.grandTotal ||
                              selectedOrder.total ||
                              0}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Order Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <FaCreditCard className="text-yellow-500" />
                      Order Information
                    </h3>
                    <div className="space-y-4">
                      {/* Status Card */}
                      <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`p-2 rounded-full ${getStatusColor(
                              selectedOrder.status
                            )}`}
                          >
                            {getStatusIcon(selectedOrder.status)}
                          </div>
                          <div>
                            <div className="text-sm text-gray-500">
                              Order Status
                            </div>
                            <div className="font-medium text-gray-900 capitalize">
                              {selectedOrder.status || 'Pending'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Payment Card */}
                      <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                          <FaCreditCard className="text-gray-400 text-lg" />
                          <div>
                            <div className="text-sm text-gray-500">
                              Payment Method
                            </div>
                            <div className="font-medium text-gray-900 capitalize">
                              {selectedOrder.paymentMethod ||
                                'Cash on Delivery'}
                            </div>
                            <div
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs mt-1 ${getPaymentStatusColor(
                                selectedOrder.paymentStatus
                              )}`}
                            >
                              {selectedOrder.paymentStatus || 'Pending'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Tracking Card */}
                      {selectedOrder.trackingHistory?.length > 0 && (
                        <div className="bg-white border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center gap-3">
                            <FaShippingFast className="text-gray-400 text-lg" />
                            <div>
                              <div className="text-sm text-gray-500">
                                Tracking
                              </div>
                              <div className="font-medium text-gray-900">
                                {selectedOrder.trackingHistory.length} updates
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl sticky bottom-0">
                <div className="flex flex-col sm:flex-row gap-3 justify-end">
                  <button
                    onClick={closeModal}
                    className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-white transition-colors"
                  >
                    Close
                  </button>
                  <button className="px-6 py-2 bg-yellow-500 text-white rounded-lg font-medium hover:bg-yellow-600 transition-colors flex items-center justify-center gap-2">
                    <FaDownload />
                    <span>Download Invoice</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
