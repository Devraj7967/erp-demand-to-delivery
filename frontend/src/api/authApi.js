import axiosInstance from './axiosInstance';

export const registerCompanyRequest = async (payload) => {
  const { data } = await axiosInstance.post('/auth/register-company', payload);
  return data;
};

export const loginRequest = async (credentials) => {
  const { data } = await axiosInstance.post('/auth/login', credentials);
  return data;
};

export const getCurrentUserRequest = async () => {
  const { data } = await axiosInstance.get('/auth/me');
  return data;
};

export const logoutRequest = async () => {
  const { data } = await axiosInstance.post('/auth/logout');
  return data;
};
