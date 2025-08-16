import { saveObjectToLocalStorage, setToLocalStorage } from '../helpers/localStorageFile';
import APIService from '../services/APIService';
import { removeAdmin, saveAdmin } from '../stores/slices/adminSlice';

export const adminSignIn = async (dispatch, credentials) => {
  try {
    const response = await APIService.post('auth/admin/signin', credentials);
    dispatch(saveAdmin(response.admin));
    response?.success ? saveObjectToLocalStorage(response.admin) : null;
    response?.success ? setToLocalStorage('token', response.token) : null;
    return response;
  } catch (error) {
    return error;
  }
};

export const adminSignOut = async (dispatch) => {
  try {
    const response = await APIService.post('admins/signout');
    dispatch(removeAdmin())
    localStorage.clear();
    return response;
  } catch (error) {
    return error;
  }
};

export const getDashboardStats = async () => {
  try {
    const response = await APIService.get('admin/dashboard/stats');
    return response;
  } catch (error) {
    return error;
  }
};

export const getAdminProfile = async () => {
  try {
    const response = await APIService.get('admin/dashboard/profile');
    return response;
  } catch (error) {
    return error;
  }
};

export const updateAdminProfile = async (formData) => {
  try {
    const response = await APIService.putForm('admin/dashboard/profile/info', formData);
    return response;
  } catch (error) {
    return error;
  }
};

export const updateAdminPassword = async (formData) => {
  try {
    const response = await APIService.put('admin/dashboard/profile/password', formData);
    return response;
  } catch (error) {
    return error;
  }
};
