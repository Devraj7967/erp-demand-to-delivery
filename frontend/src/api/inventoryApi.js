import axiosInstance from './axiosInstance';

export const fetchInventoryRequest = async () => {
  const { data } = await axiosInstance.get('/inventory');
  return data;
};

export const createStockAdjustmentRequest = async (payload) => {
  const { data } = await axiosInstance.post('/inventory/adjust', payload);
  return data;
};

