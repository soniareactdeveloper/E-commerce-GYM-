import React from 'react';
import { Link } from 'react-router';
import {
  FiPhone,
  FiMail,
  FiTruck,
  FiUser,
  FiShoppingBag,
} from 'react-icons/fi';

const InfoBar = () => {
  return (
    <div className="bg-yellow-300 text-black text-sm py-2 px-4 border-b border-yellow-300">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center">
        {/* Left side - Contact info */}
        <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 mb-2 md:mb-0">
          <Link
            to="mailto:support@electro.com"
            className="flex items-center hover:text-yellow-900 transition-colors hover:underline"
          >
            <FiMail className="mr-1.5" size={14} />
            <span>support@electro.com</span>
          </Link>
          <Link
            to="tel:+18001234567"
            className="flex items-center hover:text-yellow-700 transition-colors hover:underline"
          >
            <FiPhone className="mr-1.5" size={14} />
            <span>+1 (800) 123-4567</span>
          </Link>
        </div>

        {/* Right side - Navigation options */}
        <div className="flex flex-wrap justify-center md:justify-end items-center gap-5">
          <Link
            to="/track-order"
            className="flex items-center hover:text-yellow-700 transition-colors hover:underline"
          >
            <FiTruck className="mr-1.5" size={14} />
            <span>Track Your Order</span>
          </Link>
          <Link
            to="/products"
            className="flex items-center hover:text-yellow-700 transition-colors hover:underline"
          >
            <FiShoppingBag className="mr-1.5" size={14} />
            <span>Shop Now</span>
          </Link>
          <Link
            to="/my-account"
            className="flex items-center hover:text-yellow-700 transition-colors hover:underline"
          >
            <FiUser className="mr-1.5" size={14} />
            <span>My Account</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default InfoBar;
