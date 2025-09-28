import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { toast } from 'react-toastify';
import {
  FaBox,
  FaArrowLeft,
  FaUser,
  FaMapMarkerAlt,
  FaCreditCard,
  FaShoppingCart,
  FaMoneyBillWave,
  FaCalendarAlt,
  FaTruck,
  FaCheckCircle,
  FaTimesCircle,
  FaPrint,
} from 'react-icons/fa';
import { orderAPI } from '../../service/api';

const ViewOrder = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const orderData = await orderAPI.getOrderById(id);
      setOrder(orderData);
    } catch (error) {
      console.error('Failed to load order:', error);
      toast.error('Failed to load order details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      refunded: 'bg-gray-100 text-gray-800',
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-sm font-medium ${
          statusClasses[status] || 'bg-gray-100 text-gray-800'
        }`}
      >
        {status?.charAt(0).toUpperCase() + status?.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString) => {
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

  const getOrderNumber = (orderId) => {
    return orderId ? orderId.slice(-6).toUpperCase() : 'N/A';
  };

  const handlePrint = () => {
    window.print();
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
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="text-center py-12">
          <FaBox className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            Order not found
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            The order you're looking for doesn't exist.
          </p>
          <div className="mt-6">
            <Link
              to="/admin/orders"
              className="inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              <FaArrowLeft className="mr-2" />
              Back to Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <div>
          <Link
            to="/admin/orders"
            className="inline-flex items-center text-blue-500 hover:text-blue-700 mb-2"
          >
            <FaArrowLeft className="mr-2" />
            Back to Orders
          </Link>
          <h2 className="text-2xl font-bold text-gray-800">Order Details</h2>
          <p className="text-sm text-gray-500">
            Order #{getOrderNumber(order._id)}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center"
          >
            <FaPrint className="mr-2" />
            Print
          </button>
          <Link
            to={`/admin/orders/edit/${order._id}`}
            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center"
          >
            <FaCheckCircle className="mr-2" />
            Update Status
          </Link>
        </div>
      </div>

      {/* Order Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Order Status Card */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-medium text-gray-800 mb-4">
            Order Status
          </h3>
          <div className="mb-4">{getStatusBadge(order.status)}</div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Order Date:</span>
              <span className="font-medium">{formatDate(order.createdAt)}</span>
            </div>
            {order.updatedAt !== order.createdAt && (
              <div className="flex justify-between">
                <span className="text-gray-600">Last Updated:</span>
                <span className="font-medium">
                  {formatDate(order.updatedAt)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Customer Card */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
            <FaUser className="mr-2" />
            Customer Information
          </h3>
          <div className="space-y-2">
            <div>
              <p className="font-medium">{order.user?.name || 'Customer'}</p>
              <p className="text-gray-600">{order.user?.email || 'No email'}</p>
            </div>
            {order.user?.phone && (
              <div>
                <p className="text-gray-600">{order.user.phone}</p>
              </div>
            )}
          </div>
        </div>

        {/* Payment Card */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
            <FaCreditCard className="mr-2" />
            Payment Information
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Method:</span>
              <span className="font-medium">
                {order.paymentMethod || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Status:</span>
              <span className="font-medium">
                {order.paymentStatus === 'paid' ? (
                  <span className="text-green-600 flex items-center">
                    <FaCheckCircle className="mr-1" /> Paid
                  </span>
                ) : (
                  <span className="text-red-600 flex items-center">
                    <FaTimesCircle className="mr-1" /> Pending
                  </span>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Shipping Address and Order Items */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Shipping Address */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
              <FaMapMarkerAlt className="mr-2" />
              Shipping Address
            </h3>
            {order.shippingAddress ? (
              <div className="text-gray-600">
                <p className="font-medium">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 && (
                  <p>{order.shippingAddress.addressLine2}</p>
                )}
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                  {order.shippingAddress.postalCode}
                </p>
                <p>{order.shippingAddress.country}</p>
                {order.shippingAddress.phone && (
                  <p className="mt-2">Phone: {order.shippingAddress.phone}</p>
                )}
              </div>
            ) : (
              <p className="text-gray-500">No shipping address provided</p>
            )}
          </div>

          {/* Order Totals */}
          <div className="bg-white rounded-xl shadow-md p-6 mt-6">
            <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
              <FaMoneyBillWave className="mr-2" />
              Order Summary
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
              {order.discountTotal > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount:</span>
                  <span>-{formatCurrency(order.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping:</span>
                <span>
                  {order.shippingCost
                    ? formatCurrency(order.shippingCost)
                    : 'Free'}
                </span>
              </div>
              {order.taxAmount > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax:</span>
                  <span>{formatCurrency(order.taxAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-200 pt-2 mt-2 font-bold text-lg">
                <span>Total:</span>
                <span>{formatCurrency(order.grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
              <FaShoppingCart className="mr-2" />
              Order Items ({order.items?.length || 0})
            </h3>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {order.items?.map((item, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {item.product?.title || 'Product not available'}
                            </div>
                            {item.variant && (
                              <div className="text-sm text-gray-500">
                                Variant: {item.variant}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatCurrency(item.price || item.product?.price || 0)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.quantity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatCurrency(
                          (item.price || item.product?.price || 0) *
                            item.quantity
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tracking History */}
          {order.trackingHistory && order.trackingHistory.length > 0 && (
            <div className="bg-white rounded-xl shadow-md p-6 mt-6">
              <h3 className="text-lg font-medium text-gray-800 mb-4 flex items-center">
                <FaTruck className="mr-2" />
                Order History
              </h3>
              <div className="space-y-4">
                {order.trackingHistory.map((tracking, index) => (
                  <div key={index} className="flex">
                    <div className="flex flex-col items-center mr-4">
                      <div className="rounded-full bg-blue-100 p-2">
                        <FaCalendarAlt className="text-blue-500" />
                      </div>
                      {index < order.trackingHistory.length - 1 && (
                        <div className="w-0.5 h-16 bg-gray-200 mt-2"></div>
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <p className="font-medium text-gray-900">
                        {tracking.status}
                      </p>
                      <p className="text-sm text-gray-500">
                        {tracking.location}
                      </p>
                      <p className="text-xs text-gray-400">
                        {formatDate(tracking.timestamp || order.updatedAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewOrder;
