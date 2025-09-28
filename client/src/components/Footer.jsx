import React, { useState } from 'react';
import {
  FaFacebookF,
  FaTwitter,
  FaInstagram,
  FaLinkedinIn,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaHeart,
  FaBalanceScale,
  FaQuestionCircle,
  FaUser,
  FaShippingFast,
  FaHeadset,
  FaUndo,
  FaTools,
  FaCcVisa,
  FaCcMastercard,
  FaCcPaypal,
  FaCcStripe,
  FaCcAmazonPay,
  FaCcApplePay,
  FaArrowRight,
  FaChevronDown,
  FaChevronUp,
} from 'react-icons/fa';
import FeaturedProducts from './Home/FeaturedProducts';

const Footer = () => {
  const [openSections, setOpenSections] = useState({});

  const toggleSection = (section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const sections = {
    links: 'links',
    care: 'care',
    contact: 'contact',
  };

  return (
    <footer className="bg-white text-gray-800 border-t border-gray-100 shadow-lg">
      <FeaturedProducts />
      {/* Premium Newsletter Section */}
      <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 py-16 border-b border-gray-200">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col lg:flex-row justify-between items-center space-y-8 lg:space-y-0">
            <div className="text-center lg:text-left">
              <h3 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                Elevate Your Fitness Journey
              </h3>
              <p className="mt-4 text-gray-600 text-lg max-w-2xl">
                Join 50,000+ fitness enthusiasts. Get exclusive deals, expert
                tips, and early access to new products delivered to your inbox.
              </p>
            </div>

            <div className="w-full lg:w-auto">
              <form className="flex flex-col sm:flex-row gap-4 w-full lg:w-96">
                <div className="flex-1 relative">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="w-full px-6 py-4 bg-white border border-gray-300 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-300 focus:border-transparent transition-all duration-300 shadow-sm"
                  />
                  <FaEnvelope className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white font-semibold rounded-xl hover:from-yellow-300 hover:to-yellow-400 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  Subscribe <FaArrowRight className="ml-3" />
                </button>
              </form>
              <p className="mt-3 text-gray-500 text-sm text-center sm:text-left">
                No spam ever. Unsubscribe anytime.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-16 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <div className="mb-6">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                Best Gym Equipment
              </h3>
              <div className="w-20 h-1 bg-gradient-to-r from-yellow-300 to-yellow-400 mt-2 rounded-full"></div>
            </div>

            <p className="text-gray-600 leading-relaxed mb-6">
              Your premier destination for professional-grade fitness equipment.
              Trusted by gyms and athletes worldwide since 2005.
            </p>

            <div className="flex space-x-3">
              {[
                { icon: FaFacebookF, color: 'hover:bg-yellow-400' },
                { icon: FaTwitter, color: 'hover:bg-yellow-300' },
                { icon: FaInstagram, color: 'hover:bg-yellow-500' },
                { icon: FaLinkedinIn, color: 'hover:bg-yellow-600' },
              ].map(({ icon: Icon, color }, index) => (
                <a
                  key={index}
                  href="#"
                  className={`bg-gray-100 text-gray-600 p-3 rounded-xl hover:text-white transform hover:scale-110 transition-all duration-300 ${color}`}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links - Desktop */}
          <div className="hidden lg:block">
            <h4 className="text-lg font-semibold mb-6 relative inline-block text-gray-900">
              QUICK LINKS
              <div className="absolute -bottom-2 left-0 w-12 h-0.5 bg-yellow-300"></div>
            </h4>
            <ul className="space-y-3">
              {[
                { label: 'About Us', icon: FaUser },
                { label: 'Contact', icon: FaHeadset },
                { label: 'Wishlist', icon: FaHeart },
                { label: 'Compare', icon: FaBalanceScale },
                { label: 'FAQ', icon: FaQuestionCircle },
                { label: 'Store Directory', icon: FaMapMarkerAlt },
              ].map(({ label, icon: Icon }, index) => (
                <li key={index}>
                  <a
                    href="#"
                    className="text-gray-600 hover:text-yellow-500 transition-colors duration-300 flex items-center group"
                  >
                    <Icon className="text-yellow-400 mr-3 group-hover:scale-110 transition-transform" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care - Desktop */}
          <div className="hidden lg:block">
            <h4 className="text-lg font-semibold mb-6 relative inline-block text-gray-900">
              CUSTOMER CARE
              <div className="absolute -bottom-2 left-0 w-12 h-0.5 bg-yellow-300"></div>
            </h4>
            <ul className="space-y-3">
              {[
                { label: 'My Account', icon: FaUser },
                { label: 'Track Order', icon: FaShippingFast },
                { label: 'Customer Service', icon: FaHeadset },
                { label: 'Returns/Exchange', icon: FaUndo },
                { label: 'FAQs', icon: FaQuestionCircle },
                { label: 'Product Support', icon: FaTools },
              ].map(({ label, icon: Icon }, index) => (
                <li key={index}>
                  <a
                    href="#"
                    className="text-gray-600 hover:text-yellow-500 transition-colors duration-300 flex items-center group"
                  >
                    <Icon className="text-yellow-400 mr-3 group-hover:scale-110 transition-transform" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-6 relative inline-block text-gray-900">
              CONTACT INFO
              <div className="absolute -bottom-2 left-0 w-12 h-0.5 bg-yellow-300"></div>
            </h4>
            <div className="space-y-4">
              {[
                {
                  icon: FaMapMarkerAlt,
                  text: '123 Fitness Street, Gym City, GC 12345',
                },
                { icon: FaPhone, text: '(800) 555-FITN' },
                { icon: FaEnvelope, text: 'support@elitefitness.com' },
              ].map(({ icon: Icon, text }, index) => (
                <div key={index} className="flex items-start group">
                  <div className="bg-yellow-50 p-3 rounded-lg mr-4 group-hover:bg-yellow-300 transition-colors duration-300">
                    <Icon className="text-yellow-400 group-hover:text-white" />
                  </div>
                  <p className="text-gray-600 group-hover:text-gray-800 transition-colors duration-300 flex-1">
                    {text}
                  </p>
                </div>
              ))}
            </div>

            {/* Payment Methods */}
            <div className="mt-8">
              <h5 className="font-semibold mb-4 text-gray-900">
                SECURE PAYMENTS
              </h5>
              <div className="grid grid-cols-3 gap-3">
                {[
                  FaCcVisa,
                  FaCcMastercard,
                  FaCcPaypal,
                  FaCcStripe,
                  FaCcAmazonPay,
                  FaCcApplePay,
                ].map((Icon, index) => (
                  <div
                    key={index}
                    className="bg-gray-50 p-3 rounded-lg flex justify-center items-center hover:bg-gray-100 transition-colors duration-300 border border-gray-200"
                  >
                    <Icon className="text-2xl text-gray-700 hover:text-gray-900" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile Accordion */}
          <div className="lg:hidden space-y-4">
            {/* Quick Links Mobile */}
            <div className="border-b border-gray-200 pb-4">
              <button
                onClick={() => toggleSection(sections.links)}
                className="flex justify-between items-center w-full text-left font-semibold text-gray-900"
              >
                <span>QUICK LINKS</span>
                {openSections[sections.links] ? (
                  <FaChevronUp className="text-yellow-400" />
                ) : (
                  <FaChevronDown className="text-yellow-400" />
                )}
              </button>
              {openSections[sections.links] && (
                <ul className="mt-4 space-y-3 pl-4">
                  {[
                    'About Us',
                    'Contact',
                    'Wishlist',
                    'Compare',
                    'FAQ',
                    'Store Directory',
                  ].map((item, index) => (
                    <li key={index}>
                      <a
                        href="#"
                        className="text-gray-600 hover:text-yellow-500 transition-colors flex items-center"
                      >
                        <span className="w-2 h-2 bg-yellow-300 rounded-full mr-3"></span>
                        {item}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Customer Care Mobile */}
            <div className="border-b border-gray-200 pb-4">
              <button
                onClick={() => toggleSection(sections.care)}
                className="flex justify-between items-center w-full text-left font-semibold text-gray-900"
              >
                <span>CUSTOMER CARE</span>
                {openSections[sections.care] ? (
                  <FaChevronUp className="text-yellow-400" />
                ) : (
                  <FaChevronDown className="text-yellow-400" />
                )}
              </button>
              {openSections[sections.care] && (
                <ul className="mt-4 space-y-3 pl-4">
                  {[
                    'My Account',
                    'Track Order',
                    'Customer Service',
                    'Returns/Exchange',
                    'FAQs',
                    'Product Support',
                  ].map((item, index) => (
                    <li key={index}>
                      <a
                        href="#"
                        className="text-gray-600 hover:text-yellow-500 transition-colors flex items-center"
                      >
                        <span className="w-2 h-2 bg-yellow-300 rounded-full mr-3"></span>
                        {item}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="border-t border-gray-200 py-8 bg-gray-50">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              {
                label: 'Free Shipping',
                desc: 'On orders over $99',
                icon: FaShippingFast,
              },
              {
                label: '30-Day Returns',
                desc: 'Money back guarantee',
                icon: FaUndo,
              },
              {
                label: 'Secure Payment',
                desc: '256-bit SSL encryption',
                icon: FaCcVisa,
              },
              {
                label: '24/7 Support',
                desc: 'Dedicated customer service',
                icon: FaHeadset,
              },
            ].map(({ label, desc, icon: Icon }, index) => (
              <div key={index} className="text-gray-600">
                <div className="flex justify-center mb-3">
                  <div className="bg-white p-3 rounded-full shadow-md">
                    <Icon className="text-yellow-400 text-xl" />
                  </div>
                </div>
                <div className="text-yellow-500 font-semibold mb-1">
                  {label}
                </div>
                <div className="text-sm text-gray-500">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Copyright Section */}
      <div className="border-t border-gray-200 py-6 bg-white">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-3 md:space-y-0">
            <p className="text-gray-500 text-sm">
              © {new Date().getFullYear()} Best Gym Equipment. All rights
              reserved.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              {[
                'Privacy Policy',
                'Terms of Service',
                'Cookie Policy',
                'Sitemap',
              ].map((item, index) => (
                <a
                  key={index}
                  href="#"
                  className="text-gray-500 hover:text-yellow-500 transition-colors duration-300"
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
