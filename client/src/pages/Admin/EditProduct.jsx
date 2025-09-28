import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { productAPI, categoryAPI } from '../../service/api';
import { toast } from 'react-toastify';

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Form data structure
  const [formData, setFormData] = useState({
    title: '',
    sku: '',
    description: '',
    price: '',
    discountPrice: '',
    stock: '',
    category: '',
    subCategory: '', // Added subCategory field
    brand: '',
    tags: '',
    status: 'active',
    isFeatured: false,
    seo: {
      title: '',
      metaDescription: '',
      keywords: '',
    },
    specs: {
      modelName: '',
      color: '',
      productGrade: '',
      dimensions: '',
      itemWeight: '',
      material: '',
      maxSpeed: '',
      specialFeatures: '',
      targetAudience: '',
      maxHorsepower: '',
      powerSource: '',
      recommendedUses: '',
      resistanceMechanism: '',
      maxWeightRecommendation: '',
    },
  });

  // Images state
  const [images, setImages] = useState({
    mainImage: null,
    subImages: [],
    existingMainImage: null,
    existingSubImages: [],
    removedSubImages: [],
  });

  // Fetch product data and categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [categoriesData, productData] = await Promise.all([
          categoryAPI.getCategories(),
          productAPI.getProduct(id),
        ]);

        setCategories(categoriesData.categories);

        // Set form data from product
        const product = productData.product;
        setFormData({
          title: product.title || '',
          sku: product.sku || '',
          description: product.description || '',
          price: product.price || '',
          discountPrice: product.discountPrice || '',
          stock: product.stock || '',
          category: product.category?._id || '',
          subCategory: product.subCategory || '', // Set subCategory from product
          brand: product.brand || '',
          tags: product.tags ? product.tags.join(', ') : '',
          status: product.status || 'active',
          isFeatured: product.isFeatured || false,
          seo: {
            title: product.seo?.title || '',
            metaDescription: product.seo?.metaDescription || '',
            keywords: product.seo?.keywords
              ? product.seo.keywords.join(', ')
              : '',
          },
          specs: {
            modelName: product.specs?.modelName || '',
            color: product.specs?.color || '',
            productGrade: product.specs?.productGrade || '',
            dimensions: product.specs?.dimensions || '',
            itemWeight: product.specs?.itemWeight || '',
            material: product.specs?.material || '',
            maxSpeed: product.specs?.maxSpeed || '',
            specialFeatures: product.specs?.specialFeatures || '',
            targetAudience: product.specs?.targetAudience || '',
            maxHorsepower: product.specs?.maxHorsepower || '',
            powerSource: product.specs?.powerSource || '',
            recommendedUses: product.specs?.recommendedUuses || '',
            resistanceMechanism: product.specs?.resistanceMechanism || '',
            maxWeightRecommendation:
              product.specs?.maxWeightRecommendation || '',
          },
        });

        // Set existing images
        setImages((prev) => ({
          ...prev,
          existingMainImage: product.mainImage || null,
          existingSubImages: product.subImages || [],
        }));

        // Fetch subcategories if category is set
        if (product.category?._id) {
          try {
            const subCategoriesData = await categoryAPI.getSubCategories(
              product.category._id
            );
            setSubCategories(subCategoriesData.subcategories || []);
          } catch (error) {
            console.error('Failed to load subcategories:', error);
            setSubCategories([]);
          }
        }
      } catch (error) {
        console.error('Failed to load product data:', error);
        toast.error('Failed to load product data. Please try again.');
        navigate('/admin/products');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, navigate]);
  const IMG_URL = import.meta.env.VITE_IMG_URL;

  // Fetch subcategories when category changes
  useEffect(() => {
    const fetchSubCategories = async () => {
      if (!formData.category) {
        setSubCategories([]);
        setFormData((prev) => ({ ...prev, subCategory: '' }));
        return;
      }

      try {
        const data = await categoryAPI.getSubCategories(formData.category);
        setSubCategories(data.subcategories || []);
        // Reset subCategory when category changes
        setFormData((prev) => ({ ...prev, subCategory: '' }));
      } catch (error) {
        console.error('Failed to load subcategories:', error);
        setSubCategories([]);
      }
    };

    fetchSubCategories();
  }, [formData.category]);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name.startsWith('seo.')) {
      const seoField = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        seo: {
          ...prev.seo,
          [seoField]: value,
        },
      }));
    } else if (name.startsWith('specs.')) {
      const specField = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        specs: {
          ...prev.specs,
          [specField]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      }));
    }
  };

  // Handle image uploads
  const handleImageUpload = (e, type) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (type === 'mainImage') {
      setImages((prev) => ({ ...prev, mainImage: files[0] }));
    } else if (type === 'subImages') {
      // Limit to 4 sub images total (existing + new)
      const totalSubImages =
        images.existingSubImages.length + images.subImages.length;
      const remainingSlots = 4 - totalSubImages;

      if (remainingSlots > 0) {
        const filesToAdd = Array.from(files).slice(0, remainingSlots);
        setImages((prev) => ({
          ...prev,
          subImages: [...prev.subImages, ...filesToAdd],
        }));
      }
    }
  };

  // Remove existing sub image
  const removeExistingSubImage = (index) => {
    const imageToRemove = images.existingSubImages[index];
    setImages((prev) => ({
      ...prev,
      existingSubImages: prev.existingSubImages.filter((_, i) => i !== index),
      removedSubImages: [...prev.removedSubImages, imageToRemove._id],
    }));
  };

  // Remove new sub image
  const removeSubImage = (index) => {
    setImages((prev) => ({
      ...prev,
      subImages: prev.subImages.filter((_, i) => i !== index),
    }));
  };

  // Remove main image
  const removeMainImage = () => {
    setImages((prev) => ({
      ...prev,
      mainImage: null,
      existingMainImage: null,
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitting(true);

    try {
      const formDataToSend = new FormData();

      // Append basic product fields
      Object.keys(formData).forEach((key) => {
        if (key !== 'seo' && key !== 'specs') {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Append SEO fields
      Object.keys(formData.seo).forEach((key) => {
        if (formData.seo[key]) {
          if (key === 'keywords') {
            formData.seo[key]
              .split(',')
              .map((k) => k.trim())
              .forEach((k) => formDataToSend.append('seo[keywords][]', k));
          } else {
            formDataToSend.append(`seo[${key}]`, formData.seo[key]);
          }
        }
      });

      // Append specifications
      Object.keys(formData.specs).forEach((key) => {
        if (formData.specs[key])
          formDataToSend.append(`specs[${key}]`, formData.specs[key]);
      });

      // Append images
      if (images.mainImage)
        formDataToSend.append('mainImage', images.mainImage);
      images.subImages.forEach((file) =>
        formDataToSend.append('subImages', file)
      );

      // Handle removed images
      if (!images.existingMainImage) {
        formDataToSend.append('removeMainImage', 'true');
      }

      if (images.removedSubImages.length > 0) {
        images.removedSubImages.forEach((id) => {
          formDataToSend.append('removedSubImages[]', id);
        });
      }

      // Send to API
      const response = await productAPI.updateProduct(id, formDataToSend);
      toast.success(response.message);
      navigate('/admin/products');
    } catch (error) {
      console.error('Update error:', error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        toast.error(error.message || 'Failed to update product');
      }
    }

    setSubmitting(false);
  };

  // Fix image URL for display
  const fixImageUrl = (url) => {
    if (!url) return '/placeholder-image.jpg';
    if (url.startsWith('http')) return url;
    return `${IMG_URL}${url}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Edit Product</h2>
        <button
          onClick={() => navigate('/admin/products')}
          className="px-4 py-2 text-gray-600 hover:text-gray-800 flex items-center transition-colors duration-200"
        >
          <svg
            className="w-4 h-4 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Back to Products
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-lg p-6 border border-gray-100"
      >
        {/* Basic Information Section */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2 border-gray-200">
            Basic Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product Title *
                {errors.title && (
                  <span className="text-red-500 text-xs ml-1">
                    {errors.title}
                  </span>
                )}
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.title ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter product title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                SKU *
                {errors.sku && (
                  <span className="text-red-500 text-xs ml-1">
                    {errors.sku}
                  </span>
                )}
              </label>
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.sku ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter SKU"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand
              </label>
              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter brand name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category *
                {errors.category && (
                  <span className="text-red-500 text-xs ml-1">
                    {errors.category}
                  </span>
                )}
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.category ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Subcategory Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subcategory
              </label>
              <select
                name="subCategory"
                value={formData.subCategory}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={!formData.category || subCategories.length === 0}
              >
                <option value="">Select a subcategory</option>
                {subCategories.map((subCategory) => (
                  <option key={subCategory._id} value={subCategory._id}>
                    {subCategory.name}
                  </option>
                ))}
              </select>
              {formData.category && subCategories.length === 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  No subcategories available for this category
                </p>
              )}
              {!formData.category && (
                <p className="text-xs text-gray-500 mt-1">
                  Please select a category first
                </p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description *
              {errors.description && (
                <span className="text-red-500 text-xs ml-1">
                  {errors.description}
                </span>
              )}
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter product description"
            ></textarea>
            <p className="text-xs text-gray-500 mt-1">
              Minimum 20 characters required
            </p>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags
            </label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Separate tags with commas (e.g., tag1, tag2, tag3)"
            />
          </div>
        </div>

        {/* Pricing & Inventory Section */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2 border-gray-200">
            Pricing & Inventory
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price *
                {errors.price && (
                  <span className="text-red-500 text-xs ml-1">
                    {errors.price}
                  </span>
                )}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className={`w-full pl-7 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.price ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Discount Price
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                <input
                  type="number"
                  name="discountPrice"
                  value={formData.discountPrice}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="w-full pl-7 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stock *
                {errors.stock && (
                  <span className="text-red-500 text-xs ml-1">
                    {errors.stock}
                  </span>
                )}
              </label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleInputChange}
                min="0"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.stock ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter quantity"
              />
            </div>
          </div>
        </div>

        {/* Specifications Section */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2 border-gray-200">
            Specifications
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.keys(formData.specs).map((key) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {key
                    .replace(/([A-Z])/g, ' $1')
                    .replace(/^./, (str) => str.toUpperCase())}
                </label>
                <input
                  name={`specs.${key}`}
                  value={formData.specs[key]}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder={`Enter ${key
                    .replace(/([A-Z])/g, ' $1')
                    .toLowerCase()}`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Images Section */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2 border-gray-200">
            Product Images
          </h3>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Main Image *
              {errors.mainImage && (
                <span className="text-red-500 text-xs ml-1">
                  {errors.mainImage}
                </span>
              )}
            </label>

            {/* Existing main image */}
            {images.existingMainImage && (
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  Current Main Image:
                </p>
                <div className="relative inline-block">
                  <img
                    src={fixImageUrl(images.existingMainImage.url)}
                    alt="Current main product"
                    className="w-40 h-40 object-cover rounded-lg border border-gray-200"
                    onError={(e) => {
                      e.target.src = '/placeholder-image.jpg';
                    }}
                  />
                  <button
                    type="button"
                    onClick={removeMainImage}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors duration-200"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M6 18L18 6M6 6l12 12"
                      ></path>
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* New main image upload */}
            <div className="flex items-center">
              <label className="flex flex-col items-center justify-center w-40 h-40 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors duration-200">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <svg
                    className="w-8 h-8 mb-4 text-gray-400"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 20 16"
                  >
                    <path
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                    />
                  </svg>
                  <p className="mb-2 text-sm text-gray-500">
                    <span className="font-semibold">Click to upload</span>
                  </p>
                  <p className="text-xs text-gray-500">
                    PNG, JPG, GIF (MAX. 5MB)
                  </p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e, 'mainImage')}
                  accept="image/*"
                />
              </label>
              {images.mainImage && (
                <div className="ml-4 relative">
                  <img
                    src={URL.createObjectURL(images.mainImage)}
                    alt="New main product"
                    className="w-40 h-40 object-cover rounded-lg border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImages((prev) => ({ ...prev, mainImage: null }))
                    }
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors duration-200"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M6 18L18-6M6 6l12 12"
                      ></path>
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Additional Images (Max 4)
            </label>

            {/* Existing sub images */}
            {images.existingSubImages.length > 0 && (
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  Current Additional Images:
                </p>
                <div className="flex flex-wrap gap-4 mb-4">
                  {images.existingSubImages.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={fixImageUrl(image.url)}
                        alt={`Product sub ${index + 1}`}
                        className="w-40 h-40 object-cover rounded-lg border border-gray-200"
                        onError={(e) => {
                          e.target.src = '/placeholder-image.jpg';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => removeExistingSubImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors duration-200"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M6 18L18 6M6 6l12 12"
                          ></path>
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* New sub images */}
            <div className="flex flex-wrap gap-4">
              {images.subImages.map((image, index) => (
                <div key={index} className="relative">
                  <img
                    src={URL.createObjectURL(image)}
                    alt={`New product sub ${index + 1}`}
                    className="w-40 h-40 object-cover rounded-lg border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() => removeSubImage(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors duration-200"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M6 18L18 6M6 6l12 12"
                      ></path>
                    </svg>
                  </button>
                </div>
              ))}

              {images.existingSubImages.length + images.subImages.length <
                4 && (
                <label className="flex flex-col items-center justify-center w-40 h-40 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors duration-200">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <svg
                      className="w-8 h-8 mb-4 text-gray-400"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 20 16"
                    >
                      <path
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                      />
                    </svg>
                    <p className="text-sm text-gray-500">Add Image</p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e, 'subImages')}
                    accept="image/*"
                    multiple
                  />
                </label>
              )}
            </div>
          </div>
        </div>

        {/* SEO Section */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2 border-gray-200">
            SEO Settings
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                SEO Title
              </label>
              <input
                type="text"
                name="seo.title"
                value={formData.seo.title}
                onChange={handleInputChange}
                maxLength={60}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter SEO title"
              />
              <p className="text-xs text-gray-500 mt-1">
                {formData.seo.title.length}/60 characters
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Meta Description
              </label>
              <textarea
                name="seo.metaDescription"
                value={formData.seo.metaDescription}
                onChange={handleInputChange}
                rows={3}
                maxLength={160}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter meta description"
              ></textarea>
              <p className="text-xs text-gray-500 mt-1">
                {formData.seo.metaDescription.length}/160 characters
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Keywords
              </label>
              <input
                type="text"
                name="seo.keywords"
                value={formData.seo.keywords}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Separate keywords with commas"
              />
            </div>
          </div>
        </div>

        {/* Status & Options Section */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2 border-gray-200">
            Status & Options
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="flex items-center mt-6">
              <input
                type="checkbox"
                id="isFeatured"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label
                htmlFor="isFeatured"
                className="ml-2 block text-sm text-gray-9-00"
              >
                Feature this product
              </label>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-4 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2 bg-yellow-400 text-black rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center transition-colors duration-200"
          >
            {submitting && (
              <svg
                className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            )}
            {submitting ? 'Updating Product...' : 'Update Product'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;
