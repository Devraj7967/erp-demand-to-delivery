import { useEffect, useMemo, useState } from 'react';
import { FiEdit2, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import {
  createProductRequest,
  deleteProductRequest,
  fetchProductsRequest,
  updateProductRequest
} from '../api/productApi';
import DataTable from '../components/DataTable';
import FeedbackBanner from '../components/FeedbackBanner';
import FilterToolbar from '../components/FilterToolbar';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import ProductForm from '../components/ProductForm';
import StatusBadge from '../components/StatusBadge';
import { canDeactivateProducts, canEditProducts } from '../constants/auth';
import { useAuth } from '../context/AuthContext';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [message, setMessage] = useState('');

  const { user } = useAuth();

  const canCreateOrEdit = canEditProducts(user);
  const canDeactivate = canDeactivateProducts(user);
  const productSummary = useMemo(() => {
    const activeCount = products.filter((product) => product.active).length;
    const manufacturedCount = products.filter(
      (product) => product.procurementType === 'Manufacturing'
    ).length;

    return {
      total: products.length,
      active: activeCount,
      manufactured: manufacturedCount
    };
  }, [products]);

  const loadProducts = async (query = '') => {
    try {
      setLoading(true);
      const response = await fetchProductsRequest({ search: query });
      setProducts(response);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSave = async (formValues) => {
    try {
      setSaving(true);

      if (selectedProduct) {
        await updateProductRequest(selectedProduct._id, formValues);
        setMessage('Product updated successfully.');
      } else {
        await createProductRequest(formValues);
        setMessage('Product created successfully.');
      }

      setShowModal(false);
      setSelectedProduct(null);
      await loadProducts(search);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(`Deactivate ${product.productName}?`);

    if (!confirmed) {
      return;
    }

    try {
      await deleteProductRequest(product._id);
      setMessage('Product deactivated successfully.');
      await loadProducts(search);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to deactivate product.');
    }
  };

  const columns = [
    {
      key: 'productName',
      header: 'Product'
    },
    {
      key: 'sku',
      header: 'SKU'
    },
    {
      key: 'productType',
      header: 'Type'
    },
    {
      key: 'freeToUseQty',
      header: 'Free Qty'
    },
    {
      key: 'procurementStrategy',
      header: 'Strategy'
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
          {canCreateOrEdit ? (
            <button type="button" className="btn-secondary gap-2 px-3 py-2" onClick={() => handleEdit(row)}>
              <FiEdit2 />
              Edit
            </button>
          ) : null}
          {canDeactivate ? (
            <button type="button" className="btn-secondary gap-2 px-3 py-2" onClick={() => handleDelete(row)}>
              <FiTrash2 />
              Deactivate
            </button>
          ) : null}
        </div>
      )
    }
  ];

  return (
    <div>
      <PageHeader
        title="Product Management"
        description="Create, update, and review ERP products with stock availability and procurement settings."
        action={
          canCreateOrEdit ? (
            <button
              type="button"
              className="btn-primary gap-2"
              onClick={() => {
                setSelectedProduct(null);
                setShowModal(true);
              }}
            >
              <FiPlus />
              Add Product
            </button>
          ) : null
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="panel-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Total</p>
          <p className="mt-3 text-3xl font-extrabold text-slate-950">{productSummary.total}</p>
          <p className="mt-2 text-sm text-slate-500">Products currently available in the ERP catalog.</p>
        </div>
        <div className="panel-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Active</p>
          <p className="mt-3 text-3xl font-extrabold text-brand-700">{productSummary.active}</p>
          <p className="mt-2 text-sm text-slate-500">Live products ready for order, planning, or stock use.</p>
        </div>
        <div className="panel-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Manufacturing</p>
          <p className="mt-3 text-3xl font-extrabold text-slate-950">{productSummary.manufactured}</p>
          <p className="mt-2 text-sm text-slate-500">Items routed through BoM and production operations.</p>
        </div>
      </div>

      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        onSearch={() => loadProducts(search)}
        searchPlaceholder="Search by product name, SKU, or vendor"
        action={
          <button type="button" className="btn-secondary gap-2" onClick={() => loadProducts(search)}>
            <FiSearch />
            Refresh Results
          </button>
        }
      >
        <div className="flex items-center">
          <div className="rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 text-sm text-slate-500 shadow-[0_12px_26px_-24px_rgba(15,23,42,0.45)]">
            Manage pricing, stock posture, and procurement strategy from one list.
          </div>
        </div>
      </FilterToolbar>

      <FeedbackBanner message={message} title="Product Update" />

      {loading ? <Loader label="Loading products..." /> : <DataTable columns={columns} rows={products} />}

      <Modal
        title={selectedProduct ? 'Edit Product' : 'Create Product'}
        open={showModal}
        onClose={() => setShowModal(false)}
      >
        <ProductForm initialValues={selectedProduct} onSubmit={handleSave} saving={saving} />
      </Modal>
    </div>
  );
};

export default ProductsPage;
