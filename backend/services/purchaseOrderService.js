import Product from '../models/Product.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import Vendor from '../models/Vendor.js';
import { buildNextOrderNumber } from '../utils/numberGenerator.js';
import { buildCompanyFilter, getUserCompanyId } from '../utils/tenantUtils.js';
import { createAuditLog } from './auditService.js';
import { receiveProductStock } from './inventoryService.js';

export const calculatePurchaseTotal = (items = []) => {
  return items.reduce((sum, item) => sum + Number(item.qty || 0) * Number(item.price || 0), 0);
};

export const buildPurchaseOrderPayload = async (payload, user) => {
  if (!payload.vendor) {
    throw new Error('Vendor is required.');
  }

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    throw new Error('At least one purchase order item is required.');
  }

  const items = payload.items.map((item) => ({
    product: item.product,
    qty: Number(item.qty),
    price: Number(item.price),
    receivedQty: 0
  }));

  if (items.some((item) => !item.product || item.qty <= 0 || item.price < 0)) {
    throw new Error('Each purchase order item must include a product, quantity, and price.');
  }

  const uniqueProductIds = [...new Set(items.map((item) => String(item.product)))];

  const [vendor, products] = await Promise.all([
    Vendor.findOne(buildCompanyFilter(user, { _id: payload.vendor })),
    Product.find(
      buildCompanyFilter(user, {
        _id: { $in: uniqueProductIds },
        active: true
      })
    )
  ]);

  if (!vendor) {
    throw new Error('Vendor not found.');
  }

  if (products.length !== uniqueProductIds.length) {
    throw new Error('One or more products are invalid.');
  }

  return {
    companyId: getUserCompanyId(user),
    poNumber: await buildNextOrderNumber(PurchaseOrder, 'poNumber', 'PO', {
      companyId: getUserCompanyId(user)
    }),
    vendor: payload.vendor,
    items,
    status: 'Draft',
    totalAmount: calculatePurchaseTotal(items),
    expectedDate: payload.expectedDate || null,
    createdBy: user._id,
    sourceType: 'Manual',
    sourceId: ''
  };
};

export const confirmPurchaseOrder = async (purchaseOrder, user) => {
  if (purchaseOrder.status !== 'Draft') {
    throw new Error('Only draft purchase orders can be confirmed.');
  }

  purchaseOrder.status = 'Confirmed';
  await purchaseOrder.save();

  await createAuditLog({
    module: 'Purchase',
    action: 'CONFIRM_PO',
    referenceType: 'Purchase Order',
    referenceId: purchaseOrder.poNumber,
    message: `Purchase order ${purchaseOrder.poNumber} confirmed.`,
    performedBy: user._id,
    metadata: {
      totalAmount: purchaseOrder.totalAmount
    },
    companyId: getUserCompanyId(user)
  });

  return purchaseOrder;
};

export const receivePurchaseOrder = async (purchaseOrder, user) => {
  if (!['Confirmed', 'Partially Received'].includes(purchaseOrder.status)) {
    throw new Error('Only confirmed purchase orders can be received.');
  }

  const products = await Product.find({
    companyId: getUserCompanyId(user),
    _id: { $in: purchaseOrder.items.map((item) => item.product) }
  });
  const productMap = new Map(products.map((product) => [product._id.toString(), product]));

  let receivedLines = 0;

  for (const item of purchaseOrder.items) {
    const product = productMap.get(item.product.toString());

    if (!product) {
      continue;
    }

    const remainingQty = item.qty - item.receivedQty;

    if (remainingQty <= 0) {
      continue;
    }

    await receiveProductStock(product, remainingQty, {
      referenceType: 'Purchase Order',
      referenceId: purchaseOrder.poNumber,
      remarks: `Received against ${purchaseOrder.poNumber}`,
      performedBy: user._id,
      module: 'Purchase',
      companyId: getUserCompanyId(user)
    });

    item.receivedQty += remainingQty;
    receivedLines += 1;
  }

  if (receivedLines === 0) {
    throw new Error('All items on this purchase order have already been received.');
  }

  const fullyReceived = purchaseOrder.items.every((item) => item.receivedQty >= item.qty);
  purchaseOrder.status = fullyReceived ? 'Fully Received' : 'Partially Received';
  await purchaseOrder.save();

  await createAuditLog({
    module: 'Purchase',
    action: 'RECEIVE_PO',
    referenceType: 'Purchase Order',
    referenceId: purchaseOrder.poNumber,
    message: `Receipt posted for ${purchaseOrder.poNumber}.`,
    performedBy: user._id,
    metadata: {
      receivedLines,
      status: purchaseOrder.status
    },
    companyId: getUserCompanyId(user)
  });

  return purchaseOrder;
};
