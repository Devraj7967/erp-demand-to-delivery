import axiosInstance from './axiosInstance';

export const fetchManufacturingLookupsRequest = async () => {
  const { data } = await axiosInstance.get('/manufacturing-orders/lookups');
  return data;
};

export const fetchManufacturingOrdersRequest = async (params = {}) => {
  const { data } = await axiosInstance.get('/manufacturing-orders', { params });
  return data;
};

export const fetchManufacturingOrderByIdRequest = async (orderId) => {
  const { data } = await axiosInstance.get(`/manufacturing-orders/${orderId}`);
  return data;
};

export const createManufacturingOrderRequest = async (payload) => {
  const { data } = await axiosInstance.post('/manufacturing-orders', payload);
  return data;
};

export const updateManufacturingOrderRequest = async (orderId, payload) => {
  const { data } = await axiosInstance.put(`/manufacturing-orders/${orderId}`, payload);
  return data;
};

export const confirmManufacturingOrderRequest = async (orderId) => {
  const { data } = await axiosInstance.post(`/manufacturing-orders/${orderId}/confirm`);
  return data;
};

export const startManufacturingOrderRequest = async (orderId) => {
  const { data } = await axiosInstance.post(`/manufacturing-orders/${orderId}/start`);
  return data;
};

export const completeManufacturingOrderRequest = async (orderId) => {
  const { data } = await axiosInstance.post(`/manufacturing-orders/${orderId}/complete`);
  return data;
};

export const cancelManufacturingOrderRequest = async (orderId) => {
  const { data } = await axiosInstance.post(`/manufacturing-orders/${orderId}/cancel`);
  return data;
};
