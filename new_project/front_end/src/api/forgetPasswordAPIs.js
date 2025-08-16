import APIService from "../services/APIService";

export const requestPasswordReset = async (data) => {
  try {
    const response = await APIService.post('auth/forget/request-reset', data);
    return response;
  } catch (error) {
    return error;
  }
}

export const verifyToken = async (data) => {
  try {
    const response = await APIService.post('auth/forget/verify-token', data);
    return response;
  } catch (error) {
    return error;
  }
}

export const resetPassword = async (data) => {
  try {
    const response = await APIService.post('auth/forget/reset-password', data);
    return response;
  } catch (error) {
    return error;
  }
}