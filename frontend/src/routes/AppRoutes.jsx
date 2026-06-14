import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Loader from '../components/Loader';
import { COMPANY_ROLE_OPTIONS, ERP_ROLES, getDefaultRouteForUser } from '../constants/auth';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';

const LoginPage = lazy(() => import('../pages/LoginPage'));
const CompanyRegistrationPage = lazy(() => import('../pages/CompanyRegistrationPage'));
const CompanyManagementPage = lazy(() => import('../pages/CompanyManagementPage'));
const DashboardPage = lazy(() => import('../pages/DashboardPage'));
const ProductsPage = lazy(() => import('../pages/ProductsPage'));
const InventoryPage = lazy(() => import('../pages/InventoryPage'));
const AccessDeniedPage = lazy(() => import('../pages/AccessDeniedPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));
const CustomersPage = lazy(() => import('../pages/CustomersPage'));
const VendorsPage = lazy(() => import('../pages/VendorsPage'));
const SalesOrdersPage = lazy(() => import('../pages/SalesOrdersPage'));
const PurchaseOrdersPage = lazy(() => import('../pages/PurchaseOrdersPage'));
const BomsPage = lazy(() => import('../pages/BomsPage'));
const WorkCentersPage = lazy(() => import('../pages/WorkCentersPage'));
const ManufacturingOrdersPage = lazy(() => import('../pages/ManufacturingOrdersPage'));
const WorkOrdersPage = lazy(() => import('../pages/WorkOrdersPage'));
const AuditLogsPage = lazy(() => import('../pages/AuditLogsPage'));
const UserManagementPage = lazy(() => import('../pages/UserManagementPage'));

const AppRoutes = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <Suspense fallback={<Loader label="Loading page..." />}>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to={getDefaultRouteForUser(user)} replace /> : <LoginPage />
          }
        />
        <Route
          path="/register-company"
          element={
            isAuthenticated ? (
              <Navigate to={getDefaultRouteForUser(user)} replace />
            ) : (
              <CompanyRegistrationPage />
            )
          }
        />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route
              index
              element={
                user?.role === ERP_ROLES.SUPER_ADMIN ? (
                  <Navigate to="/system/companies" replace />
                ) : (
                  <DashboardPage />
                )
              }
            />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute
              allowedRoles={COMPANY_ROLE_OPTIONS}
            />
          }
        >
          <Route element={<DashboardLayout />}>
            <Route path="/products" element={<ProductsPage />} />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute
              allowedRoles={[ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.SALES_USER, ERP_ROLES.BUSINESS_OWNER]}
            />
          }
        >
          <Route element={<DashboardLayout />}>
            <Route path="/customers" element={<CustomersPage />} />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute
              allowedRoles={[
                ERP_ROLES.COMPANY_ADMIN,
                ERP_ROLES.PURCHASE_USER,
                ERP_ROLES.BUSINESS_OWNER
              ]}
            />
          }
        >
          <Route element={<DashboardLayout />}>
            <Route path="/vendors" element={<VendorsPage />} />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute
              allowedRoles={[
                ERP_ROLES.COMPANY_ADMIN,
                ERP_ROLES.PURCHASE_USER,
                ERP_ROLES.MANUFACTURING_USER,
                ERP_ROLES.INVENTORY_MANAGER,
                ERP_ROLES.BUSINESS_OWNER
              ]}
            />
          }
        >
          <Route element={<DashboardLayout />}>
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/boms" element={<BomsPage />} />
            <Route path="/manufacturing-orders" element={<ManufacturingOrdersPage />} />
            <Route path="/work-orders" element={<WorkOrdersPage />} />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute
              allowedRoles={[
                ERP_ROLES.COMPANY_ADMIN,
                ERP_ROLES.MANUFACTURING_USER,
                ERP_ROLES.BUSINESS_OWNER
              ]}
            />
          }
        >
          <Route element={<DashboardLayout />}>
            <Route path="/work-centers" element={<WorkCentersPage />} />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute
              allowedRoles={[
                ERP_ROLES.COMPANY_ADMIN,
                ERP_ROLES.SALES_USER,
                ERP_ROLES.INVENTORY_MANAGER,
                ERP_ROLES.BUSINESS_OWNER
              ]}
            />
          }
        >
          <Route element={<DashboardLayout />}>
            <Route path="/sales-orders" element={<SalesOrdersPage />} />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute
              allowedRoles={[
                ERP_ROLES.COMPANY_ADMIN,
                ERP_ROLES.PURCHASE_USER,
                ERP_ROLES.INVENTORY_MANAGER,
                ERP_ROLES.BUSINESS_OWNER
              ]}
            />
          }
        >
          <Route element={<DashboardLayout />}>
            <Route path="/purchase-orders" element={<PurchaseOrdersPage />} />
          </Route>
        </Route>

        <Route
          element={<ProtectedRoute allowedRoles={[ERP_ROLES.COMPANY_ADMIN]} />}
        >
          <Route element={<DashboardLayout />}>
            <Route path="/users" element={<UserManagementPage />} />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute
              allowedRoles={[
                ERP_ROLES.COMPANY_ADMIN,
                ERP_ROLES.INVENTORY_MANAGER,
                ERP_ROLES.BUSINESS_OWNER
              ]}
            />
          }
        >
          <Route element={<DashboardLayout />}>
            <Route path="/audit-logs" element={<AuditLogsPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={[ERP_ROLES.SUPER_ADMIN]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/system/companies" element={<CompanyManagementPage />} />
          </Route>
        </Route>

        <Route path="/unauthorized" element={<AccessDeniedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
