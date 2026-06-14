import axiosInstance from './axiosInstance';

export const fetchDashboardSummaryRequest = async () => {
  const { data } = await axiosInstance.get('/dashboard/summary');
  return data;
};

