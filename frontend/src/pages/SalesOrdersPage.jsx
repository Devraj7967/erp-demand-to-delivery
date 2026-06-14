import { useEffect, useState } from 'react';
import { FiCheckCircle, FiPackage, FiPlus } from 'react-icons/fi';
import { fetchCustomersRequest } from '../api/customerApi';
import { fetchProductsRequest } from '../api/productApi';
import {
  confirmSalesOrderRequest,
  createSalesOrderRequest,
  deliverSalesOrderRequest,
  fetchSalesOrdersRequest
} from '../api/salesOrderApi';
import DataTable from '../components/DataTable';
import FeedbackBanner from '../components/FeedbackBanner';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import OrderStatusBadge from '../components/OrderStatusBadge';
import PageHeader from '../components/PageHeader';
import SalesOrderForm from '../components/SalesOrderForm';
import { ERP_ROLES } from '../constants/auth';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/currency';

const buildItemsLabel = (items = []) => {
  return items.map((item) => `${item.product?.productName || 'Product'} x ${item.qty}`).join(', ');
};

const SalesOrdersPage = () => {
  const { user } = useAuth();
  const [salesOrders, setSalesOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');

  const loadPageData = async () => {
    try {
      setLoading(true);
      const [ordersResponse, customersResponse, productsResponse] = await Promise.all([
        fetchSalesOrdersRequest(),
        fetchCustomersRequest(),
        fetchProductsRequest({ active: true })
      ]);

      setSalesOrders(ordersResponse);
      setCustomers(customersResponse);
      setProducts(productsResponse);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPageData();
  }, []);

  const handleCreate = async (payload) => {
    try {
      setSaving(true);
      await createSalesOrderRequest(payload);
      setMessage('Sales order created successfully.');
      setShowModal(false);
      await loadPageData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to create sales order.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirm = async (orderId) => {
    try {
      await confirmSalesOrderRequest(orderId);
      setMessage('Sales order confirmed and stock reserved.');
      await loadPageData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to confirm sales order.');
    }
  };

  const handleDeliver = async (orderId) => {
    try {
      await deliverSalesOrderRequest(orderId);
      setMessage('Delivery posted successfully.');
      await loadPageData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to deliver sales order.');
    }
  };

  const columns = [
    { key: 'orderNumber', header: 'Order #' },
    {
      key: 'customer',
      header: 'Customer',
      render: (row) => row.customer?.name || 'Unknown Customer'
    },
    {
      key: 'items',
      header: 'Items',
      render: (row) => <span className="line-clamp-2">{buildItemsLabel(row.items)}</span>
    },
    {
      key: 'totalAmount',
      header: 'Total',
      render: (row) => formatCurrency(row.totalAmount)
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
        <div className="flex gap-2">
          {row.status === 'Draft' ? (
            <button type="button" className="btn-secondary gap-2 px-3 py-2" onClick={() => handleConfirm(row._id)}>
              <FiCheckCircle />
              Confirm
            </button>
          ) : null}
          {['Confirmed', 'Partially Delivered'].includes(row.status) ? (
            <button type="button" className="btn-secondary gap-2 px-3 py-2" onClick={() => handleDeliver(row._id)}>
              <FiPackage />
              Deliver
            </button>
          ) : null}
        </div>
      )
    }
  ];

  const canCreateOrConfirm = [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.SALES_USER].includes(user?.role);
  const canDeliver = [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.SALES_USER, ERP_ROLES.INVENTORY_MANAGER].includes(
    user?.role
  );
  const salesSummary = {
    total: salesOrders.length,
    draft: salesOrders.filter((order) => order.status === 'Draft').length,
    deliveryQueue: salesOrders.filter((order) =>
      ['Confirmed', 'Partially Delivered'].includes(order.status)
    ).length,
    bookedRevenue: salesOrders.reduce((total, order) => total + Number(order.totalAmount || 0), 0)
  };

  if (loading) {
    return <Loader label="Loading sales orders..." />;
  }

  return (
    <div>
      <PageHeader
        title="Sales Orders"
        description="Create customer orders, confirm them, reserve stock, and trigger deliveries."
        stats={[
          {
            label: 'Total Orders',
            value: salesSummary.total,
            description: 'Customer orders in this workspace'
          },
          {
            label: 'Draft Orders',
            value: salesSummary.draft,
            description: 'Orders still awaiting confirmation'
          },
          {
            label: 'Delivery Queue',
            value: salesSummary.deliveryQueue,
            description: 'Orders pending outbound completion'
          },
          {
            label: 'Booked Revenue',
            value: formatCurrency(salesSummary.bookedRevenue),
            description: 'Total sales order value'
          }
        ]}
        action={
          canCreateOrConfirm ? (
            <button type="button" className="btn-primary gap-2" onClick={() => setShowModal(true)}>
              <FiPlus />
              Create SO
            </button>
          ) : null
        }
      />

      <FeedbackBanner message={message} title="Sales Order Update" />

      <DataTable
        columns={
          canCreateOrConfirm || canDeliver
            ? columns.map((column) =>
                column.key !== 'actions'
                  ? column
                  : {
                      ...column,
                      render: (row) => (
                        <div className="flex gap-2">
                          {canCreateOrConfirm && row.status === 'Draft' ? (
                            <button
                              type="button"
                              className="btn-secondary gap-2 px-3 py-2"
                              onClick={() => handleConfirm(row._id)}
                            >
                              <FiCheckCircle />
                              Confirm
                            </button>
                          ) : null}
                          {canDeliver && ['Confirmed', 'Partially Delivered'].includes(row.status) ? (
                            <button
                              type="button"
                              className="btn-secondary gap-2 px-3 py-2"
                              onClick={() => handleDeliver(row._id)}
                            >
                              <FiPackage />
                              Deliver
                            </button>
                          ) : null}
                        </div>
                      )
                    }
              )
            : columns.filter((column) => column.key !== 'actions')
        }
        rows={salesOrders}
      />

      <Modal title="Create Sales Order" open={showModal} onClose={() => setShowModal(false)}>
        <SalesOrderForm customers={customers} products={products} onSubmit={handleCreate} saving={saving} />
      </Modal>
    </div>
  );
};

export default SalesOrdersPage;
