import { createSlice } from '@reduxjs/toolkit';

const companySlice = createSlice({
  name: 'company',
  initialState: {
    company: {},
    status: 'idle',
    error: null,
    companies: [],
  },
  reducers: {
    saveCompany: (state, action) => {
      state.company = action.payload;
    },
    removeCompany: (state) => {
      state.company = {};
    },
    saveCompanies: (state, action) => {
      state.companies = action.payload
    }
  },
});

export const { saveCompany, removeCompany, saveCompanies } = companySlice.actions;
export default companySlice.reducer;
