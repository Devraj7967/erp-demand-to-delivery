import Customer from '../models/Customer.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildCustomerPayload } from '../services/customerService.js';
import { buildCompanyFilter } from '../utils/tenantUtils.js';

export const getCustomers = asyncHandler(async (req, res) => {
  const customers = await Customer.find(buildCompanyFilter(req.user)).sort({ createdAt: -1 });
  res.json(customers);
});

export const createCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.create({
    ...buildCustomerPayload(req.body),
    companyId: req.user.companyId._id
  });
  res.status(201).json(customer);
});

export const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!customer) {
    res.status(404);
    throw new Error('Customer not found.');
  }

  Object.assign(customer, buildCustomerPayload(req.body));
  await customer.save();

  res.json(customer);
});
