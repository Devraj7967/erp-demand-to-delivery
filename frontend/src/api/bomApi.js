import axiosInstance from './axiosInstance';

export const fetchBoMsRequest = async (params = {}) => {
  const { data } = await axiosInstance.get('/boms', { params });
  return data;
};

export const fetchBoMByIdRequest = async (bomId) => {
  const { data } = await axiosInstance.get(`/boms/${bomId}`);
  return data;
};

export const createBoMRequest = async (payload) => {
  const { data } = await axiosInstance.post('/boms', payload);
  return data;
};

export const updateBoMRequest = async (bomId, payload) => {
  const { data } = await axiosInstance.put(`/boms/${bomId}`, payload);
  return data;
};

export const deleteBoMRequest = async (bomId) => {
  const { data } = await axiosInstance.delete(`/boms/${bomId}`);
  return data;
};
