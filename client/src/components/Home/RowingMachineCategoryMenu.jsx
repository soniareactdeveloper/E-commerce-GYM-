import React from 'react';
import { useNavigate } from 'react-router';

const RowingMachineCategoryMenu = () => {
  const navigate = useNavigate();

  const rowingMachineTypes = [
    { id: 1, name: 'Magnetic Rowers', slug: 'magnetic-rowing-machines' },
    { id: 2, name: 'Air Rowers', slug: 'air-rowing-machines' },
    { id: 3, name: 'Water Rowers', slug: 'water-rowing-machines' },
    { id: 4, name: 'Hydraulic Rowers', slug: 'hydraulic-rowing-machines' },
    { id: 5, name: 'Commercial Grade', slug: 'commercial-grade' },
    { id: 6, name: 'Folding Rowers', slug: 'folding-rowing-machines' },
  ];

  const exploreOptions = [
    { id: 1, name: 'Brands', slug: 'brands' },
    { id: 2, name: 'Models', slug: 'models' },
    { id: 3, name: 'Features', slug: 'features' },
    { id: 4, name: 'Colors', slug: 'colors' },
  ];

  const handleCategoryClick = (categorySlug) => {
    navigate(`/rowing-machines/${categorySlug}`);
  };

  const handleExploreClick = (optionSlug) => {
    navigate(`/rowing-machines/explore/${optionSlug}`);
  };

  return (
    <div className="max-w-7xl mx-auto mb-30">
      {/* Page Heading */}
      <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6 text-center md:text-left">
        Rowing Machines
      </h2>

      <div className="flex flex-col md:flex-row md:space-x-6">
        {/* Left Column - Menus */}
        <div className="w-full md:w-1/3 flex flex-col md:flex-row md:space-x-4 mb-6 md:mb-0">
          {/* Rowing Machine Types */}
          <div className="flex-1 mb-6 md:mb-0 bg-gray-50 p-4 rounded-xl shadow-inner">
            <h4 className="text-lg font-semibold text-gray-700 mb-3 uppercase border-b border-yellow-400 pb-2">
              Rowing Machine
            </h4>
            <ul className="space-y-2 text-gray-700">
              {rowingMachineTypes.map((item) => (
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
            src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
            alt="Rowing Machine"
            className="w-full h-full md:h-full object-cover rounded-xl"
          />
        </div>
      </div>
    </div>
  );
};

export default RowingMachineCategoryMenu;
