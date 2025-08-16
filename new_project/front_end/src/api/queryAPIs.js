import APIService from "../services/APIService";

export const submitQuery = async (queryData) => {
  try {
    const response = await APIService.post(`general/public/query`, queryData);
    return response;
  } catch (error) {
    return error;
  }
}

export const fetchQueries = async (filters) => {
  try {
    const response = await APIService.getWithParams('general/public/queries', filters);
    return response;
  } catch (error) {
    return error;
  }
};

export const updateQuery = async (id, data) => {
  try {
    const response = await APIService.put(`general/public/query/${id}`, data)
    return response;
  }catch(error) {
    return error
  }
}

export const deleteQuery = async (id) => {
  try {
    const response = await APIService.delete(`general/public/query/${id}`);
    return response;
  } catch (error) {
    return error;
  }
}

export const getQueryById = async (id, params) => {
  try {
    const response = await APIService.get(`general/public/query/${id}`, params)
    return response;
  }catch(error) {
    return error
  }
}

export const replyToQuery = async (id, data) => {
  try {
    const response = await APIService.post(`general/public/query/${id}/reply`, data)
    return response;
  }catch(error) {
    return error
  }
}
