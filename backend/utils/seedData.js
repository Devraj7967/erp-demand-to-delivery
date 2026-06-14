import { ROLES } from './constants.js';

export const seedUsers = [
  {
    name: 'System Admin',
    email: 'admin@erp.local',
    password: 'password123',
    role: ROLES.COMPANY_ADMIN,
    active: true
  },
  {
    name: 'Sales Executive',
    email: 'sales@erp.local',
    password: 'password123',
    role: ROLES.SALES_USER,
    active: true
  },
  {
    name: 'Purchase Specialist',
    email: 'purchase@erp.local',
    password: 'password123',
    role: ROLES.PURCHASE_USER,
    active: true
  },
  {
    name: 'Manufacturing Lead',
    email: 'manufacturing@erp.local',
    password: 'password123',
    role: ROLES.MANUFACTURING_USER,
    active: true
  },
  {
    name: 'Inventory Controller',
    email: 'inventory@erp.local',
    password: 'password123',
    role: ROLES.INVENTORY_MANAGER,
    active: true
  },
  {
    name: 'Business Owner',
    email: 'owner@erp.local',
    password: 'password123',
    role: ROLES.BUSINESS_OWNER,
    active: true
  }
];

export const seedProducts = [
  {
    productName: 'Industrial Pump',
    sku: 'ERP-PUMP-100',
    productType: 'Finished Good',
    salesPrice: 1800,
    costPrice: 1250,
    onHandQty: 18,
    reservedQty: 3,
    procurementStrategy: 'MTS',
    procurementType: 'Manufacturing',
    vendor: 'Apex Components',
    bom: '',
    active: true
  },
  {
    productName: 'Pump Housing',
    sku: 'ERP-PHS-120',
    productType: 'Raw Material',
    salesPrice: 0,
    costPrice: 180,
    onHandQty: 40,
    reservedQty: 0,
    procurementStrategy: 'MTS',
    procurementType: 'Purchase',
    vendor: 'Apex Components',
    bom: '',
    active: true
  },
  {
    productName: 'Drive Motor',
    sku: 'ERP-DRM-130',
    productType: 'Raw Material',
    salesPrice: 0,
    costPrice: 420,
    onHandQty: 28,
    reservedQty: 0,
    procurementStrategy: 'MTS',
    procurementType: 'Purchase',
    vendor: 'Apex Components',
    bom: '',
    active: true
  },
  {
    productName: 'Shaft Kit',
    sku: 'ERP-SHK-140',
    productType: 'Raw Material',
    salesPrice: 0,
    costPrice: 95,
    onHandQty: 50,
    reservedQty: 0,
    procurementStrategy: 'MTS',
    procurementType: 'Purchase',
    vendor: 'Apex Components',
    bom: '',
    active: true
  },
  {
    productName: 'Copper Wire Roll',
    sku: 'ERP-CWR-210',
    productType: 'Raw Material',
    salesPrice: 220,
    costPrice: 160,
    onHandQty: 42,
    reservedQty: 6,
    procurementStrategy: 'MTS',
    procurementType: 'Purchase',
    vendor: 'Metal Works Supply',
    bom: '',
    active: true
  },
  {
    productName: 'Control Panel Assembly',
    sku: 'ERP-CPA-310',
    productType: 'Finished Good',
    salesPrice: 3200,
    costPrice: 2350,
    onHandQty: 7,
    reservedQty: 2,
    procurementStrategy: 'MTO',
    procurementType: 'Manufacturing',
    vendor: 'Internal Build',
    bom: '',
    active: true
  },
  {
    productName: 'Panel Box',
    sku: 'ERP-PBX-320',
    productType: 'Raw Material',
    salesPrice: 0,
    costPrice: 115,
    onHandQty: 32,
    reservedQty: 0,
    procurementStrategy: 'MTS',
    procurementType: 'Purchase',
    vendor: 'Metal Works Supply',
    bom: '',
    active: true
  },
  {
    productName: 'Switch Set',
    sku: 'ERP-SWS-330',
    productType: 'Raw Material',
    salesPrice: 0,
    costPrice: 48,
    onHandQty: 65,
    reservedQty: 0,
    procurementStrategy: 'MTS',
    procurementType: 'Purchase',
    vendor: 'Metal Works Supply',
    bom: '',
    active: true
  },
  {
    productName: 'PCB Unit',
    sku: 'ERP-PCB-340',
    productType: 'Raw Material',
    salesPrice: 0,
    costPrice: 160,
    onHandQty: 22,
    reservedQty: 0,
    procurementStrategy: 'MTS',
    procurementType: 'Purchase',
    vendor: 'Internal Build',
    bom: '',
    active: true
  },
  {
    productName: 'Harness Cable',
    sku: 'ERP-HAR-350',
    productType: 'Raw Material',
    salesPrice: 0,
    costPrice: 32,
    onHandQty: 75,
    reservedQty: 0,
    procurementStrategy: 'MTS',
    procurementType: 'Purchase',
    vendor: 'Metal Works Supply',
    bom: '',
    active: true
  }
];

