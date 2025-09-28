import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../store/slices/cartSlice';
import wishlistReducer from '../store/slices/wishListSlice';
import reviewReducer from '../store/slices/reviewSlice';
import authReducer from '../store/slices/authSlice';
import compareReducer from '../store/slices/compareSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    reviews: reviewReducer,
    compare: compareReducer,
  },
});

export default store;
