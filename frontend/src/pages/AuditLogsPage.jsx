import { useEffect, useState } from 'react';
import { FiEye } from 'react-icons/fi';
import { fetchAuditLogsRequest } from '../api/auditLogApi';
import DataTable from '../components/DataTable';
import FilterToolbar from '../components/FilterToolbar';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import PaginationControls from '../components/PaginationControls';

const AuditLogsPage = () => {
  const [response, setResponse] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ page: 1, module: '', action: '' });
  const [selectedLog, setSelectedLog] = useState(null);

  const loadAuditLogs = async (nextFilters = filters) => {
    try {
      setLoading(true);
      const data = await fetchAuditLogsRequest({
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
    loadAuditLogs({ ...filters, page: 1 });
  }, []);

  const columns = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (row) => new Date(row.timestamp || row.createdAt).toLocaleString()
    },
    {
      key: 'user',
      header: 'User',
      render: (row) => row.user?.name || 'System'
    },
    { key: 'module', header: 'Module' },
    { key: 'action', header: 'Action' },
    {
      key: 'referenceId',
      header: 'Reference',
      render: (row) => row.referenceId || row.referenceType || 'N/A'
    },
    {
      key: 'message',
      header: 'Message'
    },
    {
      key: 'details',
      header: 'Details',
      render: (row) => (
        <button type="button" className="btn-secondary gap-2 px-3 py-2" onClick={() => setSelectedLog(row)}>
          <FiEye />
          View
        </button>
      )
    }
  ];

  return (
    <div>
      <PageHeader
        title="Audit Logs"
        description="Review create, update, status, and stock movement history across the ERP."
      />

      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        onSearch={() => loadAuditLogs({ ...filters, page: 1 })}
        searchPlaceholder="Search by module, action, user, or reference"
      >
        <select
          className="field md:max-w-xs"
          value={filters.module}
          onChange={(event) => {
            const nextFilters = { ...filters, module: event.target.value, page: 1 };
            setFilters(nextFilters);
            loadAuditLogs(nextFilters);
          }}
        >
          <option value="">All modules</option>
          <option value="BoM">BoM</option>
          <option value="Work Center">Work Center</option>
          <option value="Manufacturing">Manufacturing</option>
          <option value="Inventory">Inventory</option>
          <option value="Purchase">Purchase</option>
          <option value="Sales">Sales</option>
          <option value="Procurement">Procurement</option>
        </select>
        <select
          className="field md:max-w-xs"
          value={filters.action}
          onChange={(event) => {
            const nextFilters = { ...filters, action: event.target.value, page: 1 };
            setFilters(nextFilters);
            loadAuditLogs(nextFilters);
          }}
        >
          <option value="">All actions</option>
          <option value="Create">Create</option>
          <option value="Update">Update</option>
          <option value="Delete">Delete</option>
          <option value="Status Change">Status Change</option>
          <option value="Stock Movement">Stock Movement</option>
        </select>
      </FilterToolbar>

      {loading ? (
        <Loader label="Loading audit logs..." />
      ) : (
        <DataTable columns={columns} rows={response.items} internalPagination={false} />
      )}
      <PaginationControls pagination={response.pagination} onPageChange={(page) => loadAuditLogs({ ...filters, page })} />

      <Modal title="Audit Details" open={Boolean(selectedLog)} onClose={() => setSelectedLog(null)}>
        {selectedLog ? (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Before Data</p>
                <pre className="mt-3 overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">
                  {JSON.stringify(selectedLog.beforeData, null, 2)}
                </pre>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">After Data</p>
                <pre className="mt-3 overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">
                  {JSON.stringify(selectedLog.afterData, null, 2)}
                </pre>
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Metadata</p>
              <pre className="mt-3 overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">
                {JSON.stringify(selectedLog.metadata, null, 2)}
              </pre>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default AuditLogsPage;
