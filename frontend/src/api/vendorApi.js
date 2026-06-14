import axiosInstance from './axiosInstance';

export const fetchVendorsRequest = async () => {
  const { data } = await axiosInstance.get('/vendors');
  return data;
};

export const createVendorRequest = async (payload) => {
  const { data } = await axiosInstance.post('/vendors', payload);
  return data;
};

export const updateVendorRequest = async (vendorId, payload) => {
  const { data } = await axiosInstance.put(`/vendors/${vendorId}`, payload);
  return data;
};

