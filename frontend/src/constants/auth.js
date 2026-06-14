import {
  FiActivity,
  FiBox,
  FiBriefcase,
  FiClipboard,
  FiFileText,
  FiGrid,
  FiLayers,
  FiSettings,
  FiShield,
  FiShoppingBag,
  FiTool,
  FiTruck,
  FiUsers
} from 'react-icons/fi';

export const ERP_ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  COMPANY_ADMIN: 'COMPANY_ADMIN',
  BUSINESS_OWNER: 'BUSINESS_OWNER',
  SALES_USER: 'SALES_USER',
  PURCHASE_USER: 'PURCHASE_USER',
  MANUFACTURING_USER: 'MANUFACTURING_USER',
  INVENTORY_MANAGER: 'INVENTORY_MANAGER'
};

export const ROLE_LABELS = {
  [ERP_ROLES.SUPER_ADMIN]: 'Super Admin',
  [ERP_ROLES.COMPANY_ADMIN]: 'Company Admin',
  [ERP_ROLES.BUSINESS_OWNER]: 'Business Owner',
  [ERP_ROLES.SALES_USER]: 'Sales User',
  [ERP_ROLES.PURCHASE_USER]: 'Purchase User',
  [ERP_ROLES.MANUFACTURING_USER]: 'Manufacturing User',
  [ERP_ROLES.INVENTORY_MANAGER]: 'Inventory Manager'
};

export const COMPANY_ROLE_OPTIONS = Object.values(ERP_ROLES).filter(
  (role) => role !== ERP_ROLES.SUPER_ADMIN
);

export const USER_MANAGED_ROLE_OPTIONS = [
  ERP_ROLES.BUSINESS_OWNER,
  ERP_ROLES.SALES_USER,
  ERP_ROLES.PURCHASE_USER,
  ERP_ROLES.MANUFACTURING_USER,
  ERP_ROLES.INVENTORY_MANAGER
];

export const formatRoleLabel = (role) => ROLE_LABELS[role] || role || 'Unknown Role';

export const getDefaultRouteForUser = (user) =>
  user?.role === ERP_ROLES.SUPER_ADMIN ? '/system/companies' : '/';

export const canManageUsers = (user) => user?.role === ERP_ROLES.COMPANY_ADMIN;

export const canAccessManufacturingWorkspace = (user) =>
  [
    ERP_ROLES.COMPANY_ADMIN,
    ERP_ROLES.MANUFACTURING_USER,
    ERP_ROLES.INVENTORY_MANAGER,
    ERP_ROLES.BUSINESS_OWNER
  ].includes(user?.role);

export const canEditProducts = (user) =>
  [
    ERP_ROLES.COMPANY_ADMIN,
    ERP_ROLES.SALES_USER,
    ERP_ROLES.PURCHASE_USER,
    ERP_ROLES.MANUFACTURING_USER,
    ERP_ROLES.INVENTORY_MANAGER,
    ERP_ROLES.BUSINESS_OWNER
  ].includes(user?.role);

export const canDeactivateProducts = (user) =>
  [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.BUSINESS_OWNER].includes(user?.role);

