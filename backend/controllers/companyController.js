import asyncHandler from '../utils/asyncHandler.js';
import { listCompaniesWithStats, updateCompanyStatus } from '../services/companyService.js';

export const getCompanies = asyncHandler(async (req, res) => {
  const companies = await listCompaniesWithStats();
  res.json(companies);
});

export const updateCompanyStatusById = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!['ACTIVE', 'SUSPENDED'].includes(status)) {
    res.status(400);
    throw new Error('Invalid company status.');
  }

  const company = await updateCompanyStatus(req.params.id, status);
  res.json(company);
});
