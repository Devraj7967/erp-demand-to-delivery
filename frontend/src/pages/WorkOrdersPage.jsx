import { useEffect, useState } from 'react';
import { FiCheckCircle, FiPlayCircle } from 'react-icons/fi';
import { completeWorkOrderRequest, fetchWorkOrdersRequest, startWorkOrderRequest } from '../api/workOrderApi';
import DataTable from '../components/DataTable';
import FeedbackBanner from '../components/FeedbackBanner';
import FilterToolbar from '../components/FilterToolbar';
import Loader from '../components/Loader';
import OrderStatusBadge from '../components/OrderStatusBadge';
import PageHeader from '../components/PageHeader';
import PaginationControls from '../components/PaginationControls';
import { ERP_ROLES } from '../constants/auth';
import { useAuth } from '../context/AuthContext';
import { useDashboard } from '../context/DashboardContext';
import { useManufacturing } from '../context/ManufacturingContext';

const WorkOrdersPage = () => {
  const { user } = useAuth();
  const { workCenters } = useManufacturing();
  const { refreshDashboard } = useDashboard();
  const [response, setResponse] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ page: 1, status: '', workCenter: '' });
  const [message, setMessage] = useState('');

  const loadWorkOrders = async (nextFilters = filters) => {
    try {
      setLoading(true);
      const data = await fetchWorkOrdersRequest({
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
    loadWorkOrders({ ...filters, page: 1 });
  }, []);

  const handleAction = async (handler, successMessage) => {
    try {
      await handler();
      setMessage(successMessage);
      await Promise.all([refreshDashboard(), loadWorkOrders({ ...filters, page: 1 })]);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to update work order.');
    }
  };

  const columns = [
    {
      key: 'manufacturingOrder',
      header: 'MO #',
      render: (row) => row.manufacturingOrder?.moNumber || 'Unknown'
    },
    {
      key: 'product',
      header: 'Product',
      render: (row) => row.manufacturingOrder?.product?.productName || 'Unknown Product'
    },
    { key: 'operationName', header: 'Operation' },
    {
      key: 'workCenter',
      header: 'Work Center',
      render: (row) => row.workCenter?.name || 'Unknown Work Center'
    },
    { key: 'duration', header: 'Duration' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <OrderStatusBadge status={row.status} />
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          {row.status === 'Ready' ? (
            <button
              type="button"
              className="btn-secondary gap-2 px-3 py-2"
              onClick={() =>
                handleAction(() => startWorkOrderRequest(row._id), 'Work order started successfully.')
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
                handleAction(() => completeWorkOrderRequest(row._id), 'Work order completed successfully.')
              }
            >
              <FiCheckCircle />
              Complete
            </button>
          ) : null}
        </div>
      )
    }
  ];

  const canAdvanceWorkOrders = [
    ERP_ROLES.COMPANY_ADMIN,
    ERP_ROLES.MANUFACTURING_USER,
    ERP_ROLES.INVENTORY_MANAGER
  ].includes(user?.role);

  return (
    <div>
      <PageHeader
        title="Work Orders"
        description="Track and execute each routed manufacturing operation in sequence."
        stats={[
          {
            label: 'Visible Orders',
            value: response.pagination?.total || response.items.length,
            description: 'Work orders matching the current criteria'
          },
          {
            label: 'Ready',
            value: response.items.filter((item) => item.status === 'Ready').length,
            description: 'Operations ready to start'
          },
          {
            label: 'In Progress',
            value: response.items.filter((item) => item.status === 'In Progress').length,
            description: 'Currently executing operations'
          }
        ]}
      />

      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        onSearch={() => loadWorkOrders({ ...filters, page: 1 })}
        searchPlaceholder="Search by MO number, operation, or work center"
      >
        <select
          className="field md:max-w-xs"
          value={filters.status}
          onChange={(event) => {
            const nextFilters = { ...filters, status: event.target.value, page: 1 };
            setFilters(nextFilters);
            loadWorkOrders(nextFilters);
          }}
        >
          <option value="">All statuses</option>
          <option value="Draft">Draft</option>
          <option value="Ready">Ready</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select
          className="field md:max-w-xs"
          value={filters.workCenter}
          onChange={(event) => {
            const nextFilters = { ...filters, workCenter: event.target.value, page: 1 };
            setFilters(nextFilters);
            loadWorkOrders(nextFilters);
          }}
        >
          <option value="">All work centers</option>
          {workCenters.map((workCenter) => (
            <option key={workCenter._id} value={workCenter._id}>
              {workCenter.name}
            </option>
          ))}
        </select>
      </FilterToolbar>

      <FeedbackBanner message={message} title="Work Order Update" />

      {loading ? (
        <Loader label="Loading work orders..." />
      ) : (
        <DataTable
          columns={
            canAdvanceWorkOrders
              ? columns.map((column) =>
                  column.key !== 'actions'
                    ? column
                    : {
                        ...column,
                        render: (row) => (
                          <div className="flex gap-2">
                            {row.status === 'Ready' ? (
                              <button
                                type="button"
                                className="btn-secondary gap-2 px-3 py-2"
                                onClick={() =>
                                  handleAction(
                                    () => startWorkOrderRequest(row._id),
                                    'Work order started successfully.'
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
                                  handleAction(
                                    () => completeWorkOrderRequest(row._id),
                                    'Work order completed successfully.'
                                  )
                                }
                              >
                                <FiCheckCircle />
                                Complete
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
      <PaginationControls pagination={response.pagination} onPageChange={(page) => loadWorkOrders({ ...filters, page })} />
    </div>
  );
};

export default WorkOrdersPage;
