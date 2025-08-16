import { createSlice } from '@reduxjs/toolkit';

const projectSlice = createSlice({
  name: 'project',
  initialState: {
    project: {},
    status: 'idle',
    error: null,
    projects: [],
  },
  reducers: {
    saveProject: (state, action) => {
      state.project = action.payload;
    },
    removeProject: (state) => {
      state.project = {};
    },
    saveProjects: (state, action) => {
      state.projects = action.payload;
    },
  },
});

export const { saveProject, removeProject, saveProjects } = projectSlice.actions;
export default projectSlice.reducer;
