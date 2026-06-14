import { useEffect, useState } from 'react';
import { FiCheckCircle, FiDownload, FiPlus } from 'react-icons/fi';
import { fetchProductsRequest } from '../api/productApi';
import {
  confirmPurchaseOrderRequest,
  createPurchaseOrderRequest,
  fetchPurchaseOrdersRequest,
  receivePurchaseOrderRequest
} from '../api/purchaseOrderApi';
import { fetchVendorsRequest } from '../api/vendorApi';
import DataTable from '../components/DataTable';
import FeedbackBanner from '../components/FeedbackBanner';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import OrderStatusBadge from '../components/OrderStatusBadge';
import PageHeader from '../components/PageHeader';
import PurchaseOrderForm from '../components/PurchaseOrderForm';
import { ERP_ROLES } from '../constants/auth';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/currency';

const buildItemsLabel = (items = []) => {
  return items.map((item) => `${item.product?.productName || 'Product'} x ${item.qty}`).join(', ');
};

const PurchaseOrdersPage = () => {
  const { user } = useAuth();
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');

  const loadPageData = async () => {
    try {
      setLoading(true);
      const [ordersResponse, vendorsResponse, productsResponse] = await Promise.all([
        fetchPurchaseOrdersRequest(),
        fetchVendorsRequest(),
        fetchProductsRequest({ active: true })
      ]);

      setPurchaseOrders(ordersResponse);
      setVendors(vendorsResponse);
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
      await createPurchaseOrderRequest(payload);
      setMessage('Purchase order created successfully.');
      setShowModal(false);
      await loadPageData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to create purchase order.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirm = async (orderId) => {
    try {
      await confirmPurchaseOrderRequest(orderId);
      setMessage('Purchase order confirmed successfully.');
      await loadPageData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to confirm purchase order.');
    }
  };

  const handleReceive = async (orderId) => {
    try {
      await receivePurchaseOrderRequest(orderId);
      setMessage('Receipt posted successfully.');
      await loadPageData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to receive purchase order.');
    }
  };

  const columns = [
    { key: 'poNumber', header: 'PO #' },
    {
      key: 'vendor',
      header: 'Vendor',
      render: (row) => row.vendor?.vendorName || 'Unknown Vendor'
    },
    {
      key: 'items',
      header: 'Items',
      render: (row) => <span className="line-clamp-2">{buildItemsLabel(row.items)}</span>
    },
    {
      key: 'expectedDate',
      header: 'Expected',
      render: (row) => (row.expectedDate ? new Date(row.expectedDate).toLocaleDateString() : '-')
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
          {['Confirmed', 'Partially Received'].includes(row.status) ? (
            <button type="button" className="btn-secondary gap-2 px-3 py-2" onClick={() => handleReceive(row._id)}>
              <FiDownload />
              Receive
            </button>
          ) : null}
        </div>
      )
    }
  ];

  const canCreateOrConfirm = [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.PURCHASE_USER].includes(user?.role);
  const canReceive = [ERP_ROLES.COMPANY_ADMIN, ERP_ROLES.PURCHASE_USER, ERP_ROLES.INVENTORY_MANAGER].includes(
    user?.role
  );
  const purchaseSummary = {
    total: purchaseOrders.length,
    draft: purchaseOrders.filter((order) => order.status === 'Draft').length,
    receiptQueue: purchaseOrders.filter((order) =>
      ['Confirmed', 'Partially Received'].includes(order.status)
    ).length,
    committedSpend: purchaseOrders.reduce((total, order) => total + Number(order.totalAmount || 0), 0)
  };

  if (loading) {
    return <Loader label="Loading purchase orders..." />;
  }

  return (
    <div>
      <PageHeader
        title="Purchase Orders"
        description="Create supplier orders, confirm procurement, and receive stock into inventory."
        stats={[
          {
            label: 'Total Orders',
            value: purchaseSummary.total,
            description: 'Procurement orders captured'
          },
          {
            label: 'Draft Orders',
            value: purchaseSummary.draft,
            description: 'Orders still awaiting confirmation'
          },
          {
            label: 'Receipt Queue',
            value: purchaseSummary.receiptQueue,
            description: 'Confirmed orders awaiting receipt'
          },
          {
            label: 'Committed Spend',
            value: formatCurrency(purchaseSummary.committedSpend),
            description: 'Total purchase order value'
          }
        ]}
        action={
          canCreateOrConfirm ? (
            <button type="button" className="btn-primary gap-2" onClick={() => setShowModal(true)}>
              <FiPlus />
              Create PO
            </button>
          ) : null
        }
      />

      <FeedbackBanner message={message} title="Purchase Order Update" />

      <DataTable
        columns={
          canCreateOrConfirm || canReceive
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
                          {canReceive && ['Confirmed', 'Partially Received'].includes(row.status) ? (
                            <button
                              type="button"
                              className="btn-secondary gap-2 px-3 py-2"
                              onClick={() => handleReceive(row._id)}
                            >
                              <FiDownload />
                              Receive
                            </button>
                          ) : null}
                        </div>
                      )
                    }
              )
            : columns.filter((column) => column.key !== 'actions')
        }
        rows={purchaseOrders}
      />

      <Modal title="Create Purchase Order" open={showModal} onClose={() => setShowModal(false)}>
        <PurchaseOrderForm vendors={vendors} products={products} onSubmit={handleCreate} saving={saving} />
      </Modal>
    </div>
  );
};

export default PurchaseOrdersPage;
