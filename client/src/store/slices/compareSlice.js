// store/slices/compareSlice.js
import { createSlice } from '@reduxjs/toolkit';

const compareSlice = createSlice({
  name: 'compare',
  initialState: {
    items: JSON.parse(localStorage.getItem('compareItems')) || [],
  },
  reducers: {
    toggleCompare: (state, action) => {
      const product = action.payload;
      const exists = state.items.find(
        (item) => (item.id || item._id) === (product.id || product._id)
      );

      if (exists) {
        state.items = state.items.filter(
          (item) => (item.id || item._id) !== (product.id || product._id)
        );
      } else {
        state.items.push(product);
      }

      // Save to localStorage
      localStorage.setItem('compareItems', JSON.stringify(state.items));
    },
    clearCompare: (state) => {
      state.items = [];
      localStorage.removeItem('compareItems');
    },
  },
});

export const { toggleCompare, clearCompare } = compareSlice.actions;
export default compareSlice.reducer;
