import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { orderAPI } from '../../service/api';
import { toast } from 'react-toastify';
import {
  FaArrowLeft,
  FaSave,
  FaTimes,
  FaUser,
  FaMapMarkerAlt,
  FaCreditCard,
  FaBox,
  FaMapPin,
} from 'react-icons/fa';

const EditOrder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const [location, setLocation] = useState('');

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const orderData = await orderAPI.getOrderById(id);
      setOrder(orderData);

      // Set initial location from the latest tracking history if available
      if (orderData.trackingHistory && orderData.trackingHistory.length > 0) {
        const latestTracking =
          orderData.trackingHistory[orderData.trackingHistory.length - 1];
        setLocation(latestTracking.location || '');
      }
    } catch (error) {
      console.error('Failed to load order details:', error);
      toast.error('Failed to load order details. Please try again.');
      navigate('/admin/orders');
    } finally {
      setLoading(false);
    }
  };

  const IMG_URL = import.meta.env.VITE_IMG_URL;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setOrder((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLocationChange = (e) => {
    setLocation(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Fix: Use the location state variable, not order.location
      const updateData = {
        status:
          typeof order.status === 'object' ? order.status.value : order.status,
        location: location, // This was the main issue - using order.location instead of location
      };

      console.log('Sending update data:', updateData); // For debugging

      await orderAPI.updateOrderStatus(id, updateData);
      toast.success('Order updated successfully');
      navigate('/admin/orders');
    } catch (error) {
      console.error('Failed to update order:', error);
      toast.error('Failed to update order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-800">Order Not Found</h2>
        <p className="text-gray-600 mt-2">
          The requested order could not be found.
        </p>
        <Link
          to="/admin/orders"
          className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <FaArrowLeft className="mr-2" />
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Edit Order
              </h1>
              <p className="text-gray-600 mt-1">Order ID: {order._id}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/admin/orders"
                className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <FaArrowLeft className="mr-2" />
                Back to Orders
              </Link>
              <Link
                to={`/admin/orders/${order._id}`}
                className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                View Details
              </Link>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white shadow-lg rounded-xl overflow-hidden"
        >
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
              {/* Order Status Section */}
              <div className="lg:col-span-2">
                <div className="border-b border-gray-200 pb-4 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <FaMapPin className="mr-2 text-blue-500" />
                    Order Status
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <select
                      name="status"
                      value={order.status || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      required
                    >
                      <option value="">Select Status</option>
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                      <FaMapMarkerAlt className="mr-1" />
                      Location
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={handleLocationChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="Enter location (e.g., rd 13)"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Current location or status update details
                    </p>
                  </div>
                </div>
              </div>

              {/* Tracking History */}
              {order.trackingHistory && order.trackingHistory.length > 0 && (
                <div className="lg:col-span-2">
                  <div className="border-b border-gray-200 pb-4 mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Tracking History
                    </h2>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 max-h-60 overflow-y-auto">
                    <div className="space-y-4">
                      {order.trackingHistory.map((tracking, index) => (
                        <div
                          key={index}
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-white rounded-lg border border-gray-200"
                        >
                          <div className="flex-1 mb-2 sm:mb-0">
                            <p className="font-medium text-gray-900 capitalize">
                              {tracking.status}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              {tracking.location}
                            </p>
                          </div>
                          <p className="text-xs text-gray-500 whitespace-nowrap sm:text-right">
                            {formatDate(tracking.timestamp || order.updatedAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Order Summary */}
              <div className="lg:col-span-2">
                <div className="border-b border-gray-200 pb-4 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Order Summary
                  </h2>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div className="text-center sm:text-left">
                      <span className="font-medium text-gray-700">
                        Order Total:
                      </span>
                      <p className="text-lg font-semibold text-green-600 mt-1">
                        {formatCurrency(order.grandTotal)}
                      </p>
                    </div>
                    <div className="text-center sm:text-left">
                      <span className="font-medium text-gray-700">Items:</span>
                      <p className="text-lg font-semibold text-gray-900 mt-1">
                        {order.items?.length || 0}
                      </p>
                    </div>
                    <div className="text-center sm:text-left">
                      <span className="font-medium text-gray-700">
                        Order Date:
                      </span>
                      <p className="text-gray-900 mt-1">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="text-center sm:text-left">
                      <span className="font-medium text-gray-700">
                        Payment Method:
                      </span>
                      <p className="text-gray-900 mt-1 capitalize">
                        {order.paymentMethod || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Customer Information */}
              <div>
                <div className="border-b border-gray-200 pb-4 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <FaUser className="mr-2 text-blue-500" />
                    Customer Information
                  </h2>
                </div>
                <div className="space-y-3">
                  <div>
                    <span className="text-sm font-medium text-gray-700">
                      Name:
                    </span>
                    <p className="text-gray-900">{order.user?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-700">
                      Email:
                    </span>
                    <p className="text-gray-900 break-words">
                      {order.user?.email || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-700">
                      Phone:
                    </span>
                    <p className="text-gray-900">
                      {order.shippingAddress?.phone || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div>
                <div className="border-b border-gray-200 pb-4 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <FaMapMarkerAlt className="mr-2 text-blue-500" />
                    Shipping Address
                  </h2>
                </div>
                {order.shippingAddress ? (
                  <div className="space-y-2">
                    <p className="text-gray-900">
                      {order.shippingAddress.street ||
                        order.shippingAddress.addressLine1}
                    </p>
                    {order.shippingAddress.addressLine2 && (
                      <p className="text-gray-900">
                        {order.shippingAddress.addressLine2}
                      </p>
                    )}
                    <p className="text-gray-900">
                      {order.shippingAddress.city},{' '}
                      {order.shippingAddress.state}{' '}
                      {order.shippingAddress.zipCode ||
                        order.shippingAddress.postalCode}
                    </p>
                    <p className="text-gray-900">
                      {order.shippingAddress.country}
                    </p>
                  </div>
                ) : (
                  <p className="text-gray-500 italic">
                    No shipping address provided
                  </p>
                )}
              </div>

              {/* Order Items */}
              <div className="lg:col-span-2">
                <div className="border-b border-gray-200 pb-4 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <FaBox className="mr-2 text-blue-500" />
                    Order Items ({order.items?.length || 0})
                  </h2>
                </div>
                <div className="space-y-4">
                  {order.items && order.items.length > 0 ? (
                    order.items.map((item, index) => (
                      <div
                        key={index}
                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-start sm:items-center space-x-4 flex-1 mb-3 sm:mb-0">
                          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            {item.product?.mainImage ? (
                              <img
                                src={`${IMG_URL}${item.product.mainImage.url}`}
                                alt={item.product.title}
                                className="w-full h-full object-cover rounded-lg"
                                onError={(e) => {
                                  e.target.src = '/placeholder-image.jpg';
                                }}
                              />
                            ) : (
                              <FaBox className="text-gray-400 text-xl" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-medium text-gray-900 truncate">
                              {item.product?.title || 'Product'}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                              Quantity: {item.quantity}
                            </p>
                          </div>
                        </div>
                        <div className="text-right w-full sm:w-auto">
                          <p className="text-lg font-semibold text-gray-900">
                            {formatCurrency(
                              (item.price || item.product?.price || 0) *
                                item.quantity
                            )}
                          </p>
                          <p className="text-sm text-gray-500">
                            {formatCurrency(
                              item.price || item.product?.price || 0
                            )}{' '}
                            each
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-8">
                      No items in this order
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="border-t border-gray-200 mt-8 pt-6">
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">
                <Link
                  to="/admin/orders"
                  className="inline-flex items-center justify-center px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <FaTimes className="mr-2" />
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <FaSave className="mr-2" />
                  {submitting ? 'Updating...' : 'Update Order'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditOrder;
