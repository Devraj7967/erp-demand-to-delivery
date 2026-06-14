import { useEffect, useState } from 'react';
import OrderItemsBuilder, { buildInitialOrderItems } from './OrderItemsBuilder';

const PurchaseOrderForm = ({ vendors, products, onSubmit, saving }) => {
  const [vendor, setVendor] = useState('');
  const [expectedDate, setExpectedDate] = useState('');
  const [items, setItems] = useState(buildInitialOrderItems());

  useEffect(() => {
    if (!vendor && vendors.length > 0) {
      setVendor(vendors[0]._id);
    }
  }, [vendor, vendors]);

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ vendor, expectedDate, items });
      }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Vendor</label>
          <select className="field" value={vendor} onChange={(event) => setVendor(event.target.value)} required>
            <option value="">Select vendor</option>
            {vendors.map((item) => (
              <option key={item._id} value={item._id}>
                {item.vendorName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Expected Date</label>
          <input
            className="field"
            type="date"
            value={expectedDate}
            onChange={(event) => setExpectedDate(event.target.value)}
          />
        </div>
      </div>

      <OrderItemsBuilder items={items} products={products} onChange={setItems} priceKey="costPrice" />

      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Create Purchase Order'}
        </button>
      </div>
    </form>
  );
};

export default PurchaseOrderForm;
