import axiosInstance from './axiosInstance';

export const fetchAuditLogsRequest = async (params = {}) => {
  const { data } = await axiosInstance.get('/audit-logs', { params });
  return data;
};
