import { getFromLocalStorage } from "../helpers/localStorageFile";
import APIService from "../services/APIService";
import { saveProject, saveProjects } from "../stores/slices/projectSlice";

const role = getFromLocalStorage('role')

export const fetchPublicProjects = async () => {
  try {
    const response = await APIService.get('general/public/projects')
    return response;
  }catch(error) {
    return error
  }
}

export const fetchPublicProject = async (id) => {
  try {
    const response = await APIService.get(`general/public/project/${id}`)
    return response;
  }catch(error) {
    return error
  }
}


export const submitBid = async (id, bidData) => {
  try {
    const response = await APIService.post(`general/public/project/${id}/bid`, bidData)
    return response;
  } catch (error) {
    throw error
  }
};

export const fetchProjects = async (dispatch, params) => {
  try {
      let paths = {admin: 'admin/project/projects', company: 'company/project/projects'};
    
    const response = await APIService.getWithParams(paths[role], params)
    dispatch(saveProjects(response.projects))
    return response;
  }catch(error) {
    return error
  }
}

export const getProject = async (dispatch, projectId) => {
  try {
    let paths = {admin: 'admin/project/', company: 'company/project/'};

    const response = await APIService.get(`${paths[role]}${projectId}`);
    dispatch(saveProject(response.project));
    return response;
  } catch (error) {
    return error;
  }
};

export const deleteProject = async (projectId) => {
  try {
    let paths = {admin: 'admin/project/', company: 'company/project/'};

    const response = await APIService.delete(`${paths[role]}${projectId}`);
    return response;
  } catch (error) {
    return error;
  }
}

export const createProject = async (projectData) => {
  try {
    let paths = {admin: 'admin/project', company: 'company/project'};

    const response = await APIService.postForm(`${paths[role]}`, projectData);
    
    if(response.status && response.status >= 300) {
      return response.response.data
    }
    return response;
  } catch (error) {
    return error;
  }
}

export const getProjectById = async (dispatch, id, params) => {
  try {
    let paths = {admin: 'admin/project/', company: 'company/project/'};
   
    const response = await APIService.getWithParams(`${paths[role]}${id}`, params)
    dispatch(saveProject(response.project))
    return response;
  }catch(error) {
    return error
  }
}

export const updateProject = async (id, data) => {
  try {
    let paths = {admin: 'admin/project/', company: 'company/project/'};
    
    const response = await APIService.putForm(`${paths[role]}${id}`, data)
    return response;
  }catch(error) {
    return error
  }
}

export const getProjectsAsOption = async () => {
  try {
    const response = await APIService.get('/company/project/options')
    return response;
  }catch(error) {
    return error;
  }
}