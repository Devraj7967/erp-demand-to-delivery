import { formatCurrency } from '../utils/currency';

const createBlankItem = (price = 0) => ({
  product: '',
  qty: 1,
  price
});

const OrderItemsBuilder = ({ items, products, onChange, priceKey = 'salesPrice' }) => {
  const updateItem = (index, key, value) => {
    const nextItems = items.map((item, currentIndex) => {
      if (currentIndex !== index) {
        return item;
      }

      if (key === 'product') {
        const selectedProduct = products.find((product) => product._id === value);
        return {
          ...item,
          product: value,
          price: selectedProduct ? selectedProduct[priceKey] : item.price
        };
      }

      return {
        ...item,
        [key]: ['qty', 'price'].includes(key) ? Number(value) : value
      };
    });

    onChange(nextItems);
  };

  const addItem = () => {
    onChange([...items, createBlankItem()]);
  };

  const removeItem = (index) => {
    if (items.length === 1) {
      return;
    }

    onChange(items.filter((_, currentIndex) => currentIndex !== index));
  };

  const totalAmount = items.reduce(
    (sum, item) => sum + Number(item.qty || 0) * Number(item.price || 0),
    0
  );

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={`${item.product}-${index}`} className="rounded-2xl border border-slate-200 p-4">
          <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr_auto]">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Product</label>
              <select
                className="field"
                value={item.product}
                onChange={(event) => updateItem(index, 'product', event.target.value)}
                required
              >
                <option value="">Select product</option>
                {products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.productName} ({product.sku})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Qty</label>
              <input
                className="field"
                type="number"
                min="1"
                value={item.qty}
                onChange={(event) => updateItem(index, 'qty', event.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Price (₹)</label>
              <input
                className="field"
                type="number"
                min="0"
                step="0.01"
                value={item.price}
                onChange={(event) => updateItem(index, 'price', event.target.value)}
                required
              />
            </div>
            <div className="flex items-end">
              <button type="button" className="btn-secondary w-full" onClick={() => removeItem(index)}>
                Remove
              </button>
            </div>
          </div>
        </div>
      ))}

      <div className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 md:flex-row md:items-center md:justify-between">
        <button type="button" className="btn-secondary" onClick={addItem}>
          Add Line Item
        </button>
        <div className="text-right">
          <p className="text-sm font-semibold text-slate-500">Estimated Total</p>
          <p className="text-2xl font-bold text-brand-700">{formatCurrency(totalAmount)}</p>
        </div>
      </div>
    </div>
  );
};

export const buildInitialOrderItems = (defaultPrice = 0) => [createBlankItem(defaultPrice)];

export default OrderItemsBuilder;
