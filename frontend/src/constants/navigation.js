import {
  FiActivity,
  FiBarChart2,
  FiBookOpen,
  FiBox,
  FiBriefcase,
  FiClipboard,
  FiFileText,
  FiGrid,
  FiLayers,
  FiSettings,
  FiShield,
  FiShoppingBag,
  FiTarget,
  FiTool,
  FiTruck,
  FiUsers
} from 'react-icons/fi';
import { COMPANY_ROLE_OPTIONS, ERP_ROLES } from './auth';

export const NAV_SECTIONS = {
  dashboard: {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Executive analytics and live alerts'
  },
  operations: {
    id: 'operations',
    label: 'Operations',
    description: 'Planning, production, and inventory flow'
  },
  finance: {
    id: 'finance',
    label: 'Finance',
    description: 'Order intake, procurement, and commercial activity'
  },
  crm: {
    id: 'crm',
    label: 'CRM',
    description: 'Customers, vendors, and people records'
  },
  reports: {
    id: 'reports',
    label: 'Reports',
    description: 'Controls, auditability, and operational trace'
  },
  settings: {
    id: 'settings',
    label: 'Settings',
    description: 'Tenant and workspace administration'
  }
};

export const COMPANY_NAV_ITEMS = [
  {
    label: 'Dashboard',
    shortLabel: 'Home',
    path: '/',
    icon: FiGrid,
    section: NAV_SECTIONS.dashboard.id,
    roles: COMPANY_ROLE_OPTIONS,
    keywords: ['overview', 'analytics', 'kpis', 'alerts', 'insights']
  },
  {
    label: 'Products',
    path: '/products',
    icon: FiBox,
    section: NAV_SECTIONS.operations.id,
    roles: COMPANY_ROLE_OPTIONS,
    keywords: ['items', 'catalog', 'sku', 'materials', 'inventory master']
  },
  {
    label: 'Inventory',
    path: '/inventory',
    icon: FiLayers,
    section: NAV_SECTIONS.operations.id,
    roles: [
      ERP_ROLES.COMPANY_ADMIN,
      ERP_ROLES.PURCHASE_USER,
      ERP_ROLES.MANUFACTURING_USER,
      ERP_ROLES.INVENTORY_MANAGER,
      ERP_ROLES.BUSINESS_OWNER
    ],
    badgeKey: 'lowStockAlerts',
    keywords: ['stock', 'warehouse', 'ledger', 'availability', 'adjustments']
  },
  {
    label: 'BoM Management',
    shortLabel: 'BoM',
    path: '/boms',
    icon: FiBookOpen,
    section: NAV_SECTIONS.operations.id,
    roles: [
      ERP_ROLES.COMPANY_ADMIN,
      ERP_ROLES.PURCHASE_USER,
      ERP_ROLES.MANUFACTURING_USER,
      ERP_ROLES.INVENTORY_MANAGER,
      ERP_ROLES.BUSINESS_OWNER
    ],
    keywords: ['bill of materials', 'components', 'routing', 'recipe']
  },
  {
    label: 'Work Centers',
    path: '/work-centers',
    icon: FiTool,
    section: NAV_SECTIONS.operations.id,
    roles: [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.MANUFACTURING_USER, ERP_ROLES.BUSINESS_OWNER],
    keywords: ['stations', 'machines', 'production cells', 'resources']
  },
  {
    label: 'Manufacturing Orders',
    shortLabel: 'MOs',
    path: '/manufacturing-orders',
    icon: FiActivity,
    section: NAV_SECTIONS.operations.id,
    roles: [
      ERP_ROLES.COMPANY_ADMIN,
      ERP_ROLES.PURCHASE_USER,
      ERP_ROLES.MANUFACTURING_USER,
      ERP_ROLES.INVENTORY_MANAGER,
      ERP_ROLES.BUSINESS_OWNER
    ],
    badgeKey: 'manufacturingOrders',
    keywords: ['production', 'factory', 'assembly', 'execution', 'mo']
  },
  {
    label: 'Work Orders',
    shortLabel: 'WOs',
    path: '/work-orders',
    icon: FiClipboard,
    section: NAV_SECTIONS.operations.id,
    roles: [
      ERP_ROLES.COMPANY_ADMIN,
      ERP_ROLES.PURCHASE_USER,
      ERP_ROLES.MANUFACTURING_USER,
      ERP_ROLES.INVENTORY_MANAGER,
      ERP_ROLES.BUSINESS_OWNER
    ],
    keywords: ['operations', 'tasks', 'shop floor', 'dispatch', 'wo']
  },
  {
    label: 'Sales Orders',
    shortLabel: 'Sales',
    path: '/sales-orders',
    icon: FiBarChart2,
    section: NAV_SECTIONS.finance.id,
    roles: [
      ERP_ROLES.COMPANY_ADMIN,
      ERP_ROLES.SALES_USER,
      ERP_ROLES.INVENTORY_MANAGER,
      ERP_ROLES.BUSINESS_OWNER
    ],
    badgeKey: 'pendingDeliveries',
    keywords: ['revenue', 'orders', 'delivery', 'customers', 'sales pipeline']
  },
  {
    label: 'Purchase Orders',
    shortLabel: 'Procurement',
    path: '/purchase-orders',
    icon: FiShoppingBag,
    section: NAV_SECTIONS.finance.id,
    roles: [
      ERP_ROLES.COMPANY_ADMIN,
      ERP_ROLES.PURCHASE_USER,
      ERP_ROLES.INVENTORY_MANAGER,
      ERP_ROLES.BUSINESS_OWNER
    ],
    badgeKey: 'openPurchaseOrders',
    keywords: ['vendors', 'buying', 'receipts', 'procurement', 'po']
  },
  {
    label: 'Customers',
    path: '/customers',
    icon: FiTarget,
    section: NAV_SECTIONS.crm.id,
    roles: [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.SALES_USER, ERP_ROLES.BUSINESS_OWNER],
    keywords: ['accounts', 'contacts', 'buyers', 'crm']
  },
  {
    label: 'Vendors',
    path: '/vendors',
    icon: FiTruck,
    section: NAV_SECTIONS.crm.id,
    roles: [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.PURCHASE_USER, ERP_ROLES.BUSINESS_OWNER],
    keywords: ['suppliers', 'sourcing', 'partners', 'vendor master']
  },
  {
    label: 'User Management',
    shortLabel: 'Users',
    path: '/users',
    icon: FiUsers,
    section: NAV_SECTIONS.settings.id,
    roles: [ERP_ROLES.COMPANY_ADMIN],
    keywords: ['employees', 'roles', 'permissions', 'team']
  },
  {
    label: 'Audit Logs',
    path: '/audit-logs',
    icon: FiFileText,
    section: NAV_SECTIONS.reports.id,
    roles: [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.INVENTORY_MANAGER, ERP_ROLES.BUSINESS_OWNER],
    keywords: ['history', 'events', 'compliance', 'tracking']
  }
];

