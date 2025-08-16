import axios from "axios";
import { getFromLocalStorage, removeFromLocalStorage, setToLocalStorage } from "../helpers/localStorageFile";

class ApiService {
  static BASE_URL = import.meta.env.VITE_BASE_URL;
  token = null;
  
  constructor() {
    this.token = localStorage.getItem("token");
    this.axiosInstance = axios.create({
      baseURL: ApiService.BASE_URL,
    });

    this.setAuthHeader();

    this.axiosInstance.interceptors.request.use(
      (config) => {
        this.setAuthHeader(config);
        return config;
      },
      (error) => Promise.reject(error)
    );
  }

  setAuthHeader(config = null) {
    const token = getFromLocalStorage("token");
    if (token) {
      if (config) {
        config.headers["Authorization"] = `Bearer ${token}`;
      } else {
        this.axiosInstance.defaults.headers["Authorization"] = `Bearer ${token}`;
      }
    } else {
      if (config) {
        delete config.headers["Authorization"];
      }
    }
  }

  getToken() {
    this.token = getFromLocalStorage("token");
    this.setAuthHeader();
  }

  saveToken(token) {
    setToLocalStorage("token", token);
    this.token = token;
    this.setAuthHeader();
  }

  removeToken() {
    removeFromLocalStorage("token");
    this.token = null;
    this.setAuthHeader();
  }

  handleApiError(error) {
    if (error.response) {
      const errorStatus = error.response.status;
      if (
        errorStatus === 401 &&
        !(
          (window.location.pathname === "/auth/user/signin") 
          || (window.location.pathname === "/auth/company/signin") 
          || (window.location.pathname === "/auth/admin/signin")
        )
      ) {
        this.removeToken();
        window.location.href = "/auth/user/signin";
      } 
    }
    return error;
  }

  async get(endpoint) {
    try {
      const response = await this.axiosInstance.get(endpoint);
      return response.data;
    } catch (error) {
      return this.handleApiError(error);
    }
  }

  async getWithParams(endpoint, params) {
    try {
      const parameter = params || {};
      const response = await this.axiosInstance.get(
        endpoint, {params: parameter}
      );
      return response.data;
    } catch (error) {
      return this.handleApiError(error);
    }
  }

  async post(endpoint, data) {
    try {
      const response = await this.axiosInstance.post(endpoint, data);
      return response.data;
    } catch (error) {
      return this.handleApiError(error);
    }
  }

  async postForm(endpoint, formData) {
    try {
      const response = await this.axiosInstance.post(endpoint, formData, {
        headers: {
          ...this.axiosInstance.defaults.headers.common,
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      return this.handleApiError(error);
    }
  }  

  async put(endpoint, data) {
    try {
      const response = await this.axiosInstance.put(endpoint, data);
      return response.data;
    } catch (error) {
      return this.handleApiError(error);
    }
  }

  async putForm(endpoint, formData) {
    try {
      const response = await this.axiosInstance.put(endpoint, formData, {
        headers: {
          ...this.axiosInstance.defaults.headers.common,
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      return this.handleApiError(error);
    }
  }  

  async delete(endpoint) {
    try {
      const response = await this.axiosInstance.delete(endpoint);
      return response.data;
    } catch (error) {
      return this.handleApiError(error);
    }
  }
}

export default new ApiService();
