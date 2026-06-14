import axiosInstance from './axiosInstance';

export const fetchCompaniesRequest = async () => {
  const { data } = await axiosInstance.get('/companies');
  return data;
};

export const updateCompanyStatusRequest = async (companyId, status) => {
  const { data } = await axiosInstance.patch(`/companies/${companyId}/status`, { status });
  return data;
};