export const SUPER_ADMIN_NAV_ITEMS = [
  {
    label: 'Companies',
    shortLabel: 'Tenants',
    path: '/system/companies',
    icon: FiBriefcase,
    section: NAV_SECTIONS.settings.id,
    roles: [ERP_ROLES.SUPER_ADMIN],
    keywords: ['tenants', 'companies', 'workspace', 'administration']
  }
];

export const PAGE_META = {
  '/': {
    title: 'Executive Dashboard',
    section: NAV_SECTIONS.dashboard.label,
    description: 'A command center for demand, supply, production, and stock visibility.',
    chips: ['Live KPIs', 'Approvals', 'Analytics']
  },
  '/products': {
    title: 'Product Management',
    section: NAV_SECTIONS.operations.label,
    description: 'Control the ERP item master, procurement posture, and product availability.',
    chips: ['Catalog governance', 'SKU readiness', 'Procurement rules']
  },
  '/inventory': {
    title: 'Inventory Ledger',
    section: NAV_SECTIONS.operations.label,
    description: 'Track current balances, movement history, and inventory control actions.',
    chips: ['Stock accuracy', 'Movement visibility', 'Exception control']
  },
  '/boms': {
    title: 'BoM Management',
    section: NAV_SECTIONS.operations.label,
    description: 'Maintain product structures, components, and production routings.',
    chips: ['Component trace', 'Operation mapping', 'Revision-friendly']
  },
  '/work-centers': {
    title: 'Work Centers',
    section: NAV_SECTIONS.operations.label,
    description: 'Organize manufacturing resources, cells, and production locations.',
    chips: ['Capacity map', 'Production routing', 'Execution readiness']
  },
  '/manufacturing-orders': {
    title: 'Manufacturing Orders',
    section: NAV_SECTIONS.operations.label,
    description: 'Plan, release, and complete production jobs with controlled inventory impact.',
    chips: ['Production control', 'Reservation flow', 'Workflow staging']
  },
  '/work-orders': {
    title: 'Work Orders',
    section: NAV_SECTIONS.operations.label,
    description: 'Coordinate step-level shop-floor execution across routed operations.',
    chips: ['Dispatch queue', 'Operation status', 'Execution tracking']
  },
  '/sales-orders': {
    title: 'Sales Orders',
    section: NAV_SECTIONS.finance.label,
    description: 'Convert demand into committed orders, reservations, and outbound delivery actions.',
    chips: ['Revenue pipeline', 'Commitment tracking', 'Fulfillment control']
  },
  '/purchase-orders': {
    title: 'Purchase Orders',
    section: NAV_SECTIONS.finance.label,
    description: 'Manage supplier commitments, expected receipts, and procurement follow-through.',
    chips: ['Spend visibility', 'Supplier execution', 'Inbound control']
  },
  '/customers': {
    title: 'Customers',
    section: NAV_SECTIONS.crm.label,
    description: 'Maintain the customer master and the commercial relationships behind order capture.',
    chips: ['Account master', 'Sales enablement', 'Trusted records']
  },
  '/vendors': {
    title: 'Vendors',
    section: NAV_SECTIONS.crm.label,
    description: 'Maintain supplier records that power sourcing, receipts, and procurement workflows.',
    chips: ['Supplier master', 'Procurement readiness', 'Reliable sourcing']
  },
  '/users': {
    title: 'User Management',
    section: NAV_SECTIONS.settings.label,
    description: 'Provision ERP roles, maintain employee access, and secure operational responsibilities.',
    chips: ['Role governance', 'Access control', 'Identity hygiene']
  },
  '/audit-logs': {
    title: 'Audit Logs',
    section: NAV_SECTIONS.reports.label,
    description: 'Review the full operational history behind status changes, edits, and stock movements.',
    chips: ['Compliance trace', 'Operational history', 'Investigations']
  },
  '/system/companies': {
    title: 'Company Administration',
    section: NAV_SECTIONS.settings.label,
    description: 'Monitor tenant posture, operational footprint, and access status from a control plane.',
    chips: ['Tenant oversight', 'Workspace health', 'Administrative control']
  }
};

