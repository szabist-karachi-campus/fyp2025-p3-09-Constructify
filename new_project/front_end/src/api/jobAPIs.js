import { getFromLocalStorage } from "../helpers/localStorageFile";
import APIService from "../services/APIService";
import { saveJob, saveJobs } from "../stores/slices/jobSlice";

const role = getFromLocalStorage('role')

export const submitJobApplication = async (id, params) => {
  try {
    const response = await APIService.postForm(`general/public/job/apply/${id}`, params)
    return response;
  }catch(error) {
    return error
  }
}

export const fetchPublicJobs = async (params) => {
  try {
    const response = await APIService.getWithParams('general/public/jobs', params)
    return response;
  }catch(error) {
    return error
  }
}

export const fetchPublicJobById = async (jobId) => {
  try {
    const response = await APIService.getWithParams(`general/public/jobs/${jobId}`)
    return response;
  } catch (error) {
    console.error('Error fetching job:', error);
    throw error;
  }
};

export const fetchJobs = async (dispatch, params) => {
  try {
    let paths = {admin: 'admin/job/jobs', company: 'company/job/jobs', user: 'user/job/jobs'};
    
    const response = await APIService.getWithParams(paths[role], params)
    dispatch(saveJobs(response.jobs))
    return response;
  }catch(error) {
    return error
  }
}

export const getJobById = async (dispatch, id, params) => {
  try {
    let paths = {admin: 'admin/job/', company: 'company/job/', user: 'user/job/'};

    const response = await APIService.getWithParams(`${paths[role]}${id}`, params)
    dispatch(saveJob(response.job))
    return response;
  }catch(error) {
    return error
  }
}

export const createJob = async (jobData) => {
  try {
    let paths = {admin: 'admin/job/', company: 'company/job/'};

    const response = await APIService.post(`${paths[role]}`, jobData);
    return response;
  } catch (error) {
    return error;
  }
}

export const updateJob = async (id, jobData) => {
  try {
    let paths = {admin: 'admin/job/', company: 'company/job/'};

    const response = await APIService.put(`${paths[role]}${id}`, jobData);
    return response;
  } catch (error) {
    return error;
  }
}

export const deleteJob = async (id) => {
  try {
    let paths = {admin: 'admin/job/', company: 'company/job/'};

    const response = await APIService.delete(`${paths[role]}${id}`);
    return response;
  } catch (error) {
    return error;
  }  
}
