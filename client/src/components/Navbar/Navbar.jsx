import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { FiMenu, FiX, FiGrid } from 'react-icons/fi';
import TopBar from './Topbar';
import InfoBar from './InfoBar';
import { categoryAPI } from '../../service/api';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await categoryAPI.getCategories();

        // Transform API data to match our component structure
        const transformedCategories = response.categories
          .filter((category) => category.isActive)
          .map((category) => ({
            id: category._id,
            title: category.name,
            slug: category.slug,
            path: `/category/${category.slug}`,
            subCategories: category.subCategories
              ? category.subCategories
                  .filter((sub) => sub.isActive)
                  .map((sub) => ({
                    id: sub._id || `sub-${category._id}-${sub.slug}`,
                    title: sub.name,
                    slug: sub.slug,
                    path: `/category/${category.slug}/${sub.slug}`,
                  }))
              : [],
          }));

        setCategories(transformedCategories);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError('Failed to load categories');
        // Fallback to default items if API fails
        setCategories(getDefaultItems());
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Default fallback items
  const getDefaultItems = () => [
    {
      id: '1',
      title: 'Treadmills',
      path: '/category/treadmills',
      subCategories: [],
    },
    {
      id: '2',
      title: 'Ellipticals',
      path: '/category/ellipticals',
      subCategories: [],
    },
    {
      id: '3',
      title: 'Exercise Bikes',
      path: '/category/exercise-bikes',
      subCategories: [],
    },
    {
      id: '4',
      title: 'Rowing Machines',
      path: '/category/rowing-machines',
      subCategories: [],
    },
    {
      id: '5',
      title: 'Recumbent Bikes',
      path: '/category/recumbent-bikes',
      subCategories: [],
    },
  ];

  // Add "All Products" category at the beginning
  const allProductsCategory = {
    id: 'all-products',
    title: 'All Products',
    path: '/products',
    icon: <FiGrid className="inline mr-1" size={14} />,
    isAllProducts: true,
    subCategories: [],
  };

  const navItems = [allProductsCategory, ...categories];

  // Flatten categories and subcategories for mobile view
  const getAllNavItems = () => {
    const allItems = [];

    navItems.forEach((category) => {
      // Add main category
      allItems.push({
        ...category,
        isCategory: true,
      });

      // Add subcategories if they exist
      if (category.subCategories && category.subCategories.length > 0) {
        category.subCategories.forEach((subCategory) => {
          allItems.push({
            ...subCategory,
            isSubCategory: true,
            parentCategory: category.title,
          });
        });
      }
    });

    return allItems;
  };

  if (loading) {
    return (
      <>
        <InfoBar />
        <TopBar />
        <nav className="bg-white shadow-sm relative border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4">
            <div className="hidden md:flex justify-center gap-6 items-center py-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item} className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                </div>
              ))}
            </div>
            <div className="md:hidden py-4">
              <div className="h-4 bg-gray-200 rounded w-32"></div>
            </div>
          </div>
        </nav>
      </>
    );
  }

  return (
    <>
      <InfoBar />
      <TopBar />
      <nav className="bg-white shadow-sm relative border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          {/* Desktop Menu - Dynamic Categories with All Products */}
          <div className="hidden md:flex justify-center gap-6 items-center py-4">
            {navItems.map((category) => (
              <div key={category.id} className="relative group">
                {/* Main Category Link */}
                <Link
                  to={category.path}
                  className={`text-gray-700 hover:text-gray-900 transition-all duration-300 font-medium text-sm uppercase tracking-wide relative py-2 flex items-center ${
                    category.isAllProducts
                      ? 'text-yellow-900 hover:text-yellow-700'
                      : ''
                  }`}
                >
                  {category.icon && category.icon}
                  {category.title}

                  {/* Hover indicator - Different color for All Products */}
                  <div
                    className={`absolute -bottom-1 left-0 w-0 h-0.5 group-hover:w-full transition-all duration-300 ${
                      category.isAllProducts ? 'bg-yellow-500' : 'bg-yellow-400'
                    }`}
                  ></div>
                </Link>

                {/* Dropdown for Subcategories (not for All Products) */}
                {!category.isAllProducts &&
                  category.subCategories.length > 0 && (
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-56 bg-white shadow-lg rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 border border-gray-200">
                      <div className="py-2">
                        {category.subCategories.map((subCategory) => (
                          <Link
                            key={subCategory.id}
                            to={subCategory.path}
                            className="block px-4 py-3 text-gray-700 hover:bg-yellow-50 hover:text-yellow-700 transition-colors border-b border-gray-100 last:border-b-0"
                          >
                            <span className="text-sm">{subCategory.title}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden py-4 flex items-center text-gray-800 w-full justify-between border-b border-gray-100"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <div className="flex items-center">
              {isMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
              <span className="ml-3 font-medium text-gray-700">
                Browse Categories ({navItems.length})
              </span>
            </div>
            <span className="text-xs text-yellow-700 bg-yellow-100 px-2 py-1 rounded-full">
              {isMenuOpen ? 'Close' : 'Menu'}
            </span>
          </button>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="md:hidden bg-white py-2 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-1 gap-0">
                {getAllNavItems().map((item) => (
                  <Link
                    key={item.id}
                    to={item.path}
                    className={`block px-6 py-3 text-gray-700 hover:bg-yellow-50 hover:text-yellow-700 transition-colors border-b border-gray-100 last:border-b-0 ${
                      item.isSubCategory
                        ? 'pl-10 bg-gray-50 text-sm'
                        : item.isAllProducts
                        ? 'bg-yellow-50 font-semibold text-yellow-700 border-b-2 border-yellow-200'
                        : 'font-medium'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        {item.icon && <span className="mr-2">{item.icon}</span>}
                        <div>
                          <span className="block">{item.title}</span>
                          {item.isSubCategory && (
                            <span className="text-xs text-gray-500 block mt-1">
                              {item.parentCategory}
                            </span>
                          )}
                        </div>
                      </div>
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 5l7 7-7 7"
                        ></path>
                      </svg>
                    </div>
                  </Link>
                ))}
              </div>

              {error && (
                <div className="px-6 py-3 text-sm text-red-600 bg-red-50 border-t border-red-100">
                  {error}
                </div>
              )}
            </div>
          )}
        </div>
      </nav>
    </>
  );
};

export default Navbar;
