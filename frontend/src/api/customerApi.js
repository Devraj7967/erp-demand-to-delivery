import axiosInstance from './axiosInstance';

export const fetchCustomersRequest = async () => {
  const { data } = await axiosInstance.get('/customers');
  return data;
};

export const createCustomerRequest = async (payload) => {
  const { data } = await axiosInstance.post('/customers', payload);
  return data;
};

export const updateCustomerRequest = async (customerId, payload) => {
  const { data } = await axiosInstance.put(`/customers/${customerId}`, payload);
  return data;
};

