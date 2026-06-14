import axiosInstance from './axiosInstance';

export const fetchWorkOrdersRequest = async (params = {}) => {
  const { data } = await axiosInstance.get('/work-orders', { params });
  return data;
};

export const startWorkOrderRequest = async (workOrderId) => {
  const { data } = await axiosInstance.post(`/work-orders/${workOrderId}/start`);
  return data;
};

export const completeWorkOrderRequest = async (workOrderId) => {
  const { data } = await axiosInstance.post(`/work-orders/${workOrderId}/complete`);
  return data;
};
