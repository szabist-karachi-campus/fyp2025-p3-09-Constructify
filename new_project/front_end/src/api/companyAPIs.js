import { removeCompany, saveCompanies, saveCompany } from '../stores/slices/companySlice';
import { saveObjectToLocalStorage, setToLocalStorage } from '../helpers/localStorageFile';
import APIService from '../services/APIService';

export const companySignIn = async (dispatch, credentials) => {
  try {
    const response = await APIService.post('auth/company/signin', credentials);
    dispatch(saveCompany(response.company));
    response?.success ? saveObjectToLocalStorage(response.company) : null;
    response?.success ? setToLocalStorage('token', response.token) : null;
    return response;
  } catch (error) {
    return error;
  }
};

export const companyVerify = async (data) => {
  try{
    const response = await APIService.post('auth/company/verify', data);
    return response
  }
  catch (error) {
    return error;
  }
}

export const resendVerification = async (data) => {
  try{
    const response = await APIService.post('auth/company/resend', data);
    return response
  }
  catch (error) {
    return error;
  }
}

export const companySignUp = async (dispatch, companyData) => {
  try {
    const response = await APIService.post('auth/company/signup', companyData);
    dispatch(saveCompany(response.company));
    response?.success ? setToLocalStorage('verificationEmail', response.company.email) : null;
    return response;
  } catch (error) {
    return error;
  }
};

export const companySignOut = async (dispatch) => {
  try {
    const response = await APIService.post('companies/signout');
    dispatch(removeCompany())
    localStorage.clear();
    return response;
  } catch (error) {
    return error;
  }
};

export const fetchCompanies = async (dispatch, params) => {
  try {
    const response = await APIService.getWithParams(`admin/company/companies`, params)
    dispatch(saveCompanies(response.companies))
    return response;
  }catch(error) {
    return error
  }
}

export const getCompanyById = async (dispatch, id, params) => {
  try {
    const response = await APIService.getWithParams(`admin/company/${id}`, params)
    dispatch(saveCompany(response.company))
    return response;
  }catch(error) {
    return error
  }
}

export const createCompany = async (data) => {
  try {
    const response = await APIService.postForm(`admin/company`, data)
    return response;
  }catch(error) {
    return error
  }
}

export const updateCompany = async (id, data) => {
  try {
    const response = await APIService.putForm(`admin/company/${id}`, data)
    return response;
  }catch(error) {
    return error
  }
}

export const deleteCompany = async (id) => {
  try {
    const response = await APIService.delete(`admin/company/${id}`)
    return response;
  }catch(error) {
    return error
  }
}

export const getCompaniesAsOption = async () => {
  try {
    const response = await APIService.get('/admin/company/options')
    return response;
  }catch(error) {
    return error;
  }
}

export const getCompanyProfile = async () => {
  try {
    const response = await APIService.get('company/dashboard/profile');
    return response;
  } catch (error) {
    return error;
  }
};

export const updateCompanyProfile = async (formData) => {
  try {
    const response = await APIService.putForm('company/dashboard/profile/info', formData);
    return response;
  } catch (error) {
    return error;
  }
};

export const updateCompanyPassword = async (formData) => {
  try {
    const response = await APIService.put('company/dashboard/profile/password', formData);
    return response;
  } catch (error) {
    return error;
  }
};
