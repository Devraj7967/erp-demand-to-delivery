import axiosInstance from './axiosInstance';

export const fetchUsersRequest = async () => {
  const { data } = await axiosInstance.get('/users');
  return data;
};

export const createUserRequest = async (payload) => {
  const { data } = await axiosInstance.post('/users', payload);
  return data;
};

export const updateUserRequest = async (userId, payload) => {
  const { data } = await axiosInstance.put(`/users/${userId}`, payload);
  return data;
};

export const updateUserStatusRequest = async (userId, active) => {
  const { data } = await axiosInstance.patch(`/users/${userId}/status`, { active });
  return data;
};

export const resetUserPasswordRequest = async (userId, password) => {
  const { data } = await axiosInstance.post(`/users/${userId}/reset-password`, { password });
  return data;
};
