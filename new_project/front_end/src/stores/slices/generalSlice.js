import { createSlice } from '@reduxjs/toolkit';

const generalSlice = createSlice({
  name: 'general',
  initialState: {
    itemsPerPage: 10,
    status: 'idle',
  },
  reducers: {
    setItemsPerPage: (state, action) => {
      state.itemsPerPage = action.payload;
    },
  },
});

export const { setItemsPerPage } = generalSlice.actions;
export default generalSlice.reducer;
