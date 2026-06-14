import Vendor from '../models/Vendor.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildVendorPayload } from '../services/vendorService.js';
import { buildCompanyFilter } from '../utils/tenantUtils.js';

export const getVendors = asyncHandler(async (req, res) => {
  const vendors = await Vendor.find(buildCompanyFilter(req.user)).sort({ createdAt: -1 });
  res.json(vendors);
});

export const createVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.create({
    ...buildVendorPayload(req.body),
    companyId: req.user.companyId._id
  });
  res.status(201).json(vendor);
});

export const updateVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!vendor) {
    res.status(404);
    throw new Error('Vendor not found.');
  }

  Object.assign(vendor, buildVendorPayload(req.body));
  await vendor.save();

  res.json(vendor);
});
