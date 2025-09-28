import React from 'react';
import { useNavigate } from 'react-router';

const EllipticalCategoryMenu = () => {
  const navigate = useNavigate();

  const ellipticalTypes = [
    { id: 1, name: 'Compact Ellipticals', slug: 'compact-ellipticals' },
    { id: 2, name: 'Folding Ellipticals', slug: 'folding-ellipticals' },
    { id: 3, name: 'Commercial Grade', slug: 'commercial-grade' },
    { id: 4, name: 'Hybrid Trainers', slug: 'hybrid-trainers' },
  ];

  const exploreOptions = [
    { id: 1, name: 'Brands', slug: 'brands' },
    { id: 2, name: 'Models', slug: 'models' },
    { id: 3, name: 'Features', slug: 'features' },
    { id: 4, name: 'Colors', slug: 'colors' },
  ];

  const handleCategoryClick = (categorySlug) => {
    navigate(`/ellipticals/${categorySlug}`);
  };

  const handleExploreClick = (optionSlug) => {
    navigate(`/ellipticals/explore/${optionSlug}`);
  };

  return (
    <div className="max-w-7xl mx-auto mb-30">
      {/* Page Heading */}
      <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6 text-center md:text-left">
        Ellipticals
      </h2>

      <div className="flex flex-col md:flex-row md:space-x-6">
        {/* Left Column - Menus */}
        <div className="w-full md:w-1/3 flex flex-col md:flex-row md:space-x-4 mb-6 md:mb-0">
          {/* Elliptical Types */}
          <div className="flex-1 mb-6 md:mb-0 bg-gray-50 p-4 rounded-xl shadow-inner">
            <h4 className="text-lg font-semibold text-gray-700 mb-3 uppercase border-b border-yellow-400 pb-2">
              Elliptical Types
            </h4>
            <ul className="space-y-2 text-gray-700">
              {ellipticalTypes.map((item) => (
                <li
                  key={item.id}
                  onClick={() => handleCategoryClick(item.slug)}
                  className="hover:text-yellow-500 hover:bg-gray-100 px-2 py-1 rounded cursor-pointer transition"
                >
                  {item.name}
                </li>
              ))}
            </ul>
          </div>

          {/* Explore By */}
          <div className="flex-1 bg-gray-50 p-4 rounded-xl shadow-inner">
            <h4 className="text-lg font-semibold text-gray-700 mb-3 uppercase border-b border-yellow-400 pb-2">
              Explore By
            </h4>
            <ul className="space-y-2 text-gray-700">
              {exploreOptions.map((item) => (
                <li
                  key={item.id}
                  onClick={() => handleExploreClick(item.slug)}
                  className="hover:text-yellow-500 hover:bg-gray-100 px-2 py-1 rounded cursor-pointer transition"
                >
                  {item.name}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column - Image */}
        <div className="w-full md:w-2/3">
          <img
            src="https://electro.madrasthemes.com/wp-content/uploads/2020/11/cat-ban-1.jpg"
            alt="Elliptical"
            className="w-full h-full md:h-full object-cover rounded-xl"
          />
        </div>
      </div>
    </div>
  );
};

export default EllipticalCategoryMenu;
