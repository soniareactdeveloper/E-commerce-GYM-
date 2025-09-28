// store/slices/cartSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { cartAPI } from '../../service/api';

// Fetch cart from backend
export const fetchCart = createAsyncThunk('cart/fetchCart', async () => {
  const response = await cartAPI.getCart();
  return response.items || response.data?.items || response;
});

// Add item to cart
export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async (cartData) => {
    const response = await cartAPI.addToCart(cartData);
    return response.items || response.data?.items || response;
  }
);

// Remove item from cart
export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (itemId) => {
    const response = await cartAPI.removeCartItem(itemId);
    console.log(response);
    return itemId; // Return the removed item ID
  }
);

// Update item quantity
export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ itemId, quantity }) => {
    const response = await cartAPI.updateCartItem(itemId, quantity);
    return { itemId, quantity, item: response };
  }
);

export const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearCart: (state) => {
      state.items = [];
    },
    // Add item locally for optimistic updates
    addItemToCart: (state, action) => {
      const { productId, quantity, product } = action.payload;
      const existingItem = state.items.find(
        (item) =>
          item.product?._id === productId ||
          item.productId === productId ||
          item._id === productId
      );

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.items.push({
          _id: Date.now().toString(), // Temporary ID
          productId,
          quantity,
          product,
          price: product?.price || 0,
          discountPrice: product?.oldPrice || 0,
        });
      }
    },
    // Remove item locally for optimistic updates
    removeItemFromCart: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter(
        (item) =>
          item.product?._id !== productId &&
          item.productId !== productId &&
          item._id !== productId
      );
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(addToCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        const itemId = action.payload;
        state.items = state.items.filter(
          (item) =>
            item._id !== itemId &&
            item.product?._id !== itemId &&
            item.productId !== itemId
        );
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        const { itemId, quantity } = action.payload;
        const item = state.items.find(
          (item) =>
            item._id === itemId ||
            item.product?._id === itemId ||
            item.productId === itemId
        );
        if (item) {
          item.quantity = quantity;
        }
      });
  },
});

export const { clearCart, addItemToCart, removeItemFromCart } =
  cartSlice.actions;

// Selectors
export const selectCartItems = (state) => state.cart.items;
export const selectCartLoading = (state) => state.cart.loading;
export const selectCartError = (state) => state.cart.error;
export const selectCartQuantity = (state) =>
  state.cart.items.reduce((total, item) => total + (item.quantity || 1), 0);

export const selectIsInCart = (state, productId) =>
  state.cart.items.some(
    (item) =>
      item.product?._id === productId ||
      item.productId === productId ||
      item._id === productId
  );

export const selectCartItemQuantity = (state, productId) => {
  const item = state.cart.items.find(
    (item) =>
      item.product?._id === productId ||
      item.productId === productId ||
      item._id === productId
  );
  return item ? item.quantity : 0;
};

export default cartSlice.reducer;