export const COMPANY_NAV_ITEMS = [
  {
    label: 'Dashboard',
    path: '/',
    icon: FiGrid,
    roles: COMPANY_ROLE_OPTIONS
  },
  {
    label: 'Products',
    path: '/products',
    icon: FiBox,
    roles: COMPANY_ROLE_OPTIONS
  },
  {
    label: 'Customers',
    path: '/customers',
    icon: FiUsers,
    roles: [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.SALES_USER, ERP_ROLES.BUSINESS_OWNER]
  },
  {
    label: 'Vendors',
    path: '/vendors',
    icon: FiShoppingBag,
    roles: [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.PURCHASE_USER, ERP_ROLES.BUSINESS_OWNER]
  },
  {
    label: 'Inventory',
    path: '/inventory',
    icon: FiLayers,
    roles: [
      ERP_ROLES.COMPANY_ADMIN,
      ERP_ROLES.PURCHASE_USER,
      ERP_ROLES.MANUFACTURING_USER,
      ERP_ROLES.INVENTORY_MANAGER,
      ERP_ROLES.BUSINESS_OWNER
    ]
  },
  {
    label: 'BoM Management',
    path: '/boms',
    icon: FiClipboard,
    roles: [
      ERP_ROLES.COMPANY_ADMIN,
      ERP_ROLES.PURCHASE_USER,
      ERP_ROLES.MANUFACTURING_USER,
      ERP_ROLES.INVENTORY_MANAGER,
      ERP_ROLES.BUSINESS_OWNER
    ]
  },
  {
    label: 'Work Centers',
    path: '/work-centers',
    icon: FiTool,
    roles: [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.MANUFACTURING_USER, ERP_ROLES.BUSINESS_OWNER]
  },
  {
    label: 'Manufacturing Orders',
    path: '/manufacturing-orders',
    icon: FiActivity,
    roles: [
      ERP_ROLES.COMPANY_ADMIN,
      ERP_ROLES.PURCHASE_USER,
      ERP_ROLES.MANUFACTURING_USER,
      ERP_ROLES.INVENTORY_MANAGER,
      ERP_ROLES.BUSINESS_OWNER
    ]
  },
  {
    label: 'Work Orders',
    path: '/work-orders',
    icon: FiClipboard,
    roles: [
      ERP_ROLES.COMPANY_ADMIN,
      ERP_ROLES.PURCHASE_USER,
      ERP_ROLES.MANUFACTURING_USER,
      ERP_ROLES.INVENTORY_MANAGER,
      ERP_ROLES.BUSINESS_OWNER
    ]
  },
  {
    label: 'Sales Orders',
    path: '/sales-orders',
    icon: FiTruck,
    roles: [
      ERP_ROLES.COMPANY_ADMIN,
      ERP_ROLES.SALES_USER,
      ERP_ROLES.INVENTORY_MANAGER,
      ERP_ROLES.BUSINESS_OWNER
    ]
  },
  {
    label: 'Purchase Orders',
    path: '/purchase-orders',
    icon: FiShoppingBag,
    roles: [
      ERP_ROLES.COMPANY_ADMIN,
      ERP_ROLES.PURCHASE_USER,
      ERP_ROLES.INVENTORY_MANAGER,
      ERP_ROLES.BUSINESS_OWNER
    ]
  },
  {
    label: 'Audit Logs',
    path: '/audit-logs',
    icon: FiFileText,
    roles: [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.INVENTORY_MANAGER, ERP_ROLES.BUSINESS_OWNER]
  },
  {
    label: 'User Management',
    path: '/users',
    icon: FiSettings,
    roles: [ERP_ROLES.COMPANY_ADMIN]
  }
];

export const SUPER_ADMIN_NAV_ITEMS = [
  {
    label: 'Companies',
    path: '/system/companies',
    icon: FiBriefcase,
    roles: [ERP_ROLES.SUPER_ADMIN]
  }
];

export const SYSTEM_ROLE_BADGE = {
  [ERP_ROLES.SUPER_ADMIN]: 'System Administration',
  default: 'ERP Workspace'
};

export const AUTH_HIGHLIGHTS = [
  'Multi-tenant company registration',
  'Role-based ERP access control',
  '7-day JWT session restore',
  'Company-bound employee management'
];

export const AUTH_SYSTEM_PILL = {
  title: 'ERP Control Plane',
  subtitle: 'Secure company onboarding, operational segregation, and governed employee access.'
};

export const USER_ROLE_SELECT_OPTIONS = USER_MANAGED_ROLE_OPTIONS.map((role) => ({
  value: role,
  label: formatRoleLabel(role)
}));

export const COMPANY_STATUS_LABELS = {
  ACTIVE: 'Active',
  SUSPENDED: 'Suspended'
};

export const formatCompanyStatus = (status) => COMPANY_STATUS_LABELS[status] || status || 'Unknown';
