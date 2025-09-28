import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import {
  FaUser,
  FaShoppingBag,
  FaHeart,
  FaBars,
  FaTimes,
  FaSignOutAlt,
  FaHistory,
} from 'react-icons/fa';

import { toast } from 'react-toastify';
import { AuthService } from '../service/api';

const UserLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    if (sidebarOpen) {
      setSidebarOpen(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      // Call logout API
      await AuthService.logout();

      // Clear local storage
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      // Show success message
      toast.success('Logged out successfully!');

      // Redirect to login page
      navigate('/my-account');
    } catch (error) {
      console.error('Logout error:', error);

      // Even if API call fails, clear local storage and redirect
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      toast.info('You have been logged out');
      navigate('/my-account');
    } finally {
      setLoggingOut(false);
    }
  };

  const confirmLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      handleLogout();
    }
  };

  const navItems = [
    {
      to: '/profile',
      end: true,
      icon: <FaUser className="w-4 h-4" />,
      label: 'Profile',
    },
    {
      to: '/profile/orders',
      icon: <FaShoppingBag className="w-4 h-4" />,
      label: 'Orders',
    },
    {
      to: '/profile/wishlist',
      icon: <FaHeart className="w-4 h-4" />,
      label: 'Wishlist',
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-900 bg-opacity-50 z-20 lg:hidden"
          onClick={closeSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 flex flex-col transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl font-bold text-gray-900">My Account</h1>
              <p className="text-sm text-gray-600 mt-1">Manage your profile</p>
            </div>
            <button
              className="lg:hidden text-gray-500 hover:text-gray-700 p-1"
              onClick={toggleSidebar}
            >
              <FaTimes className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 font-medium ${
                      isActive
                        ? 'bg-yellow-50 text-yellow-700 border-l-4 border-yellow-500'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`
                  }
                  onClick={closeSidebar}
                >
                  <span
                    className={`${
                      navItems.some(
                        (nav) => nav.to === item.to && nav.end === item.end
                      )
                        ? 'text-yellow-600'
                        : 'text-gray-500'
                    }`}
                  >
                    {item.icon}
                  </span>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            © {new Date().getFullYear()} Your Store. All rights reserved.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="flex items-center justify-between p-4 lg:p-6">
            <div className="flex items-center">
              <button
                className="lg:hidden mr-4 text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100"
                onClick={toggleSidebar}
              >
                <FaBars className="w-5 h-5" />
              </button>
              <h1 className="text-xl lg:text-2xl font-bold text-gray-900">
                Account Dashboard
              </h1>
            </div>

            {/* Desktop Logout Button */}
            <div className="hidden lg:block">
              <button
                onClick={confirmLogout}
                disabled={loggingOut}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 hover:border-red-300 transition-colors duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaSignOutAlt className="w-4 h-4" />
                {loggingOut ? 'Logging out...' : 'Logout'}
              </button>
            </div>

            {/* Mobile Logout Button */}
            <div className="lg:hidden">
              <button
                onClick={confirmLogout}
                disabled={loggingOut}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200 disabled:opacity-50"
                title="Logout"
              >
                <FaSignOutAlt className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 min-h-[calc(100vh-200px)]">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserLayout;
