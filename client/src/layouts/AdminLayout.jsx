import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import {
  FaTachometerAlt,
  FaBox,
  FaUsers,
  FaClipboardList,
  FaTags,
  FaBars,
  FaTimes,
} from 'react-icons/fa';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    if (sidebarOpen) {
      setSidebarOpen(false);
    }
  };

  const navItems = [
    { to: '/admin', end: true, icon: <FaTachometerAlt />, label: 'Dashboard' },
    { to: '/admin/products', icon: <FaBox />, label: 'Products' },
    { to: '/admin/orders', icon: <FaClipboardList />, label: 'Orders' },
    { to: '/admin/users', icon: <FaUsers />, label: 'Users' },
    { to: '/admin/categories', icon: <FaTags />, label: 'Categories' },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-900 bg-opacity-50 z-20 lg:hidden"
          onClick={closeSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-gray-900 text-white flex flex-col transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 text-2xl font-bold text-yellow-400 flex justify-between items-center">
          <span>Admin Panel</span>
          <button className="lg:hidden text-white" onClick={toggleSidebar}>
            <FaTimes />
          </button>
        </div>
        <nav className="flex-1">
          <ul className="space-y-2 px-4">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-700 ${
                      isActive ? 'bg-gray-700 text-yellow-400' : ''
                    }`
                  }
                  onClick={closeSidebar}
                >
                  {item.icon} {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="p-4 text-sm text-gray-400 border-t border-gray-700">
          © {new Date().getFullYear()} Admin
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-6">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button
              className="lg:hidden mr-4 text-gray-700"
              onClick={toggleSidebar}
            >
              <FaBars />
            </button>
            <h1 className="text-xl lg:text-2xl font-semibold text-gray-800">
              Admin Dashboard
            </h1>
          </div>
          <button className="px-3 py-2 lg:px-4 lg:py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 text-sm lg:text-base">
            Logout
          </button>
        </header>
        <div className="bg-white p-4 lg:p-6 rounded-xl shadow-md">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
