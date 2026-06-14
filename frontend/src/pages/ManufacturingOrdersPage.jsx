import { useEffect, useState } from 'react';
import {
  FiCheckCircle,
  FiEdit2,
  FiPackage,
  FiPauseCircle,
  FiPlayCircle,
  FiPlus
} from 'react-icons/fi';
import {
  cancelManufacturingOrderRequest,
  completeManufacturingOrderRequest,
  confirmManufacturingOrderRequest,
  createManufacturingOrderRequest,
  fetchManufacturingOrdersRequest,
  updateManufacturingOrderRequest,
  startManufacturingOrderRequest
} from '../api/manufacturingOrderApi';
import DataTable from '../components/DataTable';
import FeedbackBanner from '../components/FeedbackBanner';
import FilterToolbar from '../components/FilterToolbar';
import Loader from '../components/Loader';
import ManufacturingOrderForm from '../components/ManufacturingOrderForm';
import Modal from '../components/Modal';
import OrderStatusBadge from '../components/OrderStatusBadge';
import PageHeader from '../components/PageHeader';
import PaginationControls from '../components/PaginationControls';
import { ERP_ROLES } from '../constants/auth';
import { useAuth } from '../context/AuthContext';
import { useDashboard } from '../context/DashboardContext';
import { useManufacturing } from '../context/ManufacturingContext';

