import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus } from 'react-icons/fi';
import {
  createVendorRequest,
  fetchVendorsRequest,
  updateVendorRequest
} from '../api/vendorApi';
import DataTable from '../components/DataTable';
import FeedbackBanner from '../components/FeedbackBanner';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import VendorForm from '../components/VendorForm';
import { ERP_ROLES } from '../constants/auth';
import { useAuth } from '../context/AuthContext';

const VendorsPage = () => {
  const { user } = useAuth();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');

  const loadVendors = async () => {
    try {
      setLoading(true);
      setVendors(await fetchVendorsRequest());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, []);

  const handleSubmit = async (formValues) => {
    try {
      setSaving(true);

      if (selectedVendor) {
        await updateVendorRequest(selectedVendor._id, formValues);
        setMessage('Vendor updated successfully.');
      } else {
        await createVendorRequest(formValues);
        setMessage('Vendor created successfully.');
      }

      setShowModal(false);
      setSelectedVendor(null);
      await loadVendors();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to save vendor.');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'vendorName', header: 'Vendor' },
    { key: 'contactPerson', header: 'Contact Person' },
    { key: 'phone', header: 'Phone' },
    { key: 'email', header: 'Email' },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <button
          type="button"
          className="btn-secondary gap-2 px-3 py-2"
          onClick={() => {
            setSelectedVendor(row);
            setShowModal(true);
          }}
        >
          <FiEdit2 />
          Edit
        </button>
      )
    }
  ];

  const canManageVendors = [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.PURCHASE_USER].includes(user?.role);

  return (
    <div>
      <PageHeader
        title="Vendors"
        description="Maintain vendor records used by products and purchase orders."
        stats={[
          {
            label: 'Total Vendors',
            value: vendors.length,
            description: 'Supplier records available for sourcing'
          },
          {
            label: 'Primary Contacts',
            value: vendors.filter((vendor) => vendor.contactPerson).length,
            description: 'Vendor records with named contact owners'
          },
          {
            label: 'Reachable',
            value: vendors.filter((vendor) => vendor.email || vendor.phone).length,
            description: 'Suppliers with at least one communication channel'
          }
        ]}
        action={
          canManageVendors ? (
            <button
              type="button"
              className="btn-primary gap-2"
              onClick={() => {
                setSelectedVendor(null);
                setShowModal(true);
              }}
            >
              <FiPlus />
              Add Vendor
            </button>
          ) : null
        }
      />

      <FeedbackBanner message={message} title="Vendor Update" />

      {loading ? (
        <Loader label="Loading vendors..." />
      ) : (
        <DataTable
          columns={canManageVendors ? columns : columns.filter((column) => column.key !== 'actions')}
          rows={vendors}
        />
      )}

      <Modal
        title={selectedVendor ? 'Edit Vendor' : 'Create Vendor'}
        open={showModal}
        onClose={() => setShowModal(false)}
      >
        <VendorForm initialValues={selectedVendor} onSubmit={handleSubmit} saving={saving} />
      </Modal>
    </div>
  );
};

export default VendorsPage;
