import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { categoryAPI } from '../../service/api';
import { toast } from 'react-toastify';

const EditCategory = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Form data structure
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true,
    seo: {
      title: '',
      description: '',
      keywords: '',
    },
    subCategories: [],
  });

  // Image state
  const [image, setImage] = useState({
    file: null,
    preview: null,
    existingImage: null,
  });

  // Fetch category data
  useEffect(() => {
    const fetchCategory = async () => {
      try {
        setLoading(true);
        const response = await categoryAPI.getCategory(id);
        const category = response.category;

        setFormData({
          name: category.name || '',
          description: category.description || '',
          isActive: category.isActive !== undefined ? category.isActive : true,
          seo: {
            title: category.seo?.title || '',
            description: category.seo?.description || '',
            keywords: category.seo?.keywords || '',
          },
          subCategories: category.subCategories || [],
        });

        if (category.image) {
          setImage((prev) => ({
            ...prev,
            existingImage: category.image,
          }));
        }
      } catch (error) {
        console.error('Failed to load category:', error);
        toast.error('Failed to load category data. Please try again.');
        navigate('/admin/categories');
      } finally {
        setLoading(false);
      }
    };

    fetchCategory();
  }, [id, navigate]);

  // Handle input changes for main form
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
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      }));
    }
  };

  // Handle sub-category changes
  const handleSubCategoryChange = (index, field, value) => {
    const updatedSubCategories = [...formData.subCategories];
    updatedSubCategories[index][field] = value;

    setFormData((prev) => ({
      ...prev,
      subCategories: updatedSubCategories,
    }));
  };

  // Add new sub-category
  const addSubCategory = () => {
    setFormData((prev) => ({
      ...prev,
      subCategories: [
        ...prev.subCategories,
        { name: '', slug: '', description: '', isActive: true },
      ],
    }));
  };
  const IMG_URL = import.meta.env.VITE_IMG_URL;

  // Remove sub-category
  const removeSubCategory = (index) => {
    const updatedSubCategories = [...formData.subCategories];
    updatedSubCategories.splice(index, 1);

    setFormData((prev) => ({
      ...prev,
      subCategories: updatedSubCategories,
    }));
  };

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImage({
      file,
      preview: URL.createObjectURL(file),
      existingImage: null,
    });
  };

  // Remove image
  const removeImage = () => {
    setImage({
      file: null,
      preview: null,
      existingImage: null,
    });
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Category name is required';

    // Validate sub-categories
    formData.subCategories.forEach((subCat, index) => {
      if (!subCat.name.trim()) {
        newErrors[`subCategory_${index}`] = 'Sub-category name is required';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  // Handle form submission - USE JSON APPROACH
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      // Create the update data object
      const updateData = {
        name: formData.name,
        description: formData.description,
        isActive: formData.isActive,
        seo: formData.seo,
        subCategories: formData.subCategories,
      };

      console.log('Sending update data:', updateData);

      // If there's a new image, use FormData, otherwise use JSON
      if (image.file) {
        const formDataToSend = new FormData();

        // Append the JSON data as a string
        formDataToSend.append('data', JSON.stringify(updateData));

        // Append the image file
        formDataToSend.append('image', image.file);

        const response = await categoryAPI.updateCategoryWithFormData(
          id,
          formDataToSend
        );
        toast.success(response.message);
      } else {
        // No image - send as JSON
        const response = await categoryAPI.updateCategory(id, updateData);
        toast.success(response.message);
      }

      navigate('/admin/categories');
    } catch (error) {
      console.error('Update category error:', error);
      toast.error(error.response?.data?.message || 'Failed to update category');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Edit Category</h2>
        <button
          onClick={() => navigate('/admin/categories')}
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
          Back to Categories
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

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category Name *
                {errors.name && (
                  <span className="text-red-500 text-xs ml-1">
                    {errors.name}
                  </span>
                )}
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter category name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter category description"
              ></textarea>
            </div>
          </div>
        </div>

        {/* Image Section */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2 border-gray-200">
            Category Image
          </h3>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category Image
            </label>

            <div className="flex items-center gap-4">
              {image.existingImage && (
                <div className="relative">
                  <img
                    src={`${IMG_URL}${image.existingImage.url}`}
                    alt="Current category"
                    className="w-40 h-40 object-cover rounded-lg border border-gray-200"
                    onError={(e) => {
                      e.target.src = '/placeholder-image.jpg';
                    }}
                  />
                  <button
                    type="button"
                    onClick={removeImage}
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
              )}

              {image.preview && (
                <div className="relative">
                  <img
                    src={image.preview}
                    alt="New category preview"
                    className="w-40 h-40 object-cover rounded-lg border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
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
              )}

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
                  onChange={handleImageUpload}
                  accept="image/*"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Sub-Categories Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4 border-b pb-2 border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">
              Sub-Categories
            </h3>
            <button
              type="button"
              onClick={addSubCategory}
              className="px-3 py-1 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors duration-200 text-sm"
            >
              + Add Sub-Category
            </button>
          </div>

          {formData.subCategories.length === 0 ? (
            <p className="text-gray-500 text-sm italic">
              No sub-categories added yet.
            </p>
          ) : (
            <div className="space-y-4">
              {formData.subCategories.map((subCat, index) => (
                <div
                  key={index}
                  className="p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-medium text-gray-700">
                      Sub-Category #{index + 1}
                    </h4>
                    <button
                      type="button"
                      onClick={() => removeSubCategory(index)}
                      className="text-red-500 hover:text-red-700 transition-colors duration-200"
                    >
                      <svg
                        className="w-5 h-5"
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

                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Name *
                        {errors[`subCategory_${index}`] && (
                          <span className="text-red-500 text-xs ml-1">
                            {errors[`subCategory_${index}`]}
                          </span>
                        )}
                      </label>
                      <input
                        type="text"
                        value={subCat.name}
                        onChange={(e) =>
                          handleSubCategoryChange(index, 'name', e.target.value)
                        }
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          errors[`subCategory_${index}`]
                            ? 'border-red-500'
                            : 'border-gray-300'
                        }`}
                        placeholder="Enter sub-category name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        value={subCat.description}
                        onChange={(e) =>
                          handleSubCategoryChange(
                            index,
                            'description',
                            e.target.value
                          )
                        }
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter sub-category description"
                      ></textarea>
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id={`subCatActive_${index}`}
                        checked={subCat.isActive}
                        onChange={(e) =>
                          handleSubCategoryChange(
                            index,
                            'isActive',
                            e.target.checked
                          )
                        }
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label
                        htmlFor={`subCatActive_${index}`}
                        className="ml-2 block text-sm text-gray-900"
                      >
                        Active
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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
                name="seo.description"
                value={formData.seo.description}
                onChange={handleInputChange}
                rows={3}
                maxLength={160}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter meta description"
              ></textarea>
              <p className="text-xs text-gray-500 mt-1">
                {formData.seo.description.length}/160 characters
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

        {/* Status Section */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2 border-gray-200">
            Status
          </h3>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              name="isActive"
              checked={formData.isActive}
              onChange={handleInputChange}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label
              htmlFor="isActive"
              className="ml-2 block text-sm text-gray-900"
            >
              Active Category
            </label>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-4 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => navigate('/admin/categories')}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center transition-colors duration-200"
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
            {submitting ? 'Updating Category...' : 'Update Category'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditCategory;