const ManufacturingOrdersPage = () => {
  const { user } = useAuth();
  const { products, boms, users, refreshLookups } = useManufacturing();
  const { refreshDashboard } = useDashboard();
  const [response, setResponse] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ page: 1, status: '' });
  const [message, setMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = async (nextFilters = filters) => {
    try {
      setLoading(true);
      const data = await fetchManufacturingOrdersRequest({
        ...nextFilters,
        search: search.trim()
      });
      setResponse(data);
      setFilters(nextFilters);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders({ ...filters, page: 1 });
  }, []);

  const refreshAll = async () => {
    await Promise.all([refreshLookups(), refreshDashboard(), loadOrders({ ...filters, page: 1 })]);
  };

  const handleSave = async (payload) => {
    try {
      setSaving(true);
      if (selectedOrder) {
        await updateManufacturingOrderRequest(selectedOrder._id, payload);
        setMessage('Manufacturing order updated successfully.');
      } else {
        await createManufacturingOrderRequest(payload);
        setMessage('Manufacturing order created successfully.');
      }
      setShowModal(false);
      setSelectedOrder(null);
      await refreshAll();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to save manufacturing order.');
    } finally {
      setSaving(false);
    }
  };

  const handleWorkflowAction = async (handler, successMessage) => {
    try {
      await handler();
      setMessage(successMessage);
      await refreshAll();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to complete workflow action.');
    }
  };

  const columns = [
    { key: 'moNumber', header: 'MO #' },
    {
      key: 'product',
      header: 'Product',
      render: (row) => row.product?.productName || 'Unknown Product'
    },
    {
      key: 'quantity',
      header: 'Qty'
    },
    {
      key: 'assignedTo',
      header: 'Assigned To',
      render: (row) => row.assignedTo?.name || 'Unassigned'
    },
    {
      key: 'reservedComponents',
      header: 'Components',
      render: (row) => row.reservedComponents?.length || 0
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <OrderStatusBadge status={row.status} />
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          {row.status === 'Draft' ? (
            <button
              type="button"
              className="btn-secondary gap-2 px-3 py-2"
              onClick={() => {
                setSelectedOrder(row);
                setShowModal(true);
              }}
            >
              <FiEdit2 />
              Edit
            </button>
          ) : null}
          {row.status === 'Draft' ? (
            <button
              type="button"
              className="btn-secondary gap-2 px-3 py-2"
              onClick={() =>
                handleWorkflowAction(
                  () => confirmManufacturingOrderRequest(row._id),
                  'Manufacturing order confirmed, components reserved, and work orders generated.'
                )
              }
            >
              <FiCheckCircle />
              Confirm
            </button>
          ) : null}
          {row.status === 'Confirmed' ? (
            <button
              type="button"
              className="btn-secondary gap-2 px-3 py-2"
              onClick={() =>
                handleWorkflowAction(
                  () => startManufacturingOrderRequest(row._id),
                  'Production started successfully.'
                )
              }
            >
              <FiPlayCircle />
              Start
            </button>
          ) : null}
          {row.status === 'In Progress' ? (
            <button
              type="button"
              className="btn-secondary gap-2 px-3 py-2"
              onClick={() =>
                handleWorkflowAction(
                  () => completeManufacturingOrderRequest(row._id),
                  'Manufacturing order completed and inventory updated.'
                )
              }
            >
              <FiPackage />
              Complete
            </button>
          ) : null}
          {['Draft', 'Confirmed'].includes(row.status) ? (
            <button
              type="button"
              className="btn-secondary gap-2 px-3 py-2"
              onClick={() =>
                handleWorkflowAction(
                  () => cancelManufacturingOrderRequest(row._id),
                  'Manufacturing order cancelled successfully.'
                )
              }
            >
              <FiPauseCircle />
              Cancel
            </button>
          ) : null}
        </div>
      )
    }
  ];

  const canManageOrders = [
    ERP_ROLES.COMPANY_ADMIN,
    ERP_ROLES.MANUFACTURING_USER,
    ERP_ROLES.INVENTORY_MANAGER
  ].includes(user?.role);
  const canCancelOrders = [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.MANUFACTURING_USER].includes(user?.role);

  return (
    <div>
      <PageHeader
        title="Manufacturing Orders"
        description="Create, confirm, execute, and complete production orders with BoM-driven stock reservation."
        stats={[
          {
            label: 'Visible Orders',
            value: response.pagination?.total || response.items.length,
            description: 'Orders matching the active filters'
          },
          {
            label: 'Draft',
            value: response.items.filter((item) => item.status === 'Draft').length,
            description: 'Orders awaiting confirmation'
          },
          {
            label: 'In Progress',
            value: response.items.filter((item) => item.status === 'In Progress').length,
            description: 'Orders currently in execution'
          },
          {
            label: 'Reserved Components',
            value: response.items.reduce(
              (total, item) => total + Number(item.reservedComponents?.length || 0),
              0
            ),
            description: 'Components allocated in the visible set'
          }
        ]}
        action={
          canManageOrders ? (
            <button
              type="button"
              className="btn-primary gap-2"
              onClick={() => {
                setSelectedOrder(null);
                setShowModal(true);
              }}
            >
              <FiPlus />
              Create MO
            </button>
          ) : null
        }
      />

      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        onSearch={() => loadOrders({ ...filters, page: 1 })}
        searchPlaceholder="Search by MO number, product name, or SKU"
      >
        <select
          className="field md:max-w-xs"
          value={filters.status}
          onChange={(event) => {
            const nextFilters = { ...filters, status: event.target.value, page: 1 };
            setFilters(nextFilters);
            loadOrders(nextFilters);
          }}
        >
          <option value="">All statuses</option>
          <option value="Draft">Draft</option>
          <option value="Confirmed">Confirmed</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </FilterToolbar>

      <FeedbackBanner message={message} title="Manufacturing Update" />

      {loading ? (
        <Loader label="Loading manufacturing orders..." />
      ) : (
        <DataTable
          columns={
            canManageOrders || canCancelOrders
              ? columns.map((column) =>
                  column.key !== 'actions'
                    ? column
                    : {
                        ...column,
                        render: (row) => (
                          <div className="flex flex-wrap gap-2">
                            {canManageOrders && row.status === 'Draft' ? (
                              <button
                                type="button"
                                className="btn-secondary gap-2 px-3 py-2"
                                onClick={() => {
                                  setSelectedOrder(row);
                                  setShowModal(true);
                                }}
                              >
                                <FiEdit2 />
                                Edit
                              </button>
                            ) : null}
                            {canManageOrders && row.status === 'Draft' ? (
                              <button
                                type="button"
                                className="btn-secondary gap-2 px-3 py-2"
                                onClick={() =>
                                  handleWorkflowAction(
                                    () => confirmManufacturingOrderRequest(row._id),
                                    'Manufacturing order confirmed, components reserved, and work orders generated.'
                                  )
                                }
                              >
                                <FiCheckCircle />
                                Confirm
                              </button>
                            ) : null}
                            {canManageOrders && row.status === 'Confirmed' ? (
                              <button
                                type="button"
                                className="btn-secondary gap-2 px-3 py-2"
                                onClick={() =>
                                  handleWorkflowAction(
                                    () => startManufacturingOrderRequest(row._id),
                                    'Production started successfully.'
                                  )
                                }
                              >
                                <FiPlayCircle />
                                Start
                              </button>
                            ) : null}
                            {canManageOrders && row.status === 'In Progress' ? (
                              <button
                                type="button"
                                className="btn-secondary gap-2 px-3 py-2"
                                onClick={() =>
                                  handleWorkflowAction(
                                    () => completeManufacturingOrderRequest(row._id),
                                    'Manufacturing order completed and inventory updated.'
                                  )
                                }
                              >
                                <FiPackage />
                                Complete
                              </button>
                            ) : null}
                            {canCancelOrders && ['Draft', 'Confirmed'].includes(row.status) ? (
                              <button
                                type="button"
                                className="btn-secondary gap-2 px-3 py-2"
                                onClick={() =>
                                  handleWorkflowAction(
                                    () => cancelManufacturingOrderRequest(row._id),
                                    'Manufacturing order cancelled successfully.'
                                  )
                                }
                              >
                                <FiPauseCircle />
                                Cancel
                              </button>
                            ) : null}
                          </div>
                        )
                      }
                )
              : columns.filter((column) => column.key !== 'actions')
          }
          rows={response.items}
          internalPagination={false}
        />
      )}
      <PaginationControls pagination={response.pagination} onPageChange={(page) => loadOrders({ ...filters, page })} />

      <Modal
        title={selectedOrder ? 'Edit Manufacturing Order' : 'Create Manufacturing Order'}
        open={showModal}
        onClose={() => setShowModal(false)}
      >
        <ManufacturingOrderForm
          initialValues={selectedOrder}
          products={products}
          boms={boms}
          users={users}
          onSubmit={handleSave}
          saving={saving}
        />
      </Modal>
    </div>
  );
};

export default ManufacturingOrdersPage;
