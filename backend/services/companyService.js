import Company from '../models/Company.js';
import Customer from '../models/Customer.js';
import ManufacturingOrder from '../models/ManufacturingOrder.js';
import Product from '../models/Product.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import SalesOrder from '../models/SalesOrder.js';
import User from '../models/User.js';
import { ROLES } from '../utils/constants.js';

const buildCompanyStats = async (companyId) => {
  const [
    userCount,
    activeUserCount,
    productCount,
    salesOrderCount,
    purchaseOrderCount,
    manufacturingOrderCount,
    customerCount
  ] = await Promise.all([
    User.countDocuments({ companyId, role: { $ne: ROLES.SUPER_ADMIN } }),
    User.countDocuments({ companyId, role: { $ne: ROLES.SUPER_ADMIN }, active: true }),
    Product.countDocuments({ companyId }),
    SalesOrder.countDocuments({ companyId }),
    PurchaseOrder.countDocuments({ companyId }),
    ManufacturingOrder.countDocuments({ companyId }),
    Customer.countDocuments({ companyId })
  ]);

  return {
    users: userCount,
    activeUsers: activeUserCount,
    products: productCount,
    salesOrders: salesOrderCount,
    purchaseOrders: purchaseOrderCount,
    manufacturingOrders: manufacturingOrderCount,
    customers: customerCount
  };
};

export const listCompaniesWithStats = async () => {
  const companies = await Company.find().sort({ createdAt: -1 });

  const items = await Promise.all(
    companies.map(async (company) => ({
      ...company.toObject(),
      stats: await buildCompanyStats(company._id)
    }))
  );

  return items;
};

export const updateCompanyStatus = async (companyId, status) => {
  const company = await Company.findById(companyId);

  if (!company) {
    throw new Error('Company not found.');
  }

  company.status = status;
  await company.save();

  return company;
};
