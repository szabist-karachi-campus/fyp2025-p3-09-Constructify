import { createSlice } from '@reduxjs/toolkit';

const userSlice = createSlice({
  name: 'user',
  initialState: {
    user: {},
    status: 'idle',
    error: null,
    users: [],
  },
  reducers: {
    saveUser: (state, action) => {
      state.user = action.payload;
    },
    removeUser: (state) => {
      state.user = {};
    },
    saveUsers: (state, action) => {
      state.users = action.payload
    }

  },
});

export const { saveUser, removeUser, saveUsers } = userSlice.actions;
export default userSlice.reducer;
