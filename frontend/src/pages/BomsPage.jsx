import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import {
  createBoMRequest,
  deleteBoMRequest,
  fetchBoMsRequest,
  updateBoMRequest
} from '../api/bomApi';
import BomForm from '../components/BomForm';
import DataTable from '../components/DataTable';
import FeedbackBanner from '../components/FeedbackBanner';
import FilterToolbar from '../components/FilterToolbar';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import PaginationControls from '../components/PaginationControls';
import StatusBadge from '../components/StatusBadge';
import { ERP_ROLES } from '../constants/auth';
import { useAuth } from '../context/AuthContext';
import { useManufacturing } from '../context/ManufacturingContext';

const summarizeComponents = (components = []) =>
  components
    .map(
      (component) =>
        `${component.componentProduct?.productName || 'Component'} x ${Number(component.quantity).toLocaleString()}`
    )
    .join(', ');

const BomsPage = () => {
  const { user } = useAuth();
  const { products, componentProducts, workCenters, refreshLookups } = useManufacturing();
  const [response, setResponse] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ page: 1, active: 'true' });
  const [message, setMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedBom, setSelectedBom] = useState(null);

  const loadBoms = async (nextFilters = filters) => {
    try {
      setLoading(true);
      const data = await fetchBoMsRequest({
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
    loadBoms({ ...filters, page: 1 });
  }, []);

  const handleSave = async (payload) => {
    try {
      setSaving(true);
      if (selectedBom) {
        await updateBoMRequest(selectedBom._id, payload);
        setMessage('BoM updated successfully.');
      } else {
        await createBoMRequest(payload);
        setMessage('BoM created successfully.');
      }
      setShowModal(false);
      setSelectedBom(null);
      await refreshLookups();
      await loadBoms({ ...filters, page: 1 });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to save BoM.');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (bom) => {
    if (!window.confirm(`Archive the BoM for ${bom.product?.productName}?`)) {
      return;
    }

    try {
      await deleteBoMRequest(bom._id);
      setMessage('BoM archived successfully.');
      await refreshLookups();
      await loadBoms({ ...filters, page: 1 });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to archive BoM.');
    }
  };

  const columns = [
    {
      key: 'product',
      header: 'Product',
      render: (row) => row.product?.productName || 'Unknown Product'
    },
    {
      key: 'components',
      header: 'Components',
      render: (row) => <span className="line-clamp-2">{summarizeComponents(row.components)}</span>
    },
    {
      key: 'operations',
      header: 'Operations',
      render: (row) => row.operations?.length || 0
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
          <button type="button" className="btn-secondary gap-2 px-3 py-2" onClick={() => {
            setSelectedBom(row);
            setShowModal(true);
          }}>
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

  const canManageBoms = [
    ERP_ROLES.COMPANY_ADMIN,
    ERP_ROLES.MANUFACTURING_USER,
    ERP_ROLES.INVENTORY_MANAGER
  ].includes(user?.role);
  const canArchiveBoms = [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.MANUFACTURING_USER].includes(user?.role);

  return (
    <div>
      <PageHeader
        title="BoM Management"
        description="Maintain manufacturing bills of material with reusable components and routed operations."
        stats={[
          {
            label: 'Visible BoMs',
            value: response.pagination?.total || response.items.length,
            description: 'Bills of material matching the current filter'
          },
          {
            label: 'Active',
            value: response.items.filter((item) => item.active).length,
            description: 'Currently usable BoM structures'
          },
          {
            label: 'Components',
            value: response.items.reduce((total, item) => total + Number(item.components?.length || 0), 0),
            description: 'Components defined in the visible set'
          }
        ]}
        action={
          canManageBoms ? (
            <button
              type="button"
              className="btn-primary gap-2"
              onClick={() => {
                setSelectedBom(null);
                setShowModal(true);
              }}
            >
              <FiPlus />
              Create BoM
            </button>
          ) : null
        }
      />

      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        onSearch={() => loadBoms({ ...filters, page: 1 })}
        searchPlaceholder="Search by finished product name or SKU"
      >
        <select
          className="field md:max-w-xs"
          value={filters.active}
          onChange={(event) => {
            const nextFilters = { ...filters, active: event.target.value, page: 1 };
            setFilters(nextFilters);
            loadBoms(nextFilters);
          }}
        >
          <option value="true">Active BoMs</option>
          <option value="false">Archived BoMs</option>
        </select>
      </FilterToolbar>

      <FeedbackBanner message={message} title="BoM Update" />

      {loading ? (
        <Loader label="Loading BoMs..." />
      ) : (
        <DataTable
          columns={
            canManageBoms || canArchiveBoms
              ? columns.map((column) =>
                  column.key !== 'actions'
                    ? column
                    : {
                        ...column,
                        render: (row) => (
                          <div className="flex gap-2">
                            {canManageBoms ? (
                              <button
                                type="button"
                                className="btn-secondary gap-2 px-3 py-2"
                                onClick={() => {
                                  setSelectedBom(row);
                                  setShowModal(true);
                                }}
                              >
                                <FiEdit2 />
                                Edit
                              </button>
                            ) : null}
                            {canArchiveBoms && row.active ? (
                              <button
                                type="button"
                                className="btn-secondary gap-2 px-3 py-2"
                                onClick={() => handleArchive(row)}
                              >
                                <FiTrash2 />
                                Archive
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
      <PaginationControls pagination={response.pagination} onPageChange={(page) => loadBoms({ ...filters, page })} />

      <Modal title={selectedBom ? 'Edit BoM' : 'Create BoM'} open={showModal} onClose={() => setShowModal(false)}>
        <BomForm
          initialValues={selectedBom}
          products={products}
          componentProducts={componentProducts}
          workCenters={workCenters}
          onSubmit={handleSave}
          saving={saving}
        />
      </Modal>
    </div>
  );
};

export default BomsPage;
