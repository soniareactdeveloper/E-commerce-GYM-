import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { toast } from 'react-toastify';
import {
  FaBox,
  FaSearch,
  FaSync,
  FaEdit,
  FaEye,
  FaFilter,
  FaTimes,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaUser,
  FaShoppingCart,
} from 'react-icons/fa';
import { orderAPI } from '../../service/api';

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const ordersData = await orderAPI.getAllOrders();
      setOrders(ordersData);
    } catch (error) {
      console.error('Failed to load orders:', error);
      toast.error('Failed to load orders. Please try again.');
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
        className={`px-2 py-1 rounded-full text-xs font-medium ${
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
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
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

  const getOrderNumber = (order) => {
    return (
      order.orderId ||
      `ORD${order._id ? order._id.slice(-6).toUpperCase() : 'N/A'}`
    );
  };

  const filteredOrders = orders.filter((order) => {
    const orderNumber = getOrderNumber(order);
    const matchesSearch =
      orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.orderId &&
        order.orderId.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      statusFilter === 'all' || order.status === statusFilter;

    const matchesDate =
      dateFilter === 'all' ||
      (dateFilter === 'today' &&
        new Date(order.createdAt).toDateString() ===
          new Date().toDateString()) ||
      (dateFilter === 'week' &&
        new Date(order.createdAt) >
          new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) ||
      (dateFilter === 'month' &&
        new Date(order.createdAt) >
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));

    return matchesSearch && matchesStatus && matchesDate;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-3">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
          Manage Orders
        </h2>
        <button
          onClick={fetchOrders}
          className="px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center justify-center transition-colors duration-200 text-sm sm:text-base"
        >
          <FaSync className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
          Refresh Orders
        </button>
      </div>

      {/* Mobile Filter Toggle */}
      <div className="sm:hidden mb-3">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="w-full px-3 py-2 bg-gray-100 text-gray-700 rounded-lg flex items-center justify-center text-sm"
        >
          <FaFilter className="w-3 h-3 mr-2" />
          {showFilters ? 'Hide Filters' : 'Show Filters'}
        </button>
      </div>

      {/* Filters and Search */}
      <div
        className={`bg-white rounded-xl shadow-md p-3 sm:p-4 mb-4 sm:mb-6 ${
          showFilters ? 'block' : 'hidden sm:block'
        }`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search Orders
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by order ID, customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 sm:pl-10 pr-8 sm:pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <FaTimes className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 hover:text-gray-600" />
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Date
            </label>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-8 sm:py-12">
            <FaBox className="mx-auto h-8 w-8 sm:h-12 sm:w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No orders found
            </h3>
            <p className="mt-1 text-sm text-gray-500 px-4">
              {searchTerm || statusFilter !== 'all' || dateFilter !== 'all'
                ? "Try adjusting your search or filters to find what you're looking for."
                : 'No orders have been placed yet.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {/* Mobile Card View */}
            <div className="sm:hidden">
              {filteredOrders.map((order) => (
                <div key={order._id} className="p-3 border-b border-gray-200">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900 mb-1">
                        Order #{getOrderNumber(order)}
                      </h3>
                      <div className="flex items-center text-xs text-gray-500 space-x-2">
                        <FaCalendarAlt className="w-3 h-3" />
                        <span>{formatDate(order.createdAt)}</span>
                        <span>•</span>
                        <span>{formatTime(order.createdAt)}</span>
                      </div>
                    </div>
                    <div className="ml-2">{getStatusBadge(order.status)}</div>
                  </div>

                  <div className="space-y-1.5 mt-2">
                    <div className="flex items-center text-xs text-gray-600">
                      <FaUser className="w-3 h-3 mr-1.5 flex-shrink-0" />
                      <span className="truncate">
                        {order.user?.name || 'Customer'}
                      </span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <FaShoppingCart className="w-3 h-3 mr-1.5 flex-shrink-0" />
                      <span>{order.items?.length || 0} items</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <FaMoneyBillWave className="w-3 h-3 mr-1.5 flex-shrink-0" />
                      <span className="font-medium">
                        {formatCurrency(order.grandTotal || order.total || 0)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex space-x-3 pt-2 border-t border-gray-100">
                    <Link
                      to={`/admin/orders/${order._id}`}
                      className="text-blue-600 hover:text-blue-900 text-xs flex items-center flex-1 justify-center py-1 bg-blue-50 rounded"
                    >
                      <FaEye className="mr-1" />
                      View
                    </Link>
                    <Link
                      to={`/admin/orders/edit/${order._id}`}
                      className="text-yellow-600 hover:text-yellow-900 text-xs flex items-center flex-1 justify-center py-1 bg-yellow-50 rounded"
                    >
                      <FaEdit className="mr-1" />
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <table className="min-w-full divide-y divide-gray-200 hidden sm:table">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Order ID
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Date & Time
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Customer
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Items
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Total
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Payment
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Status
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        #{getOrderNumber(order)}
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDate(order.createdAt)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatTime(order.createdAt)}
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      <div className="text-sm text-gray-900 whitespace-nowrap">
                        {order.user?.name || 'Customer'}
                      </div>
                      <div className="text-xs text-gray-500 truncate max-w-[120px]">
                        {order.user?.email || 'No email'}
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order.items?.length || 0} items
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {formatCurrency(order.grandTotal || order.total || 0)}
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {order.paymentMethod || 'N/A'}
                      </span>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <Link
                          to={`/admin/orders/${order._id}`}
                          className="text-blue-600 hover:text-blue-900 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
                          title="View Details"
                        >
                          <FaEye className="inline w-3 h-3" />
                        </Link>
                        <Link
                          to={`/admin/orders/edit/${order._id}`}
                          className="text-yellow-600 hover:text-yellow-900 px-2 py-1 rounded hover:bg-yellow-50 transition-colors"
                          title="Edit Order"
                        >
                          <FaEdit className="inline w-3 h-3" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Orders Count */}
      <div className="mt-3 text-xs sm:text-sm text-gray-500 text-center sm:text-left">
        Showing {filteredOrders.length} of {orders.length} orders
      </div>
    </div>
  );
};

export default ManageOrders;
