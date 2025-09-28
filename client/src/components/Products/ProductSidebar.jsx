import React, { useState, useEffect } from 'react';
import {
  FaFilter,
  FaTimes,
  FaChevronDown,
  FaChevronUp,
  FaStar,
  FaDollarSign,
  FaTag,
  FaSpinner,
  FaPalette,
  FaLayerGroup,
} from 'react-icons/fa';
import { categoryAPI, productAPI } from '../../service/api';

const ProductSidebar = ({
  filters = {},
  onFilterChange,
  onClearFilters,
  productCount = 0,
  totalProducts = 0,
  isLoading = false,
}) => {
  // Ensure filters object has all required properties with defaults
  const safeFilters = {
    category: '',
    subCategory: '',
    brand: '',
    color: '',
    priceRange: { min: 0, max: 10000 },
    rating: 0,
    inStock: false,
    onSale: false,
    features: [],
    ...filters,
  };

  // Ensure nested objects have proper defaults
  safeFilters.priceRange = {
    min: 0,
    max: 10000,
    ...safeFilters.priceRange,
  };

  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    subCategories: true,
    brands: true,
    colors: true,
    price: true,
    rating: true,
    features: true,
  });

  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState({
    categories: true,
    subCategories: true,
    brands: true,
    colors: true,
  });
  const [error, setError] = useState(null);

  const features = [
    'Bluetooth',
    'Touchscreen',
    'Heart Rate Monitor',
    'Programs',
    'Cooling Fan',
    'Built-in Speakers',
    'Fully Assembled',
    'Easy Fold',
    'Smart Technology',
  ];

  const colorOptions = [
    { name: 'Black', value: 'black', hex: '#000000' },
    { name: 'White', value: 'white', hex: '#FFFFFF' },
    { name: 'Gray', value: 'gray', hex: '#808080' },
    { name: 'Silver', value: 'silver', hex: '#C0C0C0' },
    { name: 'Red', value: 'red', hex: '#FF0000' },
    { name: 'Blue', value: 'blue', hex: '#0000FF' },
    { name: 'Green', value: 'green', hex: '#008000' },
    { name: 'Yellow', value: 'yellow', hex: '#FFFF00' },
  ];

  const priceRanges = [
    { label: 'Under $100', min: 0, max: 100 },
    { label: '$100 - $500', min: 100, max: 500 },
    { label: '$500 - $1000', min: 500, max: 1000 },
    { label: '$1000 - $2000', min: 1000, max: 2000 },
    { label: 'Over $2000', min: 2000, max: 10000 },
  ];

  // Fetch categories, subcategories, brands, and colors from API
  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        setError(null);

        // Fetch categories
        const categoriesResponse = await categoryAPI.getCategories();
        const categoriesData = Array.isArray(categoriesResponse)
          ? categoriesResponse
          : categoriesResponse.categories || categoriesResponse.data || [];

        setCategories(
          categoriesData.map((cat) => ({
            id: cat._id || cat.id,
            name: cat.name || cat.title,
            slug: cat.slug,
          }))
        );

        // Fetch subcategories
        const subCategoriesResponse = await categoryAPI.getSubCategories();
        const subCategoriesData = Array.isArray(subCategoriesResponse)
          ? subCategoriesResponse
          : subCategoriesResponse.subCategories ||
            subCategoriesResponse.data ||
            [];

        setSubCategories(
          subCategoriesData.map((subCat) => ({
            id: subCat._id || subCat.id,
            name: subCat.name || subCat.title,
            slug: subCat.slug,
            category: subCat.category || subCat.categoryId,
          }))
        );

        // Fetch products to extract unique brands and colors
        const productsResponse = await productAPI.getProducts();
        const productsData = Array.isArray(productsResponse)
          ? productsResponse
          : productsResponse.products || productsResponse.data || [];

        // Extract unique brands from products
        const uniqueBrands = [
          ...new Set(
            productsData
              .filter((product) => product.brand)
              .map((product) => product.brand)
          ),
        ].sort();

        setBrands(uniqueBrands);

        // Extract unique colors from products (assuming color field exists)
        const uniqueColors = [
          ...new Set(
            productsData
              .filter((product) => product.color)
              .map((product) => product.color.toLowerCase())
          ),
        ].sort();

        setColors(uniqueColors);

        setLoading({
          categories: false,
          subCategories: false,
          brands: false,
          colors: false,
        });
      } catch (err) {
        console.error('Error fetching filter data:', err);
        setError('Failed to load filter options');
        setLoading({
          categories: false,
          subCategories: false,
          brands: false,
          colors: false,
        });

        // Fallback to default data if API fails
        setCategories([
          {
            id: '68d4e3dbccc27c289a7a111a',
            name: 'Cardio Equipment',
            slug: 'cardio',
          },
          {
            id: '68d4e3dbccc27c289a7a111b',
            name: 'Strength Training',
            slug: 'strength',
          },
          {
            id: '68d4e3dbccc27c289a7a111c',
            name: 'Yoga & Pilates',
            slug: 'yoga',
          },
          { id: '68d4e3dbccc27c289a7a111d', name: 'Weights', slug: 'weights' },
          {
            id: '68d4e3dbccc27c289a7a111e',
            name: 'Accessories',
            slug: 'accessories',
          },
        ]);

        setSubCategories([
          {
            id: '68d4e3dbccc27c289a7a111f',
            name: 'Treadmills',
            category: '68d4e3dbccc27c289a7a111a',
          },
          {
            id: '68d4e3dbccc27c289a7a1120',
            name: 'Exercise Bikes',
            category: '68d4e3dbccc27c289a7a111a',
          },
          {
            id: '68d4e3dbccc27c289a7a1121',
            name: 'Ellipticals',
            category: '68d4e3dbccc27c289a7a111a',
          },
          {
            id: '68d4e3dbccc27c289a7a1122',
            name: 'Dumbbells',
            category: '68d4e3dbccc27c289a7a111b',
          },
          {
            id: '68d4e3dbccc27c289a7a1123',
            name: 'Barbells',
            category: '68d4e3dbccc27c289a7a111b',
          },
        ]);

        setBrands([
          'Sunny Health & Fitness',
          'NordicTrack',
          'ProForm',
          'Sole Fitness',
          'Horizon',
          'Bowflex',
          'Life Fitness',
        ]);

        setColors(['black', 'gray', 'silver', 'white', 'blue']);
      }
    };

    fetchFilterData();
  }, []);

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleCategoryChange = (categoryId) => {
    onFilterChange?.({
      ...safeFilters,
      category: safeFilters.category === categoryId ? '' : categoryId,
      subCategory: '', // Reset subcategory when category changes
    });
  };

  const handleSubCategoryChange = (subCategoryId) => {
    onFilterChange?.({
      ...safeFilters,
      subCategory:
        safeFilters.subCategory === subCategoryId ? '' : subCategoryId,
    });
  };

  const handleBrandChange = (brand) => {
    onFilterChange?.({
      ...safeFilters,
      brand: safeFilters.brand === brand ? '' : brand,
    });
  };

  const handleColorChange = (color) => {
    onFilterChange?.({
      ...safeFilters,
      color: safeFilters.color === color ? '' : color,
    });
  };

  const handleFeatureChange = (feature) => {
    const currentFeatures = Array.isArray(safeFilters.features)
      ? safeFilters.features
      : [];
    const updatedFeatures = currentFeatures.includes(feature)
      ? currentFeatures.filter((f) => f !== feature)
      : [...currentFeatures, feature];

    onFilterChange?.({
      ...safeFilters,
      features: updatedFeatures,
    });
  };

  const handlePriceRangeChange = (min, max) => {
    onFilterChange?.({
      ...safeFilters,
      priceRange: { min, max },
    });
  };

  const handleRatingChange = (rating) => {
    onFilterChange?.({
      ...safeFilters,
      rating: safeFilters.rating === rating ? 0 : rating,
    });
  };

  const handleStockChange = (checked) => {
    onFilterChange?.({
      ...safeFilters,
      inStock: checked,
    });
  };

  const handleSaleChange = (checked) => {
    onFilterChange?.({
      ...safeFilters,
      onSale: checked,
    });
  };

  const handleCustomPriceChange = (type, value) => {
    onFilterChange?.({
      ...safeFilters,
      priceRange: {
        ...safeFilters.priceRange,
        [type]: parseInt(value) || 0,
      },
    });
  };

  const removeFilter = (filterType, value = null) => {
    const newFilters = { ...safeFilters };

    switch (filterType) {
      case 'category':
        newFilters.category = '';
        newFilters.subCategory = ''; // Also clear subcategory
        break;
      case 'subCategory':
        newFilters.subCategory = '';
        break;
      case 'brand':
        newFilters.brand = '';
        break;
      case 'color':
        newFilters.color = '';
        break;
      case 'features':
        newFilters.features = newFilters.features.filter((f) => f !== value);
        break;
      case 'priceRange':
        newFilters.priceRange = { min: 0, max: 10000 };
        break;
      case 'rating':
        newFilters.rating = 0;
        break;
      case 'inStock':
        newFilters.inStock = false;
        break;
      case 'onSale':
        newFilters.onSale = false;
        break;
      default:
        break;
    }

    onFilterChange?.(newFilters);
  };

  // Get subcategories for the selected category
  const getFilteredSubCategories = () => {
    if (!safeFilters.category) return subCategories;
    return subCategories.filter(
      (subCat) => subCat.category === safeFilters.category
    );
  };

  const hasActiveFilters =
    safeFilters.category ||
    safeFilters.subCategory ||
    safeFilters.brand ||
    safeFilters.color ||
    safeFilters.rating > 0 ||
    safeFilters.inStock ||
    safeFilters.onSale ||
    (Array.isArray(safeFilters.features) && safeFilters.features.length > 0) ||
    safeFilters.priceRange.min > 0 ||
    safeFilters.priceRange.max < 10000;

  const FilterSection = ({
    title,
    icon,
    section,
    children,
    isLoading = false,
  }) => (
    <div className="border-b border-gray-200 pb-4 mb-4">
      <button
        onClick={() => toggleSection(section)}
        className="flex items-center justify-between w-full text-left font-medium text-gray-900 mb-3"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span>{title}</span>
          {isLoading && <FaSpinner className="animate-spin ml-2" size={14} />}
        </div>
        {expandedSections[section] ? (
          <FaChevronUp size={12} />
        ) : (
          <FaChevronDown size={12} />
        )}
      </button>
      {expandedSections[section] && children}
    </div>
  );

  // Find category/subcategory/brand name by ID for display
  const getCategoryName = (categoryId) => {
    const category = categories.find((cat) => cat.id === categoryId);
    return category ? category.name : categoryId;
  };

  const getSubCategoryName = (subCategoryId) => {
    const subCategory = subCategories.find(
      (subCat) => subCat.id === subCategoryId
    );
    return subCategory ? subCategory.name : subCategoryId;
  };

  const getColorName = (colorValue) => {
    const color = colorOptions.find((c) => c.value === colorValue);
    return color ? color.name : colorValue;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FaFilter className="text-yellow-500" />
          <h3 className="font-semibold text-gray-900 text-lg">Filters</h3>
        </div>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="text-sm text-yellow-600 hover:text-yellow-700 flex items-center gap-1 transition-colors"
          >
            <FaTimes size={12} />
            Clear All
          </button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="text-sm text-red-600 mb-4 p-2 bg-red-50 rounded">
          {error}
        </div>
      )}

      {/* Product Count */}
      <div className="text-sm text-gray-600 mb-6 p-3 bg-gray-50 rounded-lg">
        {isLoading ? (
          <div className="animate-pulse flex items-center gap-2">
            <FaSpinner className="animate-spin" />
            Loading products...
          </div>
        ) : (
          `Showing ${productCount} of ${totalProducts} products`
        )}
      </div>

      {/* Categories */}
      <FilterSection
        title="Categories"
        icon={<FaLayerGroup className="text-yellow-500" />}
        section="categories"
        isLoading={loading.categories}
      >
        {loading.categories ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="animate-pulse flex items-center gap-3">
                <div className="w-4 h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {categories.map((category) => (
              <label
                key={category.id}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <input
                  type="radio"
                  checked={safeFilters.category === category.id}
                  onChange={() => handleCategoryChange(category.id)}
                  className="rounded-full border-gray-300 text-yellow-500 focus:ring-yellow-500"
                />
                <span className="text-sm text-gray-700 group-hover:text-yellow-600 transition-colors">
                  {category.name}
                </span>
              </label>
            ))}
          </div>
        )}
      </FilterSection>

      {/* Subcategories */}
      {safeFilters.category && (
        <FilterSection
          title="Subcategories"
          icon={<FaLayerGroup className="text-yellow-500" />}
          section="subCategories"
          isLoading={loading.subCategories}
        >
          {loading.subCategories ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse flex items-center gap-3">
                  <div className="w-4 h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {getFilteredSubCategories().map((subCategory) => (
                <label
                  key={subCategory.id}
                  className="flex items-center gap-3 cursor-pointer group"
                >
                  <input
                    type="radio"
                    checked={safeFilters.subCategory === subCategory.id}
                    onChange={() => handleSubCategoryChange(subCategory.id)}
                    className="rounded-full border-gray-300 text-yellow-500 focus:ring-yellow-500"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-yellow-600 transition-colors">
                    {subCategory.name}
                  </span>
                </label>
              ))}
            </div>
          )}
        </FilterSection>
      )}

      {/* Brands */}
      <FilterSection
        title="Brands"
        icon={<FaTag className="text-yellow-500" />}
        section="brands"
        isLoading={loading.brands}
      >
        {loading.brands ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="animate-pulse flex items-center gap-3">
                <div className="w-4 h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {brands.map((brand, index) => (
              <label
                key={brand || index}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <input
                  type="radio"
                  checked={safeFilters.brand === brand}
                  onChange={() => handleBrandChange(brand)}
                  className="rounded-full border-gray-300 text-yellow-500 focus:ring-yellow-500"
                />
                <span className="text-sm text-gray-700 group-hover:text-yellow-600 transition-colors">
                  {brand}
                </span>
              </label>
            ))}
          </div>
        )}
      </FilterSection>

      {/* Colors */}
      <FilterSection
        title="Colors"
        icon={<FaPalette className="text-yellow-500" />}
        section="colors"
        isLoading={loading.colors}
      >
        {loading.colors ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse flex items-center gap-3">
                <div className="w-4 h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {colorOptions
              .filter((color) => colors.includes(color.value))
              .map((color) => (
                <label
                  key={color.value}
                  className="flex items-center gap-3 cursor-pointer group"
                >
                  <input
                    type="radio"
                    checked={safeFilters.color === color.value}
                    onChange={() => handleColorChange(color.value)}
                    className="rounded-full border-gray-300 text-yellow-500 focus:ring-yellow-500"
                  />
                  <div className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded-full border border-gray-300"
                      style={{ backgroundColor: color.hex }}
                    ></div>
                    <span className="text-sm text-gray-700 group-hover:text-yellow-600 transition-colors">
                      {color.name}
                    </span>
                  </div>
                </label>
              ))}
          </div>
        )}
      </FilterSection>

      {/* Price Range */}
      <FilterSection
        title="Price Range"
        icon={<FaDollarSign className="text-yellow-500" />}
        section="price"
      >
        <div className="space-y-3">
          {priceRanges.map((range, index) => (
            <label
              key={index}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <input
                type="radio"
                name="priceRange"
                checked={
                  safeFilters.priceRange.min === range.min &&
                  safeFilters.priceRange.max === range.max
                }
                onChange={() => handlePriceRangeChange(range.min, range.max)}
                className="text-yellow-500 focus:ring-yellow-500"
              />
              <span className="text-sm text-gray-700 group-hover:text-yellow-600 transition-colors">
                {range.label}
              </span>
            </label>
          ))}

          {/* Custom Price Range */}
          <div className="pt-2 border-t border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <input
                type="number"
                placeholder="Min"
                value={safeFilters.priceRange.min || ''}
                onChange={(e) => handleCustomPriceChange('min', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
              />
              <span className="text-gray-500 text-sm">to</span>
              <input
                type="number"
                placeholder="Max"
                value={
                  safeFilters.priceRange.max === 10000
                    ? ''
                    : safeFilters.priceRange.max
                }
                onChange={(e) => handleCustomPriceChange('max', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
              />
            </div>
          </div>
        </div>
      </FilterSection>

      {/* Rating */}
      <FilterSection
        title="Customer Rating"
        icon={<FaStar className="text-yellow-500" />}
        section="rating"
      >
        <div className="space-y-2">
          {[4, 3, 2, 1].map((rating) => (
            <label
              key={rating}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <input
                type="radio"
                name="rating"
                checked={safeFilters.rating === rating}
                onChange={() => handleRatingChange(rating)}
                className="text-yellow-500 focus:ring-yellow-500"
              />
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className={`text-sm ${
                      i < rating ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                  >
                    ★
                  </span>
                ))}
                <span className="text-sm text-gray-700 ml-1 group-hover:text-yellow-600 transition-colors">
                  & Up
                </span>
              </div>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Features */}
      <FilterSection
        title="Features"
        icon={<FaTag className="text-yellow-500" />}
        section="features"
      >
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {features.map((feature) => (
            <label
              key={feature}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <input
                type="checkbox"
                checked={
                  Array.isArray(safeFilters.features) &&
                  safeFilters.features.includes(feature)
                }
                onChange={() => handleFeatureChange(feature)}
                className="rounded border-gray-300 text-yellow-500 focus:ring-yellow-500"
              />
              <span className="text-sm text-gray-700 group-hover:text-yellow-600 transition-colors">
                {feature}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Availability & Deals */}
      <div className="space-y-4">
        <label className="flex items-center gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={safeFilters.inStock}
            onChange={(e) => handleStockChange(e.target.checked)}
            className="rounded border-gray-300 text-yellow-500 focus:ring-yellow-500"
          />
          <span className="text-sm text-gray-700 group-hover:text-yellow-600 transition-colors">
            In Stock Only
          </span>
        </label>

        <label className="flex items-center gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={safeFilters.onSale}
            onChange={(e) => handleSaleChange(e.target.checked)}
            className="rounded border-gray-300 text-yellow-500 focus:ring-yellow-500"
          />
          <span className="text-sm text-gray-700 group-hover:text-yellow-600 transition-colors">
            On Sale
          </span>
        </label>
      </div>

      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="border-t border-gray-200 pt-4 mt-4">
          <h4 className="font-medium text-gray-900 mb-3">Active Filters</h4>
          <div className="flex flex-wrap gap-2">
            {safeFilters.category && (
              <span className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full flex items-center gap-1">
                Category: {getCategoryName(safeFilters.category)}
                <button
                  onClick={() => removeFilter('category')}
                  className="ml-1 hover:text-yellow-900 transition-colors"
                >
                  ×
                </button>
              </span>
            )}

            {safeFilters.subCategory && (
              <span className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full flex items-center gap-1">
                Subcategory: {getSubCategoryName(safeFilters.subCategory)}
                <button
                  onClick={() => removeFilter('subCategory')}
                  className="ml-1 hover:text-yellow-900 transition-colors"
                >
                  ×
                </button>
              </span>
            )}

            {safeFilters.brand && (
              <span className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full flex items-center gap-1">
                Brand: {safeFilters.brand}
                <button
                  onClick={() => removeFilter('brand')}
                  className="ml-1 hover:text-yellow-900 transition-colors"
                >
                  ×
                </button>
              </span>
            )}

            {safeFilters.color && (
              <span className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full flex items-center gap-1">
                Color: {getColorName(safeFilters.color)}
                <button
                  onClick={() => removeFilter('color')}
                  className="ml-1 hover:text-yellow-900 transition-colors"
                >
                  ×
                </button>
              </span>
            )}

            {Array.isArray(safeFilters.features) &&
              safeFilters.features.map((feature) => (
                <span
                  key={feature}
                  className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full flex items-center gap-1"
                >
                  {feature}
                  <button
                    onClick={() => removeFilter('features', feature)}
                    className="ml-1 hover:text-yellow-900 transition-colors"
                  >
                    ×
                  </button>
                </span>
              ))}

            {safeFilters.rating > 0 && (
              <span className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full flex items-center gap-1">
                Rating: {safeFilters.rating}+
                <button
                  onClick={() => removeFilter('rating')}
                  className="ml-1 hover:text-yellow-900 transition-colors"
                >
                  ×
                </button>
              </span>
            )}

            {safeFilters.inStock && (
              <span className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full flex items-center gap-1">
                In Stock
                <button
                  onClick={() => removeFilter('inStock')}
                  className="ml-1 hover:text-yellow-900 transition-colors"
                >
                  ×
                </button>
              </span>
            )}

            {safeFilters.onSale && (
              <span className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full flex items-center gap-1">
                On Sale
                <button
                  onClick={() => removeFilter('onSale')}
                  className="ml-1 hover:text-yellow-900 transition-colors"
                >
                  ×
                </button>
              </span>
            )}

            {(safeFilters.priceRange.min > 0 ||
              safeFilters.priceRange.max < 10000) && (
              <span className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full flex items-center gap-1">
                Price: ${safeFilters.priceRange.min} - $
                {safeFilters.priceRange.max}
                <button
                  onClick={() => removeFilter('priceRange')}
                  className="ml-1 hover:text-yellow-900 transition-colors"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductSidebar;
