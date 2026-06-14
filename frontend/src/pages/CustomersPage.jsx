import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus } from 'react-icons/fi';
import {
  createCustomerRequest,
  fetchCustomersRequest,
  updateCustomerRequest
} from '../api/customerApi';
import CustomerForm from '../components/CustomerForm';
import DataTable from '../components/DataTable';
import FeedbackBanner from '../components/FeedbackBanner';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import { ERP_ROLES } from '../constants/auth';
import { useAuth } from '../context/AuthContext';

const CustomersPage = () => {
  const { user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');

  const loadCustomers = async () => {
    try {
      setLoading(true);
      setCustomers(await fetchCustomersRequest());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleSubmit = async (formValues) => {
    try {
      setSaving(true);

      if (selectedCustomer) {
        await updateCustomerRequest(selectedCustomer._id, formValues);
        setMessage('Customer updated successfully.');
      } else {
        await createCustomerRequest(formValues);
        setMessage('Customer created successfully.');
      }

      setShowModal(false);
      setSelectedCustomer(null);
      await loadCustomers();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to save customer.');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'name', header: 'Customer' },
    { key: 'phone', header: 'Phone' },
    { key: 'email', header: 'Email' },
    { key: 'address', header: 'Address' },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <button
          type="button"
          className="btn-secondary gap-2 px-3 py-2"
          onClick={() => {
            setSelectedCustomer(row);
            setShowModal(true);
          }}
        >
          <FiEdit2 />
          Edit
        </button>
      )
    }
  ];

  const canManageCustomers = [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.SALES_USER].includes(user?.role);

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Maintain the customer master used in sales orders."
        stats={[
          {
            label: 'Total Customers',
            value: customers.length,
            description: 'Customer records available for commercial workflows'
          },
          {
            label: 'With Email',
            value: customers.filter((customer) => customer.email).length,
            description: 'Customers ready for digital communication'
          },
          {
            label: 'With Phone',
            value: customers.filter((customer) => customer.phone).length,
            description: 'Contacts with a direct phone number'
          }
        ]}
        action={
          canManageCustomers ? (
            <button
              type="button"
              className="btn-primary gap-2"
              onClick={() => {
                setSelectedCustomer(null);
                setShowModal(true);
              }}
            >
              <FiPlus />
              Add Customer
            </button>
          ) : null
        }
      />

      <FeedbackBanner message={message} title="Customer Update" />

      {loading ? (
        <Loader label="Loading customers..." />
      ) : (
        <DataTable
          columns={canManageCustomers ? columns : columns.filter((column) => column.key !== 'actions')}
          rows={customers}
        />
      )}

      <Modal
        title={selectedCustomer ? 'Edit Customer' : 'Create Customer'}
        open={showModal}
        onClose={() => setShowModal(false)}
      >
        <CustomerForm initialValues={selectedCustomer} onSubmit={handleSubmit} saving={saving} />
      </Modal>
    </div>
  );
};

export default CustomersPage;
