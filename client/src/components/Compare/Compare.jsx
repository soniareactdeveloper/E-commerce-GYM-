import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { clearCompare } from '../../store/slices/compareSlice';
import { FaStar, FaTimes, FaShoppingCart, FaTrash } from 'react-icons/fa';

const Compare = () => {
  const dispatch = useDispatch();
  const compareItems = useSelector((state) => state.compare.items);

  if (compareItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
        <div className="text-center bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaTimes className="text-gray-400 text-2xl" />
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            No Products to Compare
          </h3>
          <p className="text-gray-600">
            Add products to compare their features and specifications.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Product Comparison
              </h1>
              <p className="text-gray-600 mt-1">
                Compare features, prices, and ratings
              </p>
            </div>
            <button
              onClick={() => dispatch(clearCompare())}
              className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 font-medium"
            >
              <FaTrash className="text-sm" />
              Clear All
            </button>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gradient-to-r from-gray-900 to-gray-800">
                <tr>
                  <th className="px-6 py-6 text-left">
                    <span className="text-white font-semibold text-lg">
                      Features
                    </span>
                  </th>
                  {compareItems.map((product, index) => (
                    <th
                      key={product.id || product._id}
                      className={`px-6 py-6 text-left ${
                        index > 0 ? 'border-l border-gray-700' : ''
                      }`}
                    >
                      <div className="flex flex-col items-center text-center">
                        <div className="relative group">
                          <img
                            src={product.img || '/placeholder-image.jpg'}
                            alt={product.name}
                            className="w-32 h-32 object-cover rounded-xl mb-4 shadow-lg transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md">
                            <span className="text-sm font-bold text-gray-900">
                              {index + 1}
                            </span>
                          </div>
                        </div>
                        <span className="font-bold text-white text-lg mb-1 line-clamp-2">
                          {product.name}
                        </span>
                        <div className="flex items-center justify-center gap-1 mt-2">
                          {[...Array(5)].map((_, i) => (
                            <FaStar
                              key={i}
                              size={12}
                              className={
                                i < Math.floor(product.rating || 0)
                                  ? 'text-yellow-400'
                                  : 'text-gray-400'
                              }
                            />
                          ))}
                          <span className="text-gray-300 text-xs ml-1">
                            ({product.reviews || 0})
                          </span>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {/* Price Row */}
                <tr className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-6 py-4">
                    <span className="font-semibold text-gray-700">Price</span>
                  </td>
                  {compareItems.map((product, index) => (
                    <td
                      key={product.id || product._id}
                      className={`px-6 py-4 ${
                        index > 0 ? 'border-l border-gray-100' : ''
                      }`}
                    >
                      <div className="flex flex-col items-center">
                        <span className="text-2xl font-bold text-gray-900">
                          ${product.price}
                        </span>
                        {product.oldPrice && (
                          <span className="text-gray-400 line-through text-sm">
                            ${product.oldPrice}
                          </span>
                        )}
                        {product.oldPrice && (
                          <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full mt-1">
                            Save $
                            {(product.oldPrice - product.price).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Rating Row */}
                <tr className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-6 py-4">
                    <span className="font-semibold text-gray-700">
                      Customer Rating
                    </span>
                  </td>
                  {compareItems.map((product, index) => (
                    <td
                      key={product.id || product._id}
                      className={`px-6 py-4 ${
                        index > 0 ? 'border-l border-gray-100' : ''
                      }`}
                    >
                      <div className="flex flex-col items-center">
                        <div className="flex items-center gap-1 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <FaStar
                              key={i}
                              size={16}
                              className={
                                i < Math.floor(product.rating || 0)
                                  ? 'text-yellow-400'
                                  : 'text-gray-300'
                              }
                            />
                          ))}
                        </div>
                        <div className="bg-blue-50 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                          {product.rating || 0}/5
                        </div>
                        <span className="text-gray-500 text-xs mt-1">
                          {product.reviews || 0} reviews
                        </span>
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Stock Row */}
                <tr className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-6 py-4">
                    <span className="font-semibold text-gray-700">
                      Availability
                    </span>
                  </td>
                  {compareItems.map((product, index) => (
                    <td
                      key={product.id || product._id}
                      className={`px-6 py-4 ${
                        index > 0 ? 'border-l border-gray-100' : ''
                      }`}
                    >
                      <div className="flex justify-center">
                        {product.stock > 10 ? (
                          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                            In Stock
                          </span>
                        ) : product.stock > 0 ? (
                          <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
                            Only {product.stock} left
                          </span>
                        ) : (
                          <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                            Out of Stock
                          </span>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Description Row */}
                <tr className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-6 py-4">
                    <span className="font-semibold text-gray-700">
                      Description
                    </span>
                  </td>
                  {compareItems.map((product, index) => (
                    <td
                      key={product.id || product._id}
                      className={`px-6 py-4 ${
                        index > 0 ? 'border-l border-gray-100' : ''
                      }`}
                    >
                      <p className="text-gray-600 text-sm leading-relaxed text-center">
                        {product.description || 'No description available'}
                      </p>
                    </td>
                  ))}
                </tr>

                {/* Action Buttons Row */}
                <tr>
                  <td className="px-6 py-6"></td>
                  {compareItems.map((product, index) => (
                    <td
                      key={product.id || product._id}
                      className={`px-6 py-6 ${
                        index > 0 ? 'border-l border-gray-100' : ''
                      }`}
                    >
                      <div className="flex flex-col gap-3">
                        <button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 font-medium flex items-center justify-center gap-2">
                          <FaShoppingCart />
                          Add to Cart
                        </button>
                        <button className="border border-gray-300 hover:border-gray-400 text-gray-700 px-6 py-3 rounded-xl hover:shadow-md transition-all duration-200 font-medium">
                          View Details
                        </button>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Section */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Comparison Summary
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {compareItems.map((product, index) => (
              <div
                key={product.id || product._id}
                className="border border-gray-200 rounded-xl p-4"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                    {index + 1}
                  </div>
                  <span className="font-semibold text-gray-800">
                    {product.name}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Price:</span>
                    <span className="font-semibold">${product.price}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Rating:</span>
                    <span className="font-semibold">
                      {product.rating || 0}/5
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Stock:</span>
                    <span
                      className={`font-semibold ${
                        product.stock > 10
                          ? 'text-green-600'
                          : product.stock > 0
                          ? 'text-yellow-600'
                          : 'text-red-600'
                      }`}
                    >
                      {product.stock} units
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Compare;
