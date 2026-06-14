import { useEffect, useState } from 'react';

const initialState = {
  productName: '',
  sku: '',
  productType: 'Finished Good',
  salesPrice: 0,
  costPrice: 0,
  onHandQty: 0,
  reservedQty: 0,
  procurementStrategy: 'MTS',
  procurementType: 'Purchase',
  vendor: '',
  bom: '',
  active: true
};

const ProductForm = ({ initialValues, onSubmit, saving }) => {
  const [formState, setFormState] = useState(initialState);

  useEffect(() => {
    setFormState(initialValues ? { ...initialState, ...initialValues } : initialState);
  }, [initialValues]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormState((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(formState);
  };

  const freeToUseQty = Number(formState.onHandQty || 0) - Number(formState.reservedQty || 0);

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Product Name</label>
          <input
            className="field"
            name="productName"
            value={formState.productName}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">SKU</label>
          <input className="field" name="sku" value={formState.sku} onChange={handleChange} required />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Product Type</label>
          <input
            className="field"
            name="productType"
            value={formState.productType}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Vendor</label>
          <input className="field" name="vendor" value={formState.vendor} onChange={handleChange} />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Sales Price (Rs.)</label>
          <input
            className="field"
            type="number"
            min="0"
            step="0.01"
            name="salesPrice"
            value={formState.salesPrice}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Cost Price (Rs.)</label>
          <input
            className="field"
            type="number"
            min="0"
            step="0.01"
            name="costPrice"
            value={formState.costPrice}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">On Hand Qty</label>
          <input
            className="field"
            type="number"
            min="0"
            name="onHandQty"
            value={formState.onHandQty}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Reserved Qty</label>
          <input
            className="field"
            type="number"
            min="0"
            name="reservedQty"
            value={formState.reservedQty}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Procurement Strategy
          </label>
          <select
            className="field"
            name="procurementStrategy"
            value={formState.procurementStrategy}
            onChange={handleChange}
          >
            <option value="MTS">MTS</option>
            <option value="MTO">MTO</option>
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Procurement Type
          </label>
          <select
            className="field"
            name="procurementType"
            value={formState.procurementType}
            onChange={handleChange}
          >
            <option value="Purchase">Purchase</option>
            <option value="Manufacturing">Manufacturing</option>
          </select>
        </div>
      </div>

      <div className="rounded-[24px] border border-slate-200/80 bg-slate-50/80 p-4 text-sm leading-7 text-slate-600">
        Bills of material are now managed in the dedicated BoM module so manufacturing products stay aligned with routed operations and component planning.
      </div>

      <div className="grid gap-4 rounded-[24px] border border-slate-200/80 bg-slate-50/80 p-4 md:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-slate-700">Calculated Free To Use Qty</p>
          <p className="mt-1 text-2xl font-bold text-brand-700">{freeToUseQty}</p>
        </div>
        <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            name="active"
            checked={formState.active}
            onChange={handleChange}
            className="h-4 w-4 rounded border-slate-300 text-brand-600"
          />
          Product is active
        </label>
      </div>

      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Product'}
        </button>
      </div>
    </form>
  );
};

export default ProductForm;
