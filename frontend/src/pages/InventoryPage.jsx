import { useEffect, useMemo, useState } from 'react';
import { FiRefreshCcw } from 'react-icons/fi';
import { createStockAdjustmentRequest, fetchInventoryRequest } from '../api/inventoryApi';
import DataTable from '../components/DataTable';
import FeedbackBanner from '../components/FeedbackBanner';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import { ERP_ROLES } from '../constants/auth';
import { useAuth } from '../context/AuthContext';

const adjustmentState = {
  product: '',
  movementType: 'IN',
  qty: 1,
  referenceType: 'Manual Adjustment',
  referenceId: '',
  remarks: ''
};

const InventoryPage = () => {
  const { user } = useAuth();
  const [inventory, setInventory] = useState({ ledgerEntries: [], products: [] });
  const [formState, setFormState] = useState(adjustmentState);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const inventorySummary = useMemo(() => {
    const totals = inventory.products.reduce(
      (accumulator, product) => {
        accumulator.onHand += Number(product.onHandQty || 0);
        accumulator.freeToUse += Number(product.freeToUseQty || 0);
        if (Number(product.freeToUseQty || 0) <= 0) {
          accumulator.attention += 1;
        }
        return accumulator;
      },
      { onHand: 0, freeToUse: 0, attention: 0 }
    );

    return {
      skuCount: inventory.products.length,
      ledgerCount: inventory.ledgerEntries.length,
      ...totals
    };
  }, [inventory]);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const response = await fetchInventoryRequest();
      setInventory(response);

      if (!formState.product && response.products.length > 0) {
        setFormState((current) => ({
          ...current,
          product: response.products[0]._id
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      await createStockAdjustmentRequest(formState);
      setMessage('Stock movement posted successfully.');
      setFormState((current) => ({
        ...adjustmentState,
        product: current.product
      }));
      await loadInventory();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to post stock movement.');
    } finally {
      setSaving(false);
    }
  };

  const stockColumns = [
    {
      key: 'productName',
      header: 'Product'
    },
    {
      key: 'sku',
      header: 'SKU'
    },
    {
      key: 'onHandQty',
      header: 'On Hand'
    },
    {
      key: 'reservedQty',
      header: 'Reserved'
    },
    {
      key: 'freeToUseQty',
      header: 'Free To Use'
    }
  ];

  const ledgerColumns = [
    {
      key: 'product',
      header: 'Product',
      render: (row) => row.product?.productName || 'Unknown Product'
    },
    {
      key: 'movementType',
      header: 'Movement'
    },
    {
      key: 'qty',
      header: 'Qty'
    },
    {
      key: 'beforeQty',
      header: 'Before'
    },
    {
      key: 'afterQty',
      header: 'After'
    },
    {
      key: 'referenceType',
      header: 'Reference'
    },
    {
      key: 'balanceType',
      header: 'Balance'
    },
    {
      key: 'remarks',
      header: 'Remarks'
    }
  ];

  if (loading) {
    return <Loader label="Loading inventory..." />;
  }

  const canAdjustInventory = [
    ERP_ROLES.COMPANY_ADMIN,
    ERP_ROLES.PURCHASE_USER,
    ERP_ROLES.MANUFACTURING_USER,
    ERP_ROLES.INVENTORY_MANAGER
  ].includes(user?.role);

  return (
    <div>
      <PageHeader
        title="Inventory Ledger"
        description="Review stock balances and post manual stock movements to the ledger."
        action={
          <button type="button" className="btn-secondary gap-2" onClick={loadInventory}>
            <FiRefreshCcw />
            Refresh
          </button>
        }
      />

      <FeedbackBanner message={message} title="Inventory Update" />

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="panel-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Tracked SKUs</p>
          <p className="mt-3 text-3xl font-extrabold text-slate-950">{inventorySummary.skuCount}</p>
          <p className="mt-2 text-sm text-slate-500">Products currently included in inventory balances.</p>
        </div>
        <div className="panel-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">On Hand Units</p>
          <p className="mt-3 text-3xl font-extrabold text-brand-700">{inventorySummary.onHand}</p>
          <p className="mt-2 text-sm text-slate-500">Total physical quantity currently recorded.</p>
        </div>
        <div className="panel-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Free To Use</p>
          <p className="mt-3 text-3xl font-extrabold text-slate-950">{inventorySummary.freeToUse}</p>
          <p className="mt-2 text-sm text-slate-500">Units available after reservations are considered.</p>
        </div>
        <div className="panel-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Attention Needed</p>
          <p className="mt-3 text-3xl font-extrabold text-orange-600">{inventorySummary.attention}</p>
          <p className="mt-2 text-sm text-slate-500">Products with no immediately available quantity.</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div className="panel-surface p-5">
            <div className="mb-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Availability</p>
              <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">Current Stock</h3>
            </div>
            <DataTable columns={stockColumns} rows={inventory.products} />
          </div>

          <div className="panel-surface p-5">
            <div className="mb-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">History</p>
              <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">Stock Ledger</h3>
              <p className="mt-2 text-sm text-slate-500">
                {inventorySummary.ledgerCount} recent movement entries recorded in this workspace.
              </p>
            </div>
            <DataTable columns={ledgerColumns} rows={inventory.ledgerEntries} />
          </div>
        </div>

        <div className="panel-surface h-fit p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Action Panel</p>
          <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">Post Stock Movement</h3>
          <p className="mt-2 text-sm leading-7 text-slate-500">
            {canAdjustInventory
              ? 'Use this form for simple inventory adjustments.'
              : 'This role has read-only access to inventory balances and ledger history.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Product</label>
              <select
                className="field"
                name="product"
                value={formState.product}
                onChange={handleChange}
                disabled={!canAdjustInventory}
              >
                {inventory.products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.productName} ({product.sku})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Movement Type
              </label>
              <select
                className="field"
                name="movementType"
                value={formState.movementType}
                onChange={handleChange}
                disabled={!canAdjustInventory}
              >
                <option value="IN">IN</option>
                <option value="OUT">OUT</option>
                <option value="ADJUSTMENT">ADJUSTMENT</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Quantity</label>
              <input
                className="field"
                type="number"
                min="1"
                name="qty"
                value={formState.qty}
                onChange={handleChange}
                disabled={!canAdjustInventory}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Reference Type
              </label>
              <input
                className="field"
                name="referenceType"
                value={formState.referenceType}
                onChange={handleChange}
                disabled={!canAdjustInventory}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Reference ID</label>
              <input
                className="field"
                name="referenceId"
                value={formState.referenceId}
                onChange={handleChange}
                disabled={!canAdjustInventory}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Remarks</label>
              <textarea
                className="field min-h-28"
                name="remarks"
                value={formState.remarks}
                onChange={handleChange}
                disabled={!canAdjustInventory}
              />
            </div>

            {canAdjustInventory ? (
              <button type="submit" className="btn-primary w-full" disabled={saving}>
                {saving ? 'Posting...' : 'Post Movement'}
              </button>
            ) : null}
          </form>
        </div>
      </div>
    </div>
  );
};

export default InventoryPage;
