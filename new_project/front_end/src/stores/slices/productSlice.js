import { createSlice } from '@reduxjs/toolkit';

const productSlice = createSlice({
  name: 'product',
  initialState: {
    product: {},
    status: 'idle',
    error: null,
    products: [],
  },
  reducers: {
    saveProduct: (state, action) => {
      state.product = action.payload;
    },
    removeProduct: (state) => {
      state.product = null;
    },
    saveProducts: (state, action) => {
      state.products = action.payload;
    },
    removeProducts: (state) => {
      state.products = null;
    },
  },
});

export const { saveProduct, removeProduct, saveProducts, removeProducts } = productSlice.actions;
export default productSlice.reducer;