export const seedCustomers = [
  {
    name: 'Northwind Retail',
    phone: '+1 555-120-3301',
    email: 'procurement@northwind.test',
    address: '48 Industrial Avenue, Chicago'
  },
  {
    name: 'Summit Engineering',
    phone: '+1 555-120-3302',
    email: 'ops@summit.test',
    address: '11 Forge Street, Austin'
  }
];

export const seedVendors = [
  {
    vendorName: 'Apex Components',
    contactPerson: 'Mia Lopez',
    phone: '+1 555-400-1101',
    email: 'sales@apex.test',
    address: '77 Supply Chain Road, Dallas'
  },
  {
    vendorName: 'Metal Works Supply',
    contactPerson: 'Aiden Brooks',
    phone: '+1 555-400-1102',
    email: 'contact@metalworks.test',
    address: '19 Foundry Park, Detroit'
  },
  {
    vendorName: 'Internal Build',
    contactPerson: 'Factory Planner',
    phone: '+1 555-400-1103',
    email: 'factory@internalbuild.test',
    address: 'Plant 2, Cleveland'
  }
];

export const seedWorkCenters = [
  {
    name: 'Assembly Line',
    description: 'Primary assembly operations for finished goods.'
  },
  {
    name: 'Paint Floor',
    description: 'Surface finishing and paint application.'
  },
  {
    name: 'Packaging Unit',
    description: 'Final packing, labeling, and dispatch staging.'
  }
];

export const seedBoms = [
  {
    productSku: 'ERP-PUMP-100',
    components: [
      { componentSku: 'ERP-PHS-120', quantity: 1 },
      { componentSku: 'ERP-DRM-130', quantity: 1 },
      { componentSku: 'ERP-SHK-140', quantity: 1 }
    ],
    operations: [
      { operationName: 'Assemble Pump Core', durationMinutes: 90, workCenterName: 'Assembly Line' },
      { operationName: 'Paint and Finish', durationMinutes: 45, workCenterName: 'Paint Floor' },
      { operationName: 'Pack for Dispatch', durationMinutes: 20, workCenterName: 'Packaging Unit' }
    ]
  },
  {
    productSku: 'ERP-CPA-310',
    components: [
      { componentSku: 'ERP-PBX-320', quantity: 1 },
      { componentSku: 'ERP-SWS-330', quantity: 4 },
      { componentSku: 'ERP-PCB-340', quantity: 1 },
      { componentSku: 'ERP-HAR-350', quantity: 2 }
    ],
    operations: [
      { operationName: 'Panel Assembly', durationMinutes: 110, workCenterName: 'Assembly Line' },
      { operationName: 'Quality Verification', durationMinutes: 35, workCenterName: 'Packaging Unit' }
    ]
  }
];
