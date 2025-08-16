import APIService from "../services/APIService";
import { saveProduct, saveProducts } from "../stores/slices/productSlice";

export const fetchProducts = async (dispatch, filters) => {
  try {
    const response = await APIService.getWithParams('admin/product/products', filters);
    dispatch(saveProducts(response.products));
    return response;
  } catch (error) {
    return error;
  }
};

export const getProduct = async (dispatch, productId) => {
  try {
    const response = await APIService.get(`product/${productId}`);
    dispatch(saveProduct(response.product));
    return response;
  } catch (error) {
    return error;
  }
};

export const deleteProduct = async (productId) => {
  try {
    const response = await APIService.delete(`admin/product/${productId}`);
    return response;
  } catch (error) {
    return error;
  }
}

export const createProduct = async (productData) => {
  try {
    const response = await APIService.postForm('admin/product', productData);
    return response;
  } catch (error) {
    return error;
  }
}

export const getProductById = async (dispatch, id, params) => {
  try {
    const response = await APIService.getWithParams(`admin/product/${id}`, params)
    dispatch(saveProduct(response.product))
    return response;
  }catch(error) {
    return error
  }
}

export const fetchPublicProducts = async (filters) => {
  try {
    const response = await APIService.getWithParams(`general/public/products`, filters)
    return response;
  }catch(error) {
    return error
  }
}

export const createPublicProduct = async (data) => {
  try {
    const response = await APIService.postForm(`general/public/product`, data)
    return response;
  }catch(error) {
    return error
  }
}

export const updateProduct = async (id, data) => {
  try {
    const response = await APIService.putForm(`admin/product/${id}`, data)
    return response;
  }catch(error) {
    return error
  }
}