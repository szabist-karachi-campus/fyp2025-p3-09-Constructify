import { createSlice } from '@reduxjs/toolkit';

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    admin: {},
    status: 'idle',
    error: null,
  },
  reducers: {
    saveAdmin: (state, action) => {
      state.admin = action.payload;
    },
    removeAdmin: (state) => {
      state.admin = {};
    },
  },
});

export const { saveAdmin, removeAdmin } = adminSlice.actions;
export default adminSlice.reducer;
