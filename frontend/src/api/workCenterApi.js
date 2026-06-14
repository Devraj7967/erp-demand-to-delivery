import axiosInstance from './axiosInstance';

export const fetchWorkCentersRequest = async (params = {}) => {
  const { data } = await axiosInstance.get('/work-centers', { params });
  return data;
};

export const createWorkCenterRequest = async (payload) => {
  const { data } = await axiosInstance.post('/work-centers', payload);
  return data;
};

export const updateWorkCenterRequest = async (workCenterId, payload) => {
  const { data } = await axiosInstance.put(`/work-centers/${workCenterId}`, payload);
  return data;
};

export const deleteWorkCenterRequest = async (workCenterId) => {
  const { data } = await axiosInstance.delete(`/work-centers/${workCenterId}`);
  return data;
};
