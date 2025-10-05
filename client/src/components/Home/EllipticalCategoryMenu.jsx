import React from 'react';
import { useNavigate, Link } from 'react-router';

const EllipticalCategoryMenu = () => {
  const navigate = useNavigate();

  const ellipticalTypes = [
    { 
      id: 1, 
      name: 'Compact Ellipticals', 
      slug: 'compact-ellipticals',
      description: 'Space-saving designs for home use',
      icon: '📦'
    },
    { 
      id: 2, 
      name: 'Folding Ellipticals', 
      slug: 'folding-ellipticals',
      description: 'Easy storage with foldable frames',
      icon: '🔄'
    },
    { 
      id: 3, 
      name: 'Commercial Grade', 
      slug: 'commercial-grade',
      description: 'Professional gym-quality machines',
      icon: '💪'
    },
    { 
      id: 4, 
      name: 'Hybrid Trainers', 
      slug: 'hybrid-trainers',
      description: 'Multi-functional workout stations',
      icon: '⚡'
    },
  ];

  const exploreOptions = [
    { 
      id: 1, 
      name: 'Brands', 
      slug: 'brands',
      description: 'Leading elliptical manufacturers',
      icon: '🏷️'
    },
    { 
      id: 2, 
      name: 'Models', 
      slug: 'models',
      description: 'Different drive types and designs',
      icon: '🔧'
    },
    { 
      id: 3, 
      name: 'Features', 
      slug: 'features',
      description: 'Advanced functions and specs',
      icon: '⭐'
    },
    { 
      id: 4, 
      name: 'Colors', 
      slug: 'colors',
      description: 'Various color options available',
      icon: '🎨'
    },
  ];

  const handleCategoryClick = (categorySlug) => {
    navigate(`/ellipticals/${categorySlug}`);
  };

  const handleExploreClick = (optionSlug) => {
    navigate(`/ellipticals/explore/${optionSlug}`);
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-4">
      {/* Page Heading */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Elliptical Trainers
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Discover our complete range of elliptical machines for every fitness level and space requirement
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 mb-16">
        {/* Left Column - Menus */}
        <div className="w-full lg:w-2/5 flex flex-col gap-6">
          {/* Elliptical Types */}
          <div className="bg-gradient-to-br from-white to-gray-50 p-6 rounded-2xl shadow-lg border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
              <span className="bg-yellow-500 text-white p-2 rounded-lg mr-3">🏃‍♂️</span>
              Elliptical Types
            </h3>
            <div className="grid gap-3">
              {ellipticalTypes.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleCategoryClick(item.slug)}
                  className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-yellow-400 hover:shadow-md cursor-pointer transition-all group"
                >
                  <span className="text-2xl mr-4 group-hover:scale-110 transition-transform">{item.icon}</span>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800 group-hover:text-yellow-600 transition-colors">
                      {item.name}
                    </h4>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                  <span className="text-gray-400 group-hover:text-yellow-500 transition-colors">→</span>
                </div>
              ))}
            </div>
          </div>

          {/* Explore By */}
          <div className="bg-gradient-to-br from-white to-gray-50 p-6 rounded-2xl shadow-lg border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
              <span className="bg-blue-500 text-white p-2 rounded-lg mr-3">🔍</span>
              Explore By
            </h3>
            <div className="grid gap-3">
              {exploreOptions.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleExploreClick(item.slug)}
                  className="flex items-center p-4 bg-white rounded-xl border border-gray-200 hover:border-blue-400 hover:shadow-md cursor-pointer transition-all group"
                >
                  <span className="text-2xl mr-4 group-hover:scale-110 transition-transform">{item.icon}</span>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                      {item.name}
                    </h4>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                  <span className="text-gray-400 group-hover:text-blue-500 transition-colors">→</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Hero Image */}
        <div className="w-full lg:w-3/5">
          <div className="relative h-full min-h-[500px] rounded-2xl overflow-hidden shadow-2xl">
            <img
              src="https://electro.madrasthemes.com/wp-content/uploads/2020/11/cat-ban-1.jpg"
              alt="Elliptical Trainer Collection"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent flex items-center">
              <div className="text-white p-8 max-w-md">
                <h2 className="text-3xl font-bold mb-4">Premium Elliptical Machines</h2>
                <p className="text-lg mb-6 opacity-90">
                  Experience smooth, low-impact cardio workouts with our advanced elliptical trainers
                </p>
                <Link
                  to="/products?category=elliptical"
                  className="inline-block bg-yellow-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-yellow-600 transition-colors"
                >
                  Shop All Ellipticals
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="text-2xl font-bold text-yellow-600 mb-2">50+</div>
          <div className="text-gray-600">Models Available</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="text-2xl font-bold text-yellow-600 mb-2">12</div>
          <div className="text-gray-600">Top Brands</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="text-2xl font-bold text-yellow-600 mb-2">5-Year</div>
          <div className="text-gray-600">Warranty</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="text-2xl font-bold text-yellow-600 mb-2">Free</div>
          <div className="text-gray-600">Shipping</div>
        </div>
      </div>
    </div>
  );
};

export default EllipticalCategoryMenu;