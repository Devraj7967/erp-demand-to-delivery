import axiosInstance from './axiosInstance';

export const fetchPurchaseOrdersRequest = async () => {
  const { data } = await axiosInstance.get('/purchase-orders');
  return data;
};

export const createPurchaseOrderRequest = async (payload) => {
  const { data } = await axiosInstance.post('/purchase-orders', payload);
  return data;
};

export const confirmPurchaseOrderRequest = async (orderId) => {
  const { data } = await axiosInstance.post(`/purchase-orders/${orderId}/confirm`);
  return data;
};

export const receivePurchaseOrderRequest = async (orderId) => {
  const { data } = await axiosInstance.post(`/purchase-orders/${orderId}/receive`);
  return data;
};

