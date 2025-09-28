import React, { useState, useEffect } from 'react';
import {
  FaShippingFast,
  FaCheck,
  FaShieldAlt,
  FaArrowRight,
} from 'react-icons/fa';

const PromoBanner = () => {
  const [currentPromo, setCurrentPromo] = useState(0);

  const mainPromos = [
    {
      id: 1,
      title: 'Premium Treadmills',
      description:
        'Professional-grade fitness equipment with advanced features for home use.',
      price: '$499.99',
      originalPrice: '$699.99',
      badge: 'Best Seller',
      image:
        'https://www.primalstrength.com/cdn/shop/files/PRIMAL_TREADMILL.jpg?v=1681830256',
      category: 'Featured Equipment',
    },
    {
      id: 2,
      title: 'Elite Strength Equipment',
      description:
        'Commercial quality strength training gear for serious athletes.',
      price: '$799.99',
      originalPrice: '$999.99',
      badge: 'New Arrival',
      image:
        'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=600&q=80',
      category: 'Strength Training',
    },
    {
      id: 3,
      title: 'Smart Home Gym',
      description:
        'AI-powered workout systems with personalized training programs.',
      price: '$1,299.99',
      originalPrice: '$1,599.99',
      badge: 'Limited Offer',
      image:
        'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=600&q=80',
      category: 'Smart Fitness',
    },
  ];

  const subPromos = [
    {
      id: 1,
      title: 'Dumbbells',
      description: 'From $19.99',
      image:
        'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300&q=80',
      hoverText: 'Explore Collection',
    },
    {
      id: 2,
      title: 'Yoga Mats',
      description: 'Comfort & Grip',
      image:
        'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300&q=80',
      hoverText: 'Shop Now',
    },
    {
      id: 3,
      title: 'Resistance Bands',
      description: 'Full Body Workout',
      image:
        'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300&q=80',
      hoverText: 'View Options',
    },
    {
      id: 4,
      title: 'Kettlebells',
      description: 'Strength Training',
      image:
        'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300&q=80',
      hoverText: 'Discover',
    },
    {
      id: 5,
      title: 'Rowing Machines',
      description: 'Cardio & Endurance',
      image:
        'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300&q=80',
      hoverText: 'Learn More',
    },
    {
      id: 6,
      title: 'Stationary Bikes',
      description: 'Indoor Cycling',
      image:
        'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300&q=80',
      hoverText: 'Explore',
    },
  ];

  // Auto-rotate main promo
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPromo((prev) => (prev + 1) % mainPromos.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [mainPromos.length]);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-12">
        {/* Main Promo Carousel */}
        <div className="xl:col-span-1">
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 overflow-hidden shadow-2xl h-full group">
            <div className="relative h-80 overflow-hidden">
              {mainPromos.map((promo, index) => (
                <div
                  key={promo.id}
                  className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                    index === currentPromo
                      ? 'opacity-100 scale-100'
                      : 'opacity-0 scale-105'
                  }`}
                >
                  <img
                    src={promo.image}
                    alt={promo.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/40 to-transparent" />
                </div>
              ))}

              {/* Badge */}
              <div className="absolute top-6 right-6">
                <span className="px-4 py-2 bg-yellow-500 text-gray-900 text-sm font-bold rounded-full shadow-lg transform group-hover:scale-105 transition-transform">
                  {mainPromos[currentPromo].badge}
                </span>
              </div>

              {/* Navigation Dots */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {mainPromos.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentPromo(index)}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      index === currentPromo
                        ? 'bg-yellow-500 w-6'
                        : 'bg-white/50 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="relative p-8 text-white">
              <span className="inline-block px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-semibold mb-4 border border-white/30">
                {mainPromos[currentPromo].category}
              </span>

              <h2 className="text-3xl font-bold mb-3 leading-tight">
                {mainPromos[currentPromo].title}
              </h2>

              <p className="text-gray-200 leading-relaxed mb-6">
                {mainPromos[currentPromo].description}
              </p>

              <div className="flex items-center justify-between mb-6">
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-bold text-yellow-400">
                    {mainPromos[currentPromo].price}
                  </span>
                  <span className="text-lg text-gray-300 line-through">
                    {mainPromos[currentPromo].originalPrice}
                  </span>
                </div>
              </div>

              <button className="group relative w-full bg-yellow-500 text-gray-900 py-4 px-6 rounded-xl font-bold text-lg overflow-hidden transition-all duration-300 hover:bg-yellow-400 hover:scale-105 hover:shadow-2xl">
                <span className="relative z-10 flex items-center justify-center gap-3">
                  Shop Collection
                  <FaArrowRight className="transition-transform group-hover:translate-x-1" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              </button>
            </div>
          </div>
        </div>

        {/* Sub Promos Grid */}
        <div className="xl:col-span-2">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {subPromos.map((item) => (
              <div
                key={item.id}
                className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-100 hover:border-yellow-200/50"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-48 object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Hover Action */}
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <button className="bg-yellow-500 text-gray-900 px-6 py-2 rounded-full font-semibold text-sm hover:bg-yellow-400 transition-colors shadow-lg">
                      {item.hoverText}
                    </button>
                  </div>
                </div>

                <div className="p-6 text-center">
                  <h3 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-yellow-600 transition-colors">
                    {item.title}
                  </h3>

                  {item.description && (
                    <p className="text-gray-600 font-medium text-sm mb-3">
                      {item.description}
                    </p>
                  )}

                  {/* Animated underline */}
                  <div className="relative inline-block">
                    <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-yellow-600 group-hover:w-full transition-all duration-300" />
                  </div>
                </div>

                {/* Shine effect */}
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-30">
        {[
          {
            icon: FaShippingFast,
            title: 'Free Express Shipping',
            description: 'Complimentary delivery on orders over $99',
            color: 'blue',
          },
          {
            icon: FaCheck,
            title: '30-Day Returns',
            description: 'Hassle-free returns with full refund',
            color: 'green',
          },
          {
            icon: FaShieldAlt,
            title: '5-Year Warranty',
            description: 'Comprehensive protection plan included',
            color: 'purple',
          },
        ].map((feature, index) => (
          <div
            key={index}
            className="group relative bg-gradient-to-br from-white to-gray-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-500 border border-gray-100 hover:border-yellow-200/30"
          >
            <div className="flex items-start space-x-4">
              <div
                className={`relative p-3 rounded-2xl bg-${feature.color}-50 group-hover:scale-110 transition-transform duration-300`}
              >
                <feature.icon
                  className={`text-2xl text-${feature.color}-600`}
                />

                {/* Pulse animation */}
                <div
                  className={`absolute inset-0 rounded-2xl bg-${feature.color}-100 animate-ping opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                />
              </div>

              <div className="flex-1">
                <h4 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-gray-800 transition-colors">
                  {feature.title}
                </h4>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>

            {/* Hover line */}
            <div className="absolute bottom-0 left-8 right-8 h-0.5 bg-gradient-to-r from-transparent via-yellow-400 to-transparent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default PromoBanner;
