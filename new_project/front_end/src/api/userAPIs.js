import { saveObjectToLocalStorage, setToLocalStorage } from "../helpers/localStorageFile";
import APIService from "../services/APIService";
import { removeUser, saveUser, saveUsers } from "../stores/slices/userSlice";

export const userSignIn = async (dispatch, credentials) => {
  try {
    const response = await APIService.post('auth/user/signin', credentials);
    if(response.requiresVerification) {
      setToLocalStorage('verificationEmail', response.email);
      return response;
    }
    dispatch(saveUser(response.user));
    response?.success ? saveObjectToLocalStorage(response.user) : null;
    response?.success ? setToLocalStorage('token', response.token) : null;
    return response;
  } catch (error) {
    return error;
  }
};

export const userVerify = async (data) => {
  try{
    const response = await APIService.post('auth/user/verify', data);
    return response
  }
  catch (error) {
    return error;
  }
}

export const resendVerification = async (data) => {
  try{
    const response = await APIService.post('auth/user/resend', data);
    return response
  }
  catch (error) {
    return error;
  }
}

export const userSignUp = async (dispatch, userData) => {
  try {
    const response = await APIService.post('auth/user/signup', userData);
    dispatch(saveUser(response.user));
    response?.success ? setToLocalStorage('verificationEmail', response.user.email) : null;
    return response;
  } catch (error) {
    return error;
  }
};

export const userSignOut = async (dispatch) => {
  try {
    const response = await APIService.post('users/signout');
    dispatch(removeUser())
    localStorage.clear();
    return response;
  } catch (error) {
    return error;
  }
};

export const fetchUsers = async (dispatch, params) => {
  try {
    const response = await APIService.getWithParams(`admin/user/users`, params)
    dispatch(saveUsers(response.users))
    return response;
  }catch(error) {
    return error
  }
}

export const updateUser = async (id, data) => {
  try {
    const response = await APIService.putForm(`admin/user/${id}`, data)
    return response;
  }catch(error) {
    return error
  }
}

export const createUser = async (data) => {
  try {
    const response = await APIService.postForm('admin/user', data)
    return response;
  } catch(error) {
    return error;
  }
}

export const deleteUser = async (id) => {
  try {
    const response = await APIService.delete(`admin/user/${id}`)
    return response;
  }catch(error) {
    return error
  }
}

export const getUserById = async (dispatch, id, params) => {
  try {
    const response = await APIService.getWithParams(`admin/user/${id}`, params)
    dispatch(saveUser(response.user))
    return response;
  }catch(error) {
    return error
  }
}
