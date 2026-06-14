export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  COMPANY_ADMIN: 'COMPANY_ADMIN',
  BUSINESS_OWNER: 'BUSINESS_OWNER',
  SALES_USER: 'SALES_USER',
  PURCHASE_USER: 'PURCHASE_USER',
  MANUFACTURING_USER: 'MANUFACTURING_USER',
  INVENTORY_MANAGER: 'INVENTORY_MANAGER'
};

export const ROLE_OPTIONS = Object.values(ROLES);
export const COMPANY_ROLE_OPTIONS = ROLE_OPTIONS.filter((role) => role !== ROLES.SUPER_ADMIN);
export const USER_MANAGED_ROLE_OPTIONS = [
  ROLES.BUSINESS_OWNER,
  ROLES.SALES_USER,
  ROLES.PURCHASE_USER,
  ROLES.MANUFACTURING_USER,
  ROLES.INVENTORY_MANAGER
];

export const LOW_STOCK_THRESHOLD = 10;

export const SALES_ORDER_STATUSES = [
  'Draft',
  'Confirmed',
  'Partially Delivered',
  'Fully Delivered',
  'Cancelled'
];

export const PURCHASE_ORDER_STATUSES = [
  'Draft',
  'Confirmed',
  'Partially Received',
  'Fully Received'
];

export const MANUFACTURING_ORDER_STATUSES = [
  'Draft',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled'
];

export const WORK_ORDER_STATUSES = ['Draft', 'Ready', 'In Progress', 'Completed', 'Cancelled'];

export const AUDIT_ACTIONS = {
  CREATE: 'Create',
  UPDATE: 'Update',
  DELETE: 'Delete',
  STATUS_CHANGE: 'Status Change',
  STOCK_MOVEMENT: 'Stock Movement'
};

export const PROCUREMENT_OPEN_STATUSES = ['Confirmed', 'Partially Received'];
