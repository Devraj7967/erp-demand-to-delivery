import axiosInstance from './axiosInstance';

export const fetchProductsRequest = async (params = {}) => {
  const { data } = await axiosInstance.get('/products', { params });
  return data;
};

export const createProductRequest = async (payload) => {
  const { data } = await axiosInstance.post('/products', payload);
  return data;
};

export const updateProductRequest = async (productId, payload) => {
  const { data } = await axiosInstance.put(`/products/${productId}`, payload);
  return data;
};

export const deleteProductRequest = async (productId) => {
  const { data } = await axiosInstance.delete(`/products/${productId}`);
  return data;
};

