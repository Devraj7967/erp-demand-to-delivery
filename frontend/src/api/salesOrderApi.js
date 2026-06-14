import axiosInstance from './axiosInstance';

export const fetchSalesOrdersRequest = async () => {
  const { data } = await axiosInstance.get('/sales-orders');
  return data;
};

export const createSalesOrderRequest = async (payload) => {
  const { data } = await axiosInstance.post('/sales-orders', payload);
  return data;
};

export const confirmSalesOrderRequest = async (orderId) => {
  const { data } = await axiosInstance.post(`/sales-orders/${orderId}/confirm`);
  return data;
};

export const deliverSalesOrderRequest = async (orderId) => {
  const { data } = await axiosInstance.post(`/sales-orders/${orderId}/deliver`);
  return data;
};

