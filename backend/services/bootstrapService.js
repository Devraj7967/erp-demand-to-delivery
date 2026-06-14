import AuditLog from '../models/AuditLog.js';
import BoM from '../models/BoM.js';
import Company from '../models/Company.js';
import Customer from '../models/Customer.js';
import ManufacturingOrder from '../models/ManufacturingOrder.js';
import Product from '../models/Product.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import SalesOrder from '../models/SalesOrder.js';
import StockLedger from '../models/StockLedger.js';
import User from '../models/User.js';
import Vendor from '../models/Vendor.js';
import WorkCenter from '../models/WorkCenter.js';
import WorkOrder from '../models/WorkOrder.js';
import { ROLES } from '../utils/constants.js';

const LEGACY_ROLE_MAP = {
  Admin: ROLES.COMPANY_ADMIN,
  'Sales User': ROLES.SALES_USER,
  'Purchase User': ROLES.PURCHASE_USER,
  'Manufacturing User': ROLES.MANUFACTURING_USER,
  'Inventory Manager': ROLES.INVENTORY_MANAGER,
  'Business Owner': ROLES.BUSINESS_OWNER
};

const TENANT_MODELS = [
  Product,
  SalesOrder,
  PurchaseOrder,
  ManufacturingOrder,
  WorkOrder,
  BoM,
  StockLedger,
  AuditLog,
  Customer,
  Vendor,
  WorkCenter
];

const ensureLegacyCompany = async () => {
  const companylessUserCount = await User.countDocuments({
    role: { $ne: ROLES.SUPER_ADMIN },
    $or: [{ companyId: { $exists: false } }, { companyId: null }]
  });

  const companylessDataCounts = await Promise.all(
    TENANT_MODELS.map((Model) =>
      Model.countDocuments({
        $or: [{ companyId: { $exists: false } }, { companyId: null }]
      })
    )
  );

  const hasLegacyData = companylessUserCount > 0 || companylessDataCounts.some((count) => count > 0);

  if (!hasLegacyData) {
    return null;
  }

  let company = await Company.findOne({ email: 'legacy-company@erp.local' });

  if (!company) {
    company = await Company.create({
      name: 'Legacy ERP Company',
      email: 'legacy-company@erp.local',
      phone: '',
      status: 'ACTIVE',
      subscriptionStatus: 'MIGRATED'
    });
  }

  return company;
};

const backfillUsers = async (companyId) => {
  const users = await User.find({
    role: { $ne: ROLES.SUPER_ADMIN },
    $or: [{ companyId: { $exists: false } }, { companyId: null }]
  });

  for (const user of users) {
    user.companyId = companyId;
    user.role = LEGACY_ROLE_MAP[user.role] || user.role || ROLES.BUSINESS_OWNER;

    if (!user.active && user.active !== false) {
      user.active = true;
    }

    await user.save();
  }
};

const backfillTenantModels = async (companyId) => {
  await Promise.all(
    TENANT_MODELS.map((Model) =>
      Model.updateMany(
        {
          $or: [{ companyId: { $exists: false } }, { companyId: null }]
        },
        {
          $set: { companyId }
        }
      )
    )
  );
};

const ensureSuperAdmin = async () => {
  const existingSuperAdmin = await User.findOne({ role: ROLES.SUPER_ADMIN });

  if (existingSuperAdmin) {
    return;
  }

  const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD?.trim();

  if (!email || !password) {
    console.warn('SUPER_ADMIN bootstrap skipped because SUPER_ADMIN_EMAIL or SUPER_ADMIN_PASSWORD is missing.');
    return;
  }

  await User.create({
    name: 'System Super Admin',
    email,
    password,
    role: ROLES.SUPER_ADMIN,
    active: true,
    companyId: null
  });

  console.log('SUPER_ADMIN account created from environment variables.');
};

const syncIndexes = async () => {
  await Promise.all([
    Product.syncIndexes(),
    SalesOrder.syncIndexes(),
    PurchaseOrder.syncIndexes(),
    ManufacturingOrder.syncIndexes(),
    BoM.syncIndexes(),
    WorkCenter.syncIndexes(),
    User.syncIndexes(),
    Company.syncIndexes()
  ]);
};

export const bootstrapApplication = async () => {
  const legacyCompany = await ensureLegacyCompany();

  if (legacyCompany) {
    await backfillUsers(legacyCompany._id);
    await backfillTenantModels(legacyCompany._id);
  }

  await ensureSuperAdmin();
  await syncIndexes();
};
