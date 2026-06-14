import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import {
  createWorkCenterRequest,
  deleteWorkCenterRequest,
  fetchWorkCentersRequest,
  updateWorkCenterRequest
} from '../api/workCenterApi';
import DataTable from '../components/DataTable';
import FeedbackBanner from '../components/FeedbackBanner';
import FilterToolbar from '../components/FilterToolbar';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import PaginationControls from '../components/PaginationControls';
import StatusBadge from '../components/StatusBadge';
import WorkCenterForm from '../components/WorkCenterForm';
import { ERP_ROLES } from '../constants/auth';
import { useAuth } from '../context/AuthContext';
import { useManufacturing } from '../context/ManufacturingContext';

const WorkCentersPage = () => {
  const { user } = useAuth();
  const { refreshLookups } = useManufacturing();
  const [response, setResponse] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ page: 1, active: 'true' });
  const [message, setMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedWorkCenter, setSelectedWorkCenter] = useState(null);

  const loadWorkCenters = async (nextFilters = filters) => {
    try {
      setLoading(true);
      const data = await fetchWorkCentersRequest({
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
    loadWorkCenters({ ...filters, page: 1 });
  }, []);

  const handleSave = async (payload) => {
    try {
      setSaving(true);
      if (selectedWorkCenter) {
        await updateWorkCenterRequest(selectedWorkCenter._id, payload);
        setMessage('Work center updated successfully.');
      } else {
        await createWorkCenterRequest(payload);
        setMessage('Work center created successfully.');
      }
      setShowModal(false);
      setSelectedWorkCenter(null);
      await refreshLookups();
      await loadWorkCenters({ ...filters, page: 1 });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to save work center.');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (workCenter) => {
    if (!window.confirm(`Archive ${workCenter.name}?`)) {
      return;
    }

    try {
      await deleteWorkCenterRequest(workCenter._id);
      setMessage('Work center archived successfully.');
      await refreshLookups();
      await loadWorkCenters({ ...filters, page: 1 });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to archive work center.');
    }
  };

  const columns = [
    { key: 'name', header: 'Name' },
    {
      key: 'description',
      header: 'Description',
      render: (row) => row.description || 'No description'
    },
    {
      key: 'active',
      header: 'Status',
      render: (row) => <StatusBadge active={row.active} />
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          <button
            type="button"
            className="btn-secondary gap-2 px-3 py-2"
            onClick={() => {
              setSelectedWorkCenter(row);
              setShowModal(true);
            }}
          >
            <FiEdit2 />
            Edit
          </button>
          {row.active ? (
            <button type="button" className="btn-secondary gap-2 px-3 py-2" onClick={() => handleArchive(row)}>
              <FiTrash2 />
              Archive
            </button>
          ) : null}
        </div>
      )
    }
  ];

  const canManageWorkCenters = [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.MANUFACTURING_USER].includes(
    user?.role
  );

  return (
    <div>
      <PageHeader
        title="Work Centers"
        description="Manage the physical or logical production areas used by manufacturing operations."
        stats={[
          {
            label: 'Visible Centers',
            value: response.pagination?.total || response.items.length,
            description: 'Work centers matching the current filter'
          },
          {
            label: 'Active',
            value: response.items.filter((item) => item.active).length,
            description: 'Centers currently available for routing'
          },
          {
            label: 'Archived',
            value: response.items.filter((item) => !item.active).length,
            description: 'Inactive centers kept for reference'
          }
        ]}
        action={
          canManageWorkCenters ? (
            <button
              type="button"
              className="btn-primary gap-2"
              onClick={() => {
                setSelectedWorkCenter(null);
                setShowModal(true);
              }}
            >
              <FiPlus />
              Add Work Center
            </button>
          ) : null
        }
      />

      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        onSearch={() => loadWorkCenters({ ...filters, page: 1 })}
        searchPlaceholder="Search by work center name or description"
      >
        <select
          className="field md:max-w-xs"
          value={filters.active}
          onChange={(event) => {
            const nextFilters = { ...filters, active: event.target.value, page: 1 };
            setFilters(nextFilters);
            loadWorkCenters(nextFilters);
          }}
        >
          <option value="true">Active Work Centers</option>
          <option value="false">Archived Work Centers</option>
        </select>
      </FilterToolbar>

      <FeedbackBanner message={message} title="Work Center Update" />

      {loading ? (
        <Loader label="Loading work centers..." />
      ) : (
        <DataTable
          columns={canManageWorkCenters ? columns : columns.filter((column) => column.key !== 'actions')}
          rows={response.items}
          internalPagination={false}
        />
      )}
      <PaginationControls
        pagination={response.pagination}
        onPageChange={(page) => loadWorkCenters({ ...filters, page })}
      />

      <Modal
        title={selectedWorkCenter ? 'Edit Work Center' : 'Create Work Center'}
        open={showModal}
        onClose={() => setShowModal(false)}
      >
        <WorkCenterForm initialValues={selectedWorkCenter} onSubmit={handleSave} saving={saving} />
      </Modal>
    </div>
  );
};

export default WorkCentersPage;
