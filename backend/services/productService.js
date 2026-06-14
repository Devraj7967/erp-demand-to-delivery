export const calculateFreeToUseQty = (onHandQty = 0, reservedQty = 0) => {
  return Number(onHandQty) - Number(reservedQty);
};

export const buildProductPayload = (payload) => ({
  productName: payload.productName?.trim(),
  sku: payload.sku?.trim(),
  productType: payload.productType?.trim(),
  salesPrice: Number(payload.salesPrice || 0),
  costPrice: Number(payload.costPrice || 0),
  onHandQty: Number(payload.onHandQty || 0),
  reservedQty: Number(payload.reservedQty || 0),
  procurementStrategy: payload.procurementStrategy,
  procurementType: payload.procurementType,
  vendor: payload.vendor?.trim() || '',
  bom: payload.bom?.trim() || '',
  active: typeof payload.active === 'boolean' ? payload.active : payload.active !== 'false'
});

export const buildProductQuery = ({ search, active }) => {
  const filters = {};

  if (search) {
    filters.$or = [
      { productName: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
      { vendor: { $regex: search, $options: 'i' } }
    ];
  }

  if (active === 'true' || active === 'false') {
    filters.active = active === 'true';
  }

  return filters;
};

