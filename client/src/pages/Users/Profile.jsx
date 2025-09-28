import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  FaUser,
  FaEnvelope,
  FaEdit,
  FaSave,
  FaTimes,
  FaCamera,
  FaShieldAlt,
  FaStar,
  FaBell,
  FaCalendarAlt,
  FaShoppingBag,
  FaHeart,
  FaExclamationTriangle,
} from 'react-icons/fa';
import { userAPI, orderAPI, AuthService } from '../../service/api';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [userStats, setUserStats] = useState({
    totalOrders: 0,
    wishlistItems: 0,
  });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);

      // Fetch profile data
      const profileData = await userAPI.getProfile();
      setProfile(profileData);
      setFormData({
        name: profileData.name || '',
        email: profileData.email || '',
        phone: profileData.phone || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      // Fetch user stats concurrently
      await fetchUserStats();
    } catch (error) {
      console.error('Error fetching profile data:', error);
      handleApiError(error, 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserStats = async () => {
    try {
      // Fetch orders and wishlist concurrently
      const [ordersData, wishlistData] = await Promise.allSettled([
        orderAPI.getUserOrders(),
        userAPI.getWishlist(),
      ]);

      const stats = {
        totalOrders:
          ordersData.status === 'fulfilled' ? ordersData.value.length : 0,
        wishlistItems:
          wishlistData.status === 'fulfilled' ? wishlistData.value.length : 0,
      };

      setUserStats(stats);
    } catch (error) {
      console.error('Error fetching user stats:', error);
      // Don't show toast for stats errors as they're secondary data
    }
  };

  const handleApiError = (error, defaultMessage) => {
    const errorData = error.response?.data;

    if (errorData?.errors && Array.isArray(errorData.errors)) {
      // Handle array of errors (like password validation errors)
      const errorMessages = errorData.errors.join(', ');
      toast.error(errorMessages);
      setErrors({ form: errorMessages });
    } else if (errorData?.message) {
      // Handle single error message
      toast.error(errorData.message);
      setErrors({ form: errorData.message });
    } else if (errorData?.error) {
      // Handle error object
      toast.error(errorData.error);
      setErrors({ form: errorData.error });
    } else {
      // Handle generic error
      toast.error(defaultMessage);
      setErrors({ form: defaultMessage });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (activeTab === 'profile') {
      if (!formData.name.trim()) {
        newErrors.name = 'Name is required';
      }
      if (!formData.email.trim()) {
        newErrors.email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'Email is invalid';
      }
    }

    if (activeTab === 'security') {
      if (formData.newPassword && !formData.currentPassword) {
        newErrors.currentPassword =
          'Current password is required to change password';
      }
      if (formData.newPassword && formData.newPassword.length < 6) {
        newErrors.newPassword = 'Password must be at least 6 characters';
      }
      if (formData.newPassword !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSaving(true);
    setErrors({});

    try {
      let updateData = {};

      if (activeTab === 'profile') {
        updateData = {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
        };
      } else if (activeTab === 'security') {
        updateData = {
          currentPassword: formData.currentPassword,
          password: formData.newPassword,
        };
      }

      // Make API call
      await AuthService.updateProfile(updateData);

      // Refresh profile data
      const updatedProfile = await userAPI.getProfile();
      setProfile(updatedProfile);

      // Reset form state
      if (activeTab === 'security') {
        setFormData((prev) => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        }));
      }

      setEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      handleApiError(error, 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setErrors({});
    // Reset form data to original profile values
    setFormData({
      name: profile?.name || '',
      email: profile?.email || '',
      phone: profile?.phone || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
  };

  const getInitials = (name) => {
    return name
      ? name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : 'U';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-500 mx-auto"></div>
          <p className="mt-3 text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-md w-full">
          <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-8 rounded-2xl">
            <FaExclamationTriangle className="text-4xl mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Profile Not Found</h2>
            <p className="mb-6">Unable to load your profile information.</p>
            <button
              onClick={fetchProfileData}
              className="bg-yellow-500 text-gray-900 px-6 py-3 rounded-lg hover:bg-yellow-600 transition-colors font-medium"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl text-white p-6 mb-8">
          <div className="flex flex-col lg:flex-row items-center justify-between">
            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
              <div className="relative">
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-white text-xl sm:text-2xl font-bold shadow-2xl">
                  {getInitials(profile.name)}
                </div>
                <button className="absolute -bottom-2 -right-2 bg-white p-2 rounded-full shadow-lg border border-gray-200 hover:shadow-xl transition-all">
                  <FaCamera className="text-gray-600 text-xs" />
                </button>
              </div>
              <div className="text-center sm:text-left">
                <h1 className="text-2xl sm:text-3xl font-bold mb-2">
                  {profile.name}
                </h1>
                <p className="text-gray-300 flex items-center justify-center sm:justify-start gap-2 text-sm sm:text-base">
                  <FaEnvelope className="text-sm" />
                  {profile.email}
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3">
                  <span className="bg-yellow-500 bg-opacity-20 text-yellow-900 font-semibold px-3 py-1 rounded-full text-xs">
                    {profile.role === 'admin'
                      ? 'Administrator'
                      : 'Premium Member'}
                  </span>
                  <span className="text-gray-400 text-xs flex items-center gap-1">
                    <FaCalendarAlt className="text-xs" />
                    Joined {new Date(profile.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 lg:mt-0">
              <button
                onClick={() => setEditing(!editing)}
                className="flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-yellow-500 text-gray-900 rounded-lg hover:bg-yellow-600 transition-colors font-semibold text-sm sm:text-base"
              >
                {editing ? <FaTimes /> : <FaEdit />}
                {editing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Sidebar Stats */}
          <div className="xl:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FaStar className="text-yellow-500" />
                Account Summary
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Total Orders</p>
                    <p className="text-xl sm:text-2xl font-bold text-blue-600">
                      {userStats.totalOrders}
                    </p>
                  </div>
                  <FaShoppingBag className="text-blue-500 text-lg sm:text-xl" />
                </div>

                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Wishlist Items</p>
                    <p className="text-xl sm:text-2xl font-bold text-purple-600">
                      {userStats.wishlistItems}
                    </p>
                  </div>
                  <FaHeart className="text-purple-500 text-lg sm:text-xl" />
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="xl:col-span-3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="border-b border-gray-200">
                <nav className="flex overflow-x-auto">
                  {[
                    { id: 'profile', label: 'Profile', icon: FaUser },
                    { id: 'security', label: 'Security', icon: FaShieldAlt },
                    { id: 'preferences', label: 'Preferences', icon: FaBell },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setEditing(false);
                        setErrors({});
                      }}
                      className={`flex items-center gap-2 px-4 sm:px-6 py-4 border-b-2 transition-colors whitespace-nowrap flex-1 sm:flex-none justify-center min-w-[120px] ${
                        activeTab === tab.id
                          ? 'border-yellow-500 text-yellow-600 bg-yellow-50'
                          : 'border-transparent text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <tab.icon className="text-sm" />
                      <span className="text-sm font-medium">{tab.label}</span>
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-4 sm:p-6">
                {errors.form && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 text-sm flex items-center gap-2">
                      <FaExclamationTriangle />
                      {errors.form}
                    </p>
                  </div>
                )}

                <form onSubmit={handleSaveProfile}>
                  {activeTab === 'profile' && (
                    <div className="space-y-6">
                      <h4 className="text-lg font-semibold text-gray-900">
                        Personal Information
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Full Name *
                          </label>
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            disabled={!editing}
                            className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors ${
                              errors.name ? 'border-red-300' : 'border-gray-300'
                            }`}
                            required
                          />
                          {errors.name && (
                            <p className="mt-1 text-red-600 text-sm">
                              {errors.name}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email Address *
                          </label>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            disabled={!editing}
                            className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors ${
                              errors.email
                                ? 'border-red-300'
                                : 'border-gray-300'
                            }`}
                            required
                          />
                          {errors.email && (
                            <p className="mt-1 text-red-600 text-sm">
                              {errors.email}
                            </p>
                          )}
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            disabled={!editing}
                            className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors"
                            placeholder="Optional"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'security' && (
                    <div className="space-y-6">
                      <h4 className="text-lg font-semibold text-gray-900">
                        Security Settings
                      </h4>
                      <div className="grid grid-cols-1 gap-4 sm:gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Current Password
                          </label>
                          <input
                            type="password"
                            name="currentPassword"
                            value={formData.currentPassword}
                            onChange={handleInputChange}
                            disabled={!editing}
                            className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors ${
                              errors.currentPassword
                                ? 'border-red-300'
                                : 'border-gray-300'
                            }`}
                            placeholder="Enter current password"
                          />
                          {errors.currentPassword && (
                            <p className="mt-1 text-red-600 text-sm">
                              {errors.currentPassword}
                            </p>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              New Password
                            </label>
                            <input
                              type="password"
                              name="newPassword"
                              value={formData.newPassword}
                              onChange={handleInputChange}
                              disabled={!editing}
                              className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors ${
                                errors.newPassword
                                  ? 'border-red-300'
                                  : 'border-gray-300'
                              }`}
                              placeholder="Enter new password"
                            />
                            {errors.newPassword && (
                              <p className="mt-1 text-red-600 text-sm">
                                {errors.newPassword}
                              </p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Confirm New Password
                            </label>
                            <input
                              type="password"
                              name="confirmPassword"
                              value={formData.confirmPassword}
                              onChange={handleInputChange}
                              disabled={!editing}
                              className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors ${
                                errors.confirmPassword
                                  ? 'border-red-300'
                                  : 'border-gray-300'
                              }`}
                              placeholder="Confirm new password"
                            />
                            {errors.confirmPassword && (
                              <p className="mt-1 text-red-600 text-sm">
                                {errors.confirmPassword}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'preferences' && (
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">
                        Notification Preferences
                      </h4>
                      <p className="text-gray-600">
                        Notification preferences will be available soon.
                      </p>
                    </div>
                  )}

                  {editing && (
                    <div className="flex flex-col sm:flex-row gap-3 pt-6 mt-6 border-t border-gray-200">
                      <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors font-medium flex-1 sm:flex-none"
                      >
                        <FaSave />
                        {saving ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium flex-1 sm:flex-none"
                      >
                        <FaTimes />
                        Cancel
                      </button>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
