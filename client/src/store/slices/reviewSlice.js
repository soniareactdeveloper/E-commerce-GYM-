import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { reviewAPI } from '../../service/api';

// Async thunks - FIXED to match your API endpoints
export const fetchReviews = createAsyncThunk(
  'reviews/fetchReviews',
  async ({ productId, page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const response = await reviewAPI.getProductReviews(
        productId,
        page,
        limit
      );
      return {
        reviews: response.reviews || response.data || [],
        page: response.page || page,
        pages: response.pages || 1,
        total: response.total || 0,
        productId,
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || 'Failed to fetch reviews'
      );
    }
  }
);

export const addReview = createAsyncThunk(
  'reviews/addReview',
  async ({ productId, reviewData }, { rejectWithValue }) => {
    try {
      const response = await reviewAPI.createReview(productId, reviewData);
      return response;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || 'Failed to add review'
      );
    }
  }
);

export const removeReview = createAsyncThunk(
  'reviews/removeReview',
  async (reviewId, { rejectWithValue }) => {
    try {
      await reviewAPI.deleteReview(reviewId);
      return reviewId;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || 'Failed to delete review'
      );
    }
  }
);

// Helper function to get initial state from localStorage
const getInitialState = () => {
  const storedItems = localStorage.getItem('reviewItem');
  const storedReviewCounts = localStorage.getItem('reviewCounts');

  return {
    items: storedItems ? JSON.parse(storedItems) : [],
    loading: false,
    error: null,
    page: 1,
    pages: 1,
    total: 0,
    currentProductId: null,
    reviewCounts: storedReviewCounts ? JSON.parse(storedReviewCounts) : {},
  };
};

// Slice
const reviewSlice = createSlice({
  name: 'reviews',
  initialState: getInitialState(),
  reducers: {
    clearReviews: (state) => {
      state.items = [];
      state.page = 1;
      state.pages = 1;
      state.total = 0;
      state.currentProductId = null;
      state.error = null;
      localStorage.removeItem('reviewItem');
      localStorage.removeItem('reviewCounts');
    },
    setReviewCount: (state, action) => {
      const { productId, count } = action.payload;
      state.reviewCounts[productId] = count;
      // Persist to localStorage
      localStorage.setItem('reviewCounts', JSON.stringify(state.reviewCounts));
    },
    // Add a new action to initialize review counts for multiple products
    initializeReviewCounts: (state, action) => {
      const reviewCounts = action.payload;
      state.reviewCounts = { ...state.reviewCounts, ...reviewCounts };
      localStorage.setItem('reviewCounts', JSON.stringify(state.reviewCounts));
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch reviews
      .addCase(fetchReviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.reviews || [];
        state.page = action.payload.page || 1;
        state.pages = action.payload.pages || 1;
        state.total = action.payload.total || 0;
        state.currentProductId = action.payload.productId;
        state.reviewCounts[action.payload.productId] =
          action.payload.total || 0;
        state.error = null;

        // Persist review counts to localStorage
        localStorage.setItem(
          'reviewCounts',
          JSON.stringify(state.reviewCounts)
        );
      })
      .addCase(fetchReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.items = [];
      })

      // Add review
      .addCase(addReview.pending, (state) => {
        state.error = null;
      })
      .addCase(addReview.fulfilled, (state, action) => {
        if (action.payload) {
          state.items = [action.payload, ...state.items];
          state.total += 1;
          const productId = action.payload.productId || state.currentProductId;
          if (productId) {
            state.reviewCounts[productId] =
              (state.reviewCounts[productId] || 0) + 1;
            // Persist review counts to localStorage
            localStorage.setItem(
              'reviewCounts',
              JSON.stringify(state.reviewCounts)
            );
          }
        }
        state.error = null;
        localStorage.setItem('reviewItem', JSON.stringify(state.items));
      })
      .addCase(addReview.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Remove review
      .addCase(removeReview.fulfilled, (state, action) => {
        const removedReview = state.items.find((r) => r._id === action.payload);
        state.items = state.items.filter(
          (review) => review._id !== action.payload
        );
        state.total = Math.max(0, state.total - 1);
        if (removedReview?.productId) {
          state.reviewCounts[removedReview.productId] = Math.max(
            0,
            (state.reviewCounts[removedReview.productId] || 1) - 1
          );
          // Persist review counts to localStorage
          localStorage.setItem(
            'reviewCounts',
            JSON.stringify(state.reviewCounts)
          );
        }
        state.error = null;
      })
      .addCase(removeReview.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearReviews, setReviewCount, initializeReviewCounts } =
  reviewSlice.actions;
export default reviewSlice.reducer;
