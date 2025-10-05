// store/slices/cartSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { cartAPI } from '../../service/api';

// Fetch cart from backend
export const fetchCart = createAsyncThunk('cart/fetchCart', async () => {
  const response = await cartAPI.getCart();
  const items = response.items || response.data?.items || response || [];
  localStorage.setItem('cartItems', JSON.stringify(items));
  return items;
});

// Add item to cart
export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async (cartData) => {
    const response = await cartAPI.addToCart(cartData);
    const items = response.items || response.data?.items || response || [];
    localStorage.setItem('cartItems', JSON.stringify(items));
    return items;
  }
);

// Remove item from cart
export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (itemId) => {
    await cartAPI.removeCartItem(itemId);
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
    items: JSON.parse(localStorage.getItem('cartItems')) || [], // ✅ load from localStorage
    loading: false,
    error: null,
  },
  reducers: {
    clearCart: (state) => {
      state.items = [];
      localStorage.removeItem('cartItems');
    },
    // Optimistic add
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
          _id: Date.now().toString(),
          productId,
          quantity,
          product,
          price: product?.price || 0,
          discountPrice: product?.oldPrice || 0,
        });
      }

      // ✅ persist
      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },
    // Optimistic remove
    removeItemFromCart: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter(
        (item) =>
          item.product?._id !== productId &&
          item.productId !== productId &&
          item._id !== productId
      );

      // ✅ persist
      localStorage.setItem('cartItems', JSON.stringify(state.items));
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
        localStorage.setItem('cartItems', JSON.stringify(state.items));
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
        localStorage.setItem('cartItems', JSON.stringify(state.items));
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
        localStorage.setItem('cartItems', JSON.stringify(state.items));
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
        localStorage.setItem('cartItems', JSON.stringify(state.items));
      });
  },
});

export const { clearCart, addItemToCart, removeItemFromCart } =
  cartSlice.actions;

export default cartSlice.reducer;
