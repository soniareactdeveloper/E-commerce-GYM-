import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router';
import {
  FaBoxOpen,
  FaDollarSign,
  FaExclamationCircle,
  FaClock,
  FaStar,
  FaSearch,
  FaPlus,
  FaLayerGroup,
  FaCheckCircle,
  FaUsers,
  FaShoppingCart,
  FaChartLine,
  FaSync,
} from 'react-icons/fa';
import { productAPI, adminAPI, orderAPI } from '../../service/api';

const Dashboard = () => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0,
    lowStockProducts: 0,
    outOfStock: 0,
    pendingOrders: 0,
    monthlyRevenue: 0,
    revenueChange: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshLoading, setRefreshLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [timeRange, setTimeRange] = useState('today');

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch all data in parallel
      const [productsResponse, adminStatsResponse, ordersResponse] =
        await Promise.all([
          productAPI.getProducts(),
          adminAPI.getStats(),
          orderAPI.getAllOrders(),
        ]);

      const productsData = productsResponse.products || [];
      const ordersData = ordersResponse || [];

      setProducts(productsData);
      setOrders(ordersData);

      // Calculate enhanced statistics
      const totalProducts = productsData.length;
      const totalOrders = ordersData.length;
      const totalUsers = adminStatsResponse.users || 0;

      const lowStockProducts = productsData.filter(
        (p) => p.stock > 0 && p.stock <= 10
      ).length;
      const outOfStock = productsData.filter((p) => p.stock === 0).length;
      const pendingOrders = ordersData.filter(
        (o) => o.status === 'pending'
      ).length;

      const totalRevenue = ordersData.reduce(
        (sum, order) => sum + (order.grandTotal || 0),
        0
      );

      // Calculate monthly revenue and change
      const currentMonthRevenue = calculateMonthlyRevenue(
        ordersData,
        new Date()
      );
      const previousMonthRevenue = calculateMonthlyRevenue(
        ordersData,
        new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)
      );
      const revenueChange =
        previousMonthRevenue > 0
          ? ((currentMonthRevenue - previousMonthRevenue) /
              previousMonthRevenue) *
            100
          : 0;

      setStats({
        totalProducts,
        totalOrders,
        totalUsers,
        totalRevenue,
        lowStockProducts,
        outOfStock,
        pendingOrders,
        monthlyRevenue: currentMonthRevenue,
        revenueChange,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshLoading(false);
    }
  };

  const calculateMonthlyRevenue = (orders, date) => {
    const month = date.getMonth();
    const year = date.getFullYear();
    return orders
      .filter((order) => {
        const orderDate = new Date(order.createdAt);
        return (
          orderDate.getMonth() === month && orderDate.getFullYear() === year
        );
      })
      .reduce((sum, order) => sum + (order.grandTotal || 0), 0);
  };

  const IMG_URL = import.meta.env.VITE_IMG_URL;

  const handleRefresh = async () => {
    setRefreshLoading(true);
    await fetchDashboardData();
  };

  // Memoized computed values for performance
  const { topSelling, lowStockAlerts } = useMemo(() => {
    const filtered = products.filter(
      (product) =>
        product.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const recent = [...products]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    const topSelling = [...products]
      .sort((a, b) => (b.sold || 0) - (a.sold || 0))
      .slice(0, 5);

    const lowStock = products
      .filter((p) => p.stock <= 10)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 4);

    return {
      filteredProducts: filtered,
      recentProducts: recent,
      topSelling,
      lowStockAlerts: lowStock,
    };
  }, [products, searchTerm]);

  const recentOrders = useMemo(
    () =>
      [...orders]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5),
    [orders]
  );

  const productStats = [
    {
      title: 'Total Products',
      value: stats.totalProducts,
      change: '+12.3%',
      icon: <FaBoxOpen className="text-xl" />,
      color: 'bg-[#101828] text-yellow-400',
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      change: '+8.7%',
      icon: <FaShoppingCart className="text-xl" />,
      color: 'bg-[#101828] text-green-400',
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      change: '+5.2%',
      icon: <FaUsers className="text-xl" />,
      color: 'bg-[#101828] text-purple-400',
    },
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toLocaleString()}`,
      change: `${
        stats.revenueChange >= 0 ? '+' : ''
      }${stats.revenueChange.toFixed(1)}%`,
      icon: <FaDollarSign className="text-xl" />,
      color: 'bg-[#101828] text-blue-400',
    },
    {
      title: 'Low Stock',
      value: stats.lowStockProducts,
      change: 'Need attention',
      icon: <FaExclamationCircle className="text-xl" />,
      color: 'bg-[#101828] text-amber-400',
    },
    {
      title: 'Pending Orders',
      value: stats.pendingOrders,
      change: 'Action required',
      icon: <FaClock className="text-xl" />,
      color: 'bg-[#101828] text-red-400',
    },
  ];

  const quickActions = [
    {
      title: 'Add New Product',
      description: 'Create a new product listing',
      icon: <FaPlus className="text-xl text-black" />,
      link: '/admin/products/new',
    },
    {
      title: 'Manage Orders',
      description: 'View and process orders',
      icon: <FaShoppingCart className="text-xl text-black" />,
      link: '/admin/orders',
    },
    {
      title: 'Manage Categories',
      description: 'Organize product categories',
      icon: <FaLayerGroup className="text-xl text-black" />,
      link: '/admin/categories',
    },
    {
      title: 'View Users',
      description: 'Manage customer accounts',
      icon: <FaChartLine className="text-xl text-black" />,
      link: '/admin/analytics',
    },
  ];

  const getStatusBadge = (stock, status) => {
    if (status) {
      const statusConfig = {
        pending: {
          color: 'bg-yellow-900 bg-opacity-20 text-yellow-400',
          text: 'Pending',
        },
        processing: {
          color: 'bg-blue-900 bg-opacity-20 text-blue-400',
          text: 'Processing',
        },
        shipped: {
          color: 'bg-purple-900 bg-opacity-20 text-purple-400',
          text: 'Shipped',
        },
        delivered: {
          color: 'bg-green-900 bg-opacity-20 text-green-400',
          text: 'Delivered',
        },
        cancelled: {
          color: 'bg-red-900 bg-opacity-20 text-red-400',
          text: 'Cancelled',
        },
      };
      const config = statusConfig[status] || statusConfig.pending;
      return (
        <span className={`px-2 py-1 text-xs rounded-full ${config.color}`}>
          {config.text}
        </span>
      );
    }

    if (stock === 0)
      return (
        <span className="px-2 py-1 bg-red-900 bg-opacity-20 text-red-400 text-xs rounded-full">
          Out of Stock
        </span>
      );
    if (stock <= 10)
      return (
        <span className="px-2 py-1 bg-amber-900 bg-opacity-20 text-amber-400 text-xs rounded-full">
          Low Stock
        </span>
      );
    return (
      <span className="px-2 py-1 bg-green-900 bg-opacity-20 text-green-400 text-xs rounded-full">
        In Stock
      </span>
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const renderStars = (rating) => {
    const stars = [];
    const ratingValue = rating || 4;
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <FaStar
          key={i}
          className={
            i <= Math.floor(ratingValue) ? 'text-yellow-400' : 'text-gray-600'
          }
          size={12}
        />
      );
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between p-4 sm:p-6 bg-gradient-to-r from-[#101828] to-[#1a243a] rounded-2xl text-white shadow-lg border border-[#1e2a40]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold mb-2">
            Product Dashboard
          </h1>
          <p className="opacity-80 text-sm sm:text-base">
            Manage your product inventory and performance
          </p>
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 bg-[#0d1421] border border-[#1e2a40] rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>

          <button
            onClick={handleRefresh}
            disabled={refreshLoading}
            className="px-3 py-2 bg-[#0d1421] border border-[#1e2a40] text-gray-300 rounded-lg hover:bg-[#131d30] disabled:opacity-50 flex items-center gap-2 text-sm"
          >
            <FaSync className={refreshLoading ? 'animate-spin' : ''} />
            Refresh
          </button>

          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full md:w-64 bg-[#0d1421] border border-[#1e2a40] rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-white text-sm"
            />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
        {productStats.map((stat, index) => (
          <div
            key={index}
            className="bg-gradient-to-br from-[#101828] to-[#1a243a] rounded-2xl p-4 sm:p-5 text-white shadow-lg border border-[#1e2a40]"
          >
            <div className="flex justify-between items-center">
              <div className="flex-1 min-w-0">
                <p className="text-gray-400 text-xs sm:text-sm truncate">
                  {stat.title}
                </p>
                <h3 className="text-xl sm:text-2xl font-bold mt-1 truncate">
                  {stat.value}
                </h3>
                <p
                  className={`text-xs sm:text-sm mt-1 truncate ${
                    stat.title === 'Low Stock' ||
                    stat.title === 'Pending Orders'
                      ? 'text-amber-400'
                      : 'text-green-400'
                  }`}
                >
                  {stat.change}
                </p>
              </div>
              <div
                className={`p-2 sm:p-3 rounded-xl ${stat.color} flex-shrink-0 ml-2`}
              >
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-b from-[#101828] to-[#131d30] rounded-2xl p-4 sm:p-6 shadow-lg border border-[#1e2a40]">
        <h2 className="text-lg font-semibold text-white mb-4 sm:mb-6">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {quickActions.map((action, index) => (
            <Link
              key={index}
              to={action.link}
              className="group p-3 sm:p-4 rounded-xl text-white text-center bg-gradient-to-r from-[#101828] to-[#1a243a] hover:from-[#1a243a] hover:to-[#101828] transition-all duration-200 border border-[#1e2a40] hover:border-yellow-500 hover:shadow-lg"
            >
              <div className="flex justify-center mb-2 sm:mb-3">
                <div className="p-2 bg-white bg-opacity-10 rounded-lg group-hover:bg-yellow-500 group-hover:bg-opacity-20 transition-colors">
                  {action.icon}
                </div>
              </div>
              <h3 className="font-semibold mb-1 text-sm sm:text-base">
                {action.title}
              </h3>
              <p className="text-xs sm:text-sm opacity-80 line-clamp-2">
                {action.description}
              </p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Orders & Top Selling */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
        {/* Recent Orders */}
        <div className="bg-gradient-to-b from-[#101828] to-[#131d30] rounded-2xl p-4 sm:p-6 shadow-lg border border-[#1e2a40]">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg font-semibold text-white">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="text-yellow-400 text-xs sm:text-sm font-medium hover:text-yellow-300 transition-colors"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3 sm:space-y-4">
            {recentOrders.map((order) => (
              <div
                key={order._id}
                className="flex items-center justify-between p-3 border border-[#1e2a40] rounded-lg hover:bg-[#131d30] transition-colors"
              >
                <div className="flex items-center min-w-0 flex-1">
                  <div className="bg-blue-900 bg-opacity-20 p-2 rounded-lg">
                    <FaShoppingCart className="text-blue-400" />
                  </div>
                  <div className="ml-3 min-w-0 flex-1">
                    <h4 className="font-medium text-white text-sm truncate">
                      Order #{order._id?.slice(-8)}
                    </h4>
                    <p className="text-xs text-gray-400 truncate">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="ml-2 text-right flex-shrink-0">
                  <div className="font-semibold text-white text-sm sm:text-base">
                    {formatCurrency(order.grandTotal)}
                  </div>
                  <div className="mt-1">
                    {getStatusBadge(null, order.status)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="bg-gradient-to-b from-[#101828] to-[#131d30] rounded-2xl p-4 sm:p-6 shadow-lg border border-[#1e2a40]">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg font-semibold text-white">
              Top Selling Products
            </h2>
            <Link
              to="/admin/products?sort=sold"
              className="text-yellow-400 text-xs sm:text-sm font-medium hover:text-yellow-300 transition-colors"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3 sm:space-y-4">
            {topSelling.map((product) => (
              <div
                key={product._id}
                className="flex items-center justify-between p-3 border border-[#1e2a40] rounded-lg hover:bg-[#131d30] transition-colors"
              >
                <div className="flex items-center min-w-0 flex-1">
                  <img
                    src={
                      product.mainImage?.url
                        ? `${IMG_URL}${product.mainImage.url}`
                        : '/placeholder-image.jpg'
                    }
                    alt={product.title}
                    className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-lg border border-[#1e2a40] flex-shrink-0"
                    onError={(e) => {
                      e.target.src = '/placeholder-image.jpg';
                    }}
                  />
                  <div className="ml-3 min-w-0 flex-1">
                    <h4 className="font-medium text-white text-sm truncate">
                      {product.title}
                    </h4>
                    <div className="flex items-center mt-1">
                      <div className="flex">{renderStars(product.rating)}</div>
                      <span className="text-xs text-gray-400 ml-2">
                        ({product.sold || 0} sold)
                      </span>
                    </div>
                  </div>
                </div>
                <div className="ml-2 text-right flex-shrink-0">
                  <div className="font-semibold text-white text-sm sm:text-base">
                    {formatCurrency(product.price)}
                  </div>
                  <div className="text-xs text-green-400 mt-1">
                    +{Math.floor((product.sold || 0) / 10)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stock Alerts & Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Stock Alerts */}
        <div className="bg-gradient-to-b from-[#101828] to-[#131d30] rounded-2xl p-4 sm:p-6 shadow-lg border border-[#1e2a40]">
          <h2 className="text-lg font-semibold text-white mb-4 sm:mb-6">
            Stock Alerts
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {lowStockAlerts.map((product) => (
              <div
                key={product._id}
                className="flex items-center justify-between p-3 sm:p-4 border border-amber-700 rounded-lg bg-amber-900 bg-opacity-20"
              >
                <div className="flex items-center min-w-0 flex-1">
                  <img
                    src={product.mainImage?.url || '/placeholder-image.jpg'}
                    alt={product.title}
                    className="w-8 h-8 sm:w-10 sm:h-10 object-cover rounded-lg border border-amber-700 flex-shrink-0"
                    onError={(e) => {
                      e.target.src = '/placeholder-image.jpg';
                    }}
                  />
                  <div className="ml-3 min-w-0 flex-1">
                    <h4 className="font-medium text-amber-300 text-sm truncate">
                      {product.title}
                    </h4>
                    <p className="text-xs text-amber-400">
                      Only {product.stock} left
                    </p>
                  </div>
                </div>
                <Link
                  to={`/admin/products/edit/${product._id}`}
                  className="px-2 py-1 sm:px-3 sm:py-1 bg-amber-700 text-white text-xs sm:text-sm rounded-lg hover:bg-amber-600 transition-colors whitespace-nowrap flex-shrink-0 ml-2"
                >
                  Restock
                </Link>
              </div>
            ))}
          </div>
          {lowStockAlerts.length === 0 && (
            <div className="text-center py-6 sm:py-8 text-gray-400">
              <FaCheckCircle className="mx-auto text-xl sm:text-2xl text-green-400 mb-2" />
              <p className="text-sm sm:text-base">
                All products are well stocked!
              </p>
            </div>
          )}
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-gradient-to-b from-[#101828] to-[#131d30] rounded-2xl p-4 sm:p-6 shadow-lg border border-[#1e2a40]">
            <h3 className="font-semibold text-white text-sm sm:text-base mb-2 sm:mb-4">
              Monthly Revenue
            </h3>
            <div className="text-xl sm:text-2xl font-bold text-blue-400 mb-1 sm:mb-2">
              {formatCurrency(stats.monthlyRevenue)}
            </div>
            <p
              className={`text-xs sm:text-sm ${
                stats.revenueChange >= 0 ? 'text-green-400' : 'text-red-400'
              }`}
            >
              {stats.revenueChange >= 0 ? '↑' : '↓'}{' '}
              {Math.abs(stats.revenueChange).toFixed(1)}% from last month
            </p>
          </div>

          <div className="bg-gradient-to-b from-[#101828] to-[#131d30] rounded-2xl p-4 sm:p-6 shadow-lg border border-[#1e2a40]">
            <h3 className="font-semibold text-white text-sm sm:text-base mb-2 sm:mb-4">
              Inventory Value
            </h3>
            <div className="text-xl sm:text-2xl font-bold text-green-400 mb-1 sm:mb-2">
              {formatCurrency(
                products.reduce((sum, p) => sum + p.price * (p.stock || 0), 0)
              )}
            </div>
            <p className="text-xs sm:text-sm text-gray-400">
              {products.length} products
            </p>
          </div>

          <div className="bg-gradient-to-b from-[#101828] to-[#131d30] rounded-2xl p-4 sm:p-6 shadow-lg border border-[#1e2a40]">
            <h3 className="font-semibold text-white text-sm sm:text-base mb-2 sm:mb-4">
              Avg. Product Rating
            </h3>
            <div className="text-xl sm:text-2xl font-bold text-purple-400 mb-1 sm:mb-2">
              {products.length > 0
                ? (
                    products.reduce((sum, p) => sum + (p.rating || 0), 0) /
                    products.length
                  ).toFixed(1)
                : '0.0'}
            </div>
            <p className="text-xs sm:text-sm text-gray-400">
              Based on customer reviews
            </p>
          </div>

          <div className="bg-gradient-to-b from-[#101828] to-[#131d30] rounded-2xl p-4 sm:p-6 shadow-lg border border-[#1e2a40]">
            <h3 className="font-semibold text-white text-sm sm:text-base mb-2 sm:mb-4">
              Conversion Rate
            </h3>
            <div className="text-xl sm:text-2xl font-bold text-yellow-400 mb-1 sm:mb-2">
              {stats.totalUsers > 0
                ? ((stats.totalOrders / stats.totalUsers) * 100).toFixed(1)
                : '0'}
              %
            </div>
            <p className="text-xs sm:text-sm text-gray-400">Orders per user</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
