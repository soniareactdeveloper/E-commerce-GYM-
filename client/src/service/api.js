import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:9000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = token;
    }
    return config;
  },
  (err) => {
    return Promise.reject(err);
  }
);

export const AuthService = {
  register: async (userData) => {
    const res = await api.post('/register', userData);
    console.log(userData);
    return res.data;
  },
  login: async (userData) => {
    const res = await api.post('/login', userData);
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data));
    }
    return res.data;
  },
  forgotPassword: async (email) => {
    const res = await api.post('/forget-pass', { email });
    return res.data;
  },
  verifyOtp: async (email, otp) => {
    const res = await api.post('/otp-verify', { email, otp });
    return res.data;
  },
  resetPassword: async (data) => {
    // expects { email, otp, newPassword }
    const res = await api.post('/reset-pass', data);
    return res.data;
  },
  updateProfile: async (data) => {
    const res = await api.put('/update-profile', data, {
      withCredentials: true,
    });
    return res.data;
  },
  logout: async () => {
    const res = await api.post('/logout');
    return res.data;
  },
};

// Product API calls
export const productAPI = {
  // Get all products with pagination
  getProducts: async (page = 1, limit = 10) => {
    try {
      const response = await api.get(`/products?page=${page}&limit=${limit}`);
      return response.data; // contains { products, page, limit, totalPages, totalProducts }
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get single product by slug
  getProduct: async (slug) => {
    try {
      const response = await api.get(`/products/${slug}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Create new product
  createProduct: async (formData) => {
    try {
      const response = await api.post('/products', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Update product
  updateProduct: async (id, updates) => {
    try {
      const response = await api.put(`/products/${id}`, updates);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Delete product
  deleteProduct: async (id) => {
    try {
      const response = await api.delete(`/products/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};

// Category API calls
export const categoryAPI = {
  // Get all categories
  getCategories: async () => {
    try {
      const response = await api.get('/categories');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get single category by ID
  getCategory: async (id) => {
    try {
      const response = await api.get(`/categories/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get subcategories for a specific category
  getSubCategories: async (categoryId) => {
    try {
      const response = await api.get(`/categories/${categoryId}/subcategories`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Create new category
  createCategory: async (categoryData) => {
    try {
      const response = await api.post('/categories', categoryData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Update category
  updateCategory: async (id, data) => {
    try {
      const response = await api.put(`/categories/${id}`, data, {
        headers: {
          'Content-Type':
            data instanceof FormData
              ? 'multipart/form-data'
              : 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Delete category
  deleteCategory: async (id) => {
    try {
      const response = await api.delete(`/categories/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};

//Admin API calls
export const adminAPI = {
  getStats: async () => {
    try {
      const response = await api.get('/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get all orders
  getAllOrders: async () => {
    try {
      const response = await api.get('/orders');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Update order status
  updateOrderStatus: async (orderId, status) => {
    try {
      const response = await api.put(`/orders/${orderId}/status`, { status });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Delete user
  deleteUser: async (userId) => {
    try {
      const response = await api.delete(`/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get all users
  getAllUsers: async () => {
    try {
      const response = await api.get('/users');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};

// Orders API calls
export const orderAPI = {
  // Create new order (POST /orders)
  createOrder: async (orderData) => {
    try {
      const response = await api.post('/orders', orderData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get all orders (Admin) (GET /orders)
  getAllOrders: async () => {
    try {
      const response = await api.get('/orders');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get logged-in user orders (GET /user/orders)
  getUserOrders: async () => {
    try {
      const response = await api.get('/user/orders');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get single order by ID (GET /orders/:id)
  getOrderById: async (id) => {
    try {
      const response = await api.get(`/orders/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Update order status (Admin) (PUT /orders/:id/status)
  updateOrderStatus: async (id, status, location) => {
    try {
      const response = await api.put(`/orders/${id}/status`, {
        status,
        location,
      });
      console.log(response.data);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Delete order (Admin) (DELETE /orders/:id)
  deleteOrder: async (id) => {
    try {
      const response = await api.delete(`/orders/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};

// User API calls
export const userAPI = {
  // Get user profile
  getProfile: async () => {
    const response = await api.get('/profile');
    return response.data;
  },

  // Get all user orders
  getOrders: async () => {
    const response = await api.get('/user/orders');
    return response.data;
  },

  // Get order details by ID
  getOrderById: async (orderId) => {
    const response = await api.get(`/user/orders/${orderId}`);
    return response.data;
  },

  // Get user wishlist
  getWishlist: async () => {
    const response = await api.get('/wishlist');
    return response.data;
  },

  // Toggle wishlist (add/remove product)
  toggleWishlist: async (productId) => {
    const response = await api.post('/wishlist', { productId });
    return response.data;
  },
};

//  Cart API calls
export const cartAPI = {
  // Get user's cart
  getCart: async () => {
    try {
      const response = await api.get('/cart');
      console.log(response.data);
      return response.data;
    } catch (error) {
      console.error('Get cart error:', error);
      throw error.response?.data || error;
    }
  },

  // Add item to cart
  addToCart: async (cartData) => {
    try {
      const response = await api.post('/cart', cartData);
      console.log(response.data);
      return response.data;
    } catch (error) {
      console.error('Add to cart error:', error);
      throw error.response?.data || error;
    }
  },

  // Update cart item quantity
  updateCartItem: async (itemId, quantity) => {
    try {
      const response = await api.put(`/cart/item/${itemId}`, { quantity });
      return response.data;
    } catch (error) {
      console.error('Update cart item error:', error);
      throw error.response?.data || error;
    }
  },

  // Remove item from cart
  removeCartItem: async (itemId) => {
    try {
      const response = await api.delete(`/cart/item/${itemId}`);
      return response.data;
    } catch (error) {
      console.error('Remove cart item error:', error);
      throw error.response?.data || error;
    }
  },

  // Apply coupon
  applyCoupon: async (couponData) => {
    try {
      const response = await api.post('/cart/coupon', couponData);
      return response.data;
    } catch (error) {
      console.error('Apply coupon error:', error);
      throw error.response?.data || error;
    }
  },
};

// Review API calls
export const reviewAPI = {
  // Create a review
  createReview: async (productId, reviewData) => {
    const res = await api.post(`/review/${productId}`, reviewData);
    console.log(res.data);
    return res.data;
  },

  // Get product reviews with pagination
  getProductReviews: async (productId, page = 1, limit = 5) => {
    // Pass page and limit as query parameters
    const res = await api.get(
      `/review/${productId}?page=${page}&limit=${limit}`
    );
    console.log(res.data);
    return res.data;
  },

  // Delete a review
  deleteReview: async (reviewId) => {
    const res = await api.delete(`/review/${reviewId}`);
    return res.data;
  },
};