export const getNavigationItemsForRole = (role) =>
  (role === ERP_ROLES.SUPER_ADMIN ? SUPER_ADMIN_NAV_ITEMS : COMPANY_NAV_ITEMS).filter((item) =>
    item.roles.includes(role)
  );

export const getNavigationSections = (role) => {
  const items = getNavigationItemsForRole(role);

  return Object.values(NAV_SECTIONS)
    .map((section) => ({
      ...section,
      items: items.filter((item) => item.section === section.id)
    }))
    .filter((section) => section.items.length > 0);
};

export const getPageMeta = (pathname) => {
  const exact = PAGE_META[pathname];

  if (exact) {
    return exact;
  }

  const matchingItem = [...COMPANY_NAV_ITEMS, ...SUPER_ADMIN_NAV_ITEMS].find(
    (item) => item.path === pathname
  );

  if (matchingItem) {
    return {
      title: matchingItem.label,
      section: NAV_SECTIONS[matchingItem.section]?.label || 'Workspace',
      description: 'Operational workspace',
      chips: []
    };
  }

  return {
    title: 'Workspace',
    section: 'Navigation',
    description: 'ERP workspace',
    chips: []
  };
};

export const getBreadcrumbs = (pathname) => {
  const meta = getPageMeta(pathname);

  return [
    { label: 'ERP Workspace', path: '/' },
    { label: meta.section },
    { label: meta.title, path: pathname }
  ];
};

export const getBadgeValueForItem = (item, summary) => {
  if (!item.badgeKey || !summary) {
    return null;
  }

  const value = summary[item.badgeKey];
  return typeof value === 'number' && value > 0 ? value : null;
};

export const buildNavigationSearchString = (item) =>
  [item.label, item.shortLabel, item.path, ...(item.keywords || [])].filter(Boolean).join(' ').toLowerCase();

export const NAVIGATION_HELP = {
  title: 'Operations Pulse',
  copy: 'Use the grouped navigation, badges, and workspace search to jump directly to risk, backlog, or master-data tasks.'
};

export const SUPER_ADMIN_HELP = {
  title: 'Control Plane',
  copy: 'Review tenant health, activate or suspend workspaces, and keep the environment audit-ready.'
};

export const WORKSPACE_STATUS = {
  label: 'Production Ready',
  detail: 'Responsive workflows, semantic status colors, and analytics-first layouts.'
};

export const SYSTEM_STATUS = {
  label: 'Monitoring',
  detail: 'Tenant access, footprint, and usage posture remain centralized.'
};

export const SIDEBAR_STORAGE_KEY = 'd2d.sidebar.collapsed';
