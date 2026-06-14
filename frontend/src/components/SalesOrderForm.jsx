import { useEffect, useState } from 'react';
import OrderItemsBuilder, { buildInitialOrderItems } from './OrderItemsBuilder';

const SalesOrderForm = ({ customers, products, onSubmit, saving }) => {
  const [customer, setCustomer] = useState('');
  const [items, setItems] = useState(buildInitialOrderItems());

  useEffect(() => {
    if (!customer && customers.length > 0) {
      setCustomer(customers[0]._id);
    }
  }, [customer, customers]);

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ customer, items });
      }}
    >
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">Customer</label>
        <select className="field" value={customer} onChange={(event) => setCustomer(event.target.value)} required>
          <option value="">Select customer</option>
          {customers.map((item) => (
            <option key={item._id} value={item._id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      <OrderItemsBuilder items={items} products={products} onChange={setItems} priceKey="salesPrice" />

      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Create Sales Order'}
        </button>
      </div>
    </form>
  );
};

export default SalesOrderForm;

