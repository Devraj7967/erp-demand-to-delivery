import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Company from '../models/Company.js';
import Product from '../models/Product.js';
import StockLedger from '../models/StockLedger.js';
import BoM from '../models/BoM.js';
import Customer from '../models/Customer.js';
import Vendor from '../models/Vendor.js';
import AuditLog from '../models/AuditLog.js';
import SalesOrder from '../models/SalesOrder.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import ManufacturingOrder from '../models/ManufacturingOrder.js';
import WorkCenter from '../models/WorkCenter.js';
import WorkOrder from '../models/WorkOrder.js';
import {
  seedBoms,
  seedCustomers,
  seedProducts,
  seedUsers,
  seedVendors,
  seedWorkCenters
} from '../utils/seedData.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();

    await StockLedger.deleteMany();
    await AuditLog.deleteMany();
    await SalesOrder.deleteMany();
    await PurchaseOrder.deleteMany();
    await WorkOrder.deleteMany();
    await ManufacturingOrder.deleteMany();
    await BoM.deleteMany();
    await WorkCenter.deleteMany();
    await Customer.deleteMany();
    await Vendor.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    await Company.deleteMany();

    const company = await Company.create({
      name: 'Northwind Manufacturing',
      email: 'hello@northwind-erp.local',
      phone: '+1 555-0100',
      status: 'ACTIVE',
      subscriptionStatus: 'TRIAL'
    });

    const users = await User.create(
      seedUsers.map((user) => ({
        ...user,
        companyId: company._id
      }))
    );
    await Customer.create(
      seedCustomers.map((customer) => ({
        ...customer,
        companyId: company._id
      }))
    );
    await Vendor.create(
      seedVendors.map((vendor) => ({
        ...vendor,
        companyId: company._id
      }))
    );
    const products = await Product.create(
      seedProducts.map((product) => ({
        ...product,
        companyId: company._id
      }))
    );
    const workCenters = await WorkCenter.create(
      seedWorkCenters.map((workCenter) => ({
        ...workCenter,
        companyId: company._id
      }))
    );

    const productMap = new Map(products.map((product) => [product.sku, product]));
    const workCenterMap = new Map(workCenters.map((workCenter) => [workCenter.name, workCenter]));

    const bomDocuments = seedBoms.map((bom) => ({
      companyId: company._id,
      product: productMap.get(bom.productSku)?._id,
      components: bom.components.map((component) => ({
        componentProduct: productMap.get(component.componentSku)?._id,
        quantity: component.quantity
      })),
      operations: bom.operations.map((operation) => ({
        operationName: operation.operationName,
        durationMinutes: operation.durationMinutes,
        workCenter: workCenterMap.get(operation.workCenterName)?._id
      })),
      active: true
    }));

    await BoM.insertMany(bomDocuments);

    const openingLedgers = products.map((product) => ({
      companyId: company._id,
      product: product._id,
      movementType: 'IN',
      qty: product.onHandQty,
      beforeQty: 0,
      afterQty: product.onHandQty,
      referenceType: 'Opening Stock',
      referenceId: product.sku,
      remarks: `Seeded by ${users[0].name}`,
      balanceType: 'OnHand'
    }));

    await StockLedger.insertMany(openingLedgers);

    console.log('Seed data inserted successfully.');
    process.exit(0);
  } catch (error) {
    console.error(`Seed failed: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
