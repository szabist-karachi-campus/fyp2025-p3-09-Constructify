import { createSlice } from '@reduxjs/toolkit';

const jobSlice = createSlice({
  name: 'job',
  initialState: {
    job: {},
    status: 'idle',
    error: null,
    jobs: [],
  },
  reducers: {
    saveJob: (state, action) => {
      state.job = action.payload;
    },
    removeJob: (state) => {
      state.job = null;
    },
    saveJobs: (state, action) => {
      state.jobs = action.payload;
    },
    removeJobs: (state) => {
      state.jobs = null;
    },
  },
});

export const { saveJob, removeJob, saveJobs, removeJobs } = jobSlice.actions;
export default jobSlice.reducer;
