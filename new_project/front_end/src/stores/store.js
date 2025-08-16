import { combineReducers, configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import companyReducer from './slices/companySlice';
import adminReducer from './slices/adminSlice';
import projectReducer from './slices/projectSlice';
import generalReducer from './slices/generalSlice';
import productReducer from './slices/productSlice';
import jobReducer from './slices/jobSlice';

const rootReducer = combineReducers({
  user: userReducer,
  company: companyReducer,
  admin: adminReducer,
  project: projectReducer,
  // general: generalReducer,
  product: productReducer,
  job: jobReducer,
});

const store = configureStore({
  reducer: rootReducer,
});

export default store;