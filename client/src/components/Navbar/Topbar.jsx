import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchCart } from '../../store/slices/cartSlice';
import {
  FiSearch,
  FiUser,
  FiHeart,
  FiShoppingCart,
  FiBarChart2,
} from 'react-icons/fi';
import { Link } from 'react-router';
import CartDrawer from '../../pages/Product/CartDrawer';
import { fetchWishlist } from '../../store/slices/wishListSlice';

const TopBar = () => {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const compare = useSelector((state) => state.compare);
  const compareCount = Array.isArray(compare.items) ? compare.items.length : 0;

  // Get wishlist from Redux store
  const wishlist = useSelector((state) => state.wishlist);
  const cart = useSelector((state) => state.cart);

  // Safely get cart items with array fallback
  const cartItems = Array.isArray(cart.items) ? cart.items : [];
  const cartItemCount = cartItems.length;

  useEffect(() => {
    dispatch(fetchCart());
    dispatch(fetchWishlist());
  }, [dispatch]);

  useEffect(() => {
    if (isCartOpen) {
      dispatch(fetchCart());
    }
  }, [isCartOpen, dispatch]);

  // Set up interval to periodically refresh cart and wishlist
  useEffect(() => {
    const interval = setInterval(() => {
      dispatch(fetchCart());
      dispatch(fetchWishlist());
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      console.log(`Searching for: ${searchQuery}`);
    }
  };

  return (
    <div className="bg-white text-gray-800 py-4 px-6 shadow-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-around items-center gap-4">
        {/* Logo */}
        <Link
          to="/"
          className="text-2xl font-bold text-gray-900 mb-2 md:mb-0 flex items-center"
        >
          <span className="bg-yellow-300 text-black rounded-lg px-2 py-1 mr-2">
            B
          </span>
          Best Gym Equipment
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="w-full md:w-2/5">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for products, brands, and more..."
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition-all"
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-yellow-600 transition-colors"
            >
              <FiSearch size={20} />
            </button>
          </div>
        </form>

        {/* User Actions */}
        <div className="flex items-center space-x-6">
          {/* Compare */}
          {/* Compare with Count */}
          <Link
            to="/compare"
            className="text-gray-600 hover:text-yellow-600 flex flex-col items-center transition-colors group relative"
          >
            <div className="bg-gray-100 p-2 rounded-full hover:bg-yellow-50 transition-colors relative">
              <FiBarChart2 size={20} />
              {compareCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-yellow-500 text-white text-xs font-medium rounded-full h-5 w-5 flex items-center justify-center">
                  {compareCount > 9 ? '9+' : compareCount}
                </span>
              )}
            </div>
            <span className="text-xs mt-1 hidden sm:block">Compare</span>
            <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
              {compareCount === 0
                ? 'No items in compare'
                : `${compareCount} product${
                    compareCount !== 1 ? 's' : ''
                  } in compare`}
            </div>
          </Link>

          {/* Wishlist with Count */}
          <Link
            to="/wishlist"
            className="text-gray-600 hover:text-yellow-600 flex flex-col items-center transition-colors group relative"
          >
            <div className="bg-gray-100 p-2 rounded-full hover:bg-yellow-50 transition-colors relative">
              <FiHeart size={20} />
              {wishlist.count > 0 && (
                <span className="absolute -top-2 -right-2 bg-yellow-500 text-white text-xs font-medium rounded-full h-5 w-5 flex items-center justify-center">
                  {wishlist.count > 9 ? '9+' : wishlist.count}
                </span>
              )}
              {wishlist.loading && wishlist.count === 0 && (
                <span className="absolute -top-2 -right-2 bg-gray-400 text-white text-xs font-medium rounded-full h-5 w-5 flex items-center justify-center">
                  ...
                </span>
              )}
            </div>
            <span className="text-xs mt-1 hidden sm:block">Wishlist</span>
            <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
              {wishlist.loading
                ? 'Loading...'
                : wishlist.count === 0
                ? 'No items in wishlist'
                : `${wishlist.count} item${
                    wishlist.count !== 1 ? 's' : ''
                  } in wishlist`}
            </div>
          </Link>

          {/* Cart with Count */}
          <div className="flex flex-col items-center group relative">
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative text-gray-600 hover:text-yellow-600"
            >
              <div className="bg-gray-100 p-2 rounded-full hover:bg-yellow-50 transition-colors relative">
                <FiShoppingCart size={20} />
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-yellow-500 text-white text-xs font-medium rounded-full h-5 w-5 flex items-center justify-center">
                    {cartItemCount > 9 ? '9+' : cartItemCount}
                  </span>
                )}
              </div>
            </button>
            <span className="text-xs mt-1 hidden sm:block">Cart</span>
            <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
              {cartItemCount === 0
                ? 'Cart is empty'
                : `${cartItemCount} item${
                    cartItemCount !== 1 ? 's' : ''
                  } in cart`}
            </div>
          </div>

          {/* Cart Drawer */}
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
          />
        </div>
      </div>
    </div>
  );
};

export default TopBar;
