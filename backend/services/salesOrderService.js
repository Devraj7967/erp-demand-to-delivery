import Customer from '../models/Customer.js';
import Product from '../models/Product.js';
import SalesOrder from '../models/SalesOrder.js';
import { buildNextOrderNumber } from '../utils/numberGenerator.js';
import { buildCompanyFilter, getUserCompanyId } from '../utils/tenantUtils.js';
import { createAuditLog } from './auditService.js';
import { checkAndCreateProcurement } from './procurementService.js';
import { dispatchProductStock, reserveProductStock } from './inventoryService.js';

export const calculateOrderTotal = (items = []) => {
  return items.reduce((sum, item) => sum + Number(item.qty || 0) * Number(item.price || 0), 0);
};

export const buildSalesOrderPayload = async (payload, user) => {
  if (!payload.customer) {
    throw new Error('Customer is required.');
  }

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    throw new Error('At least one sales order item is required.');
  }

  const items = payload.items.map((item) => ({
    product: item.product,
    qty: Number(item.qty),
    price: Number(item.price),
    reservedQty: 0,
    deliveredQty: 0,
    procurementQty: 0,
    procurementRefs: []
  }));

  if (items.some((item) => !item.product || item.qty <= 0 || item.price < 0)) {
    throw new Error('Each sales order item must include a product, quantity, and price.');
  }

  const uniqueProductIds = [...new Set(items.map((item) => String(item.product)))];

  const [customer, products] = await Promise.all([
    Customer.findOne(buildCompanyFilter(user, { _id: payload.customer })),
    Product.find(
      buildCompanyFilter(user, {
        _id: { $in: uniqueProductIds },
        active: true
      })
    )
  ]);

  if (!customer) {
    throw new Error('Customer not found.');
  }

  if (products.length !== uniqueProductIds.length) {
    throw new Error('One or more products are invalid.');
  }

  return {
    companyId: getUserCompanyId(user),
    orderNumber: await buildNextOrderNumber(SalesOrder, 'orderNumber', 'SO', {
      companyId: getUserCompanyId(user)
    }),
    customer: payload.customer,
    items,
    status: 'Draft',
    totalAmount: calculateOrderTotal(items),
    createdBy: user._id
  };
};

export const confirmSalesOrder = async (salesOrder, user) => {
  if (salesOrder.status !== 'Draft') {
    throw new Error('Only draft sales orders can be confirmed.');
  }

  const products = await Product.find({
    companyId: getUserCompanyId(user),
    _id: { $in: salesOrder.items.map((item) => item.product) }
  });
  const productMap = new Map(products.map((product) => [product._id.toString(), product]));

  for (const item of salesOrder.items) {
    const product = productMap.get(item.product.toString());

    if (!product) {
      throw new Error('One or more products on the sales order no longer exist.');
    }

    const availableQty = product.freeToUseQty;
    const shortageQty = Math.max(0, item.qty - availableQty);
    const reservedQty = await reserveProductStock(product, item.qty, {
      referenceType: 'Sales Order',
      referenceId: salesOrder.orderNumber,
      remarks: `Reserved for ${salesOrder.orderNumber}`,
      performedBy: user._id,
      module: 'Sales',
      companyId: getUserCompanyId(user)
    });

    item.reservedQty = reservedQty;
    item.procurementQty = shortageQty;
    item.procurementRefs = [];

    if (shortageQty > 0) {
      await checkAndCreateProcurement({
        productId: product._id,
        shortageQty,
        salesOrder,
      item,
      user
      });
    }
  }

  salesOrder.status = 'Confirmed';
  await salesOrder.save();

  await createAuditLog({
    module: 'Sales',
    action: 'CONFIRM_SO',
    referenceType: 'Sales Order',
    referenceId: salesOrder.orderNumber,
    message: `Sales order ${salesOrder.orderNumber} confirmed.`,
    performedBy: user._id,
    metadata: {
      itemCount: salesOrder.items.length,
      totalAmount: salesOrder.totalAmount
    },
    companyId: getUserCompanyId(user)
  });

  return salesOrder;
};

export const deliverSalesOrder = async (salesOrder, user) => {
  if (!['Confirmed', 'Partially Delivered'].includes(salesOrder.status)) {
    throw new Error('Only confirmed sales orders can be delivered.');
  }

  const products = await Product.find({
    companyId: getUserCompanyId(user),
    _id: { $in: salesOrder.items.map((item) => item.product) }
  });
  const productMap = new Map(products.map((product) => [product._id.toString(), product]));

  let deliveredLines = 0;

  for (const item of salesOrder.items) {
    const product = productMap.get(item.product.toString());

    if (!product) {
      continue;
    }

    const remainingQty = item.qty - item.deliveredQty;

    if (remainingQty <= 0) {
      continue;
    }

    const deliverableQty = Math.min(remainingQty, product.onHandQty);

    if (deliverableQty <= 0) {
      continue;
    }

    const reservedReleaseQty = Math.min(item.reservedQty, deliverableQty);

    await dispatchProductStock(product, deliverableQty, {
      reservedReleaseQty,
      referenceType: 'Sales Order',
      referenceId: salesOrder.orderNumber,
      remarks: `Delivered against ${salesOrder.orderNumber}`,
      reserveRemarks: `Reservation released for delivery on ${salesOrder.orderNumber}`,
      performedBy: user._id,
      module: 'Sales',
      companyId: getUserCompanyId(user)
    });

    item.deliveredQty += deliverableQty;
    item.reservedQty -= reservedReleaseQty;
    deliveredLines += 1;
  }

  if (deliveredLines === 0) {
    throw new Error('No stock is currently available to deliver for this order.');
  }

  const allDelivered = salesOrder.items.every((item) => item.deliveredQty >= item.qty);
  salesOrder.status = allDelivered ? 'Fully Delivered' : 'Partially Delivered';
  await salesOrder.save();

  await createAuditLog({
    module: 'Sales',
    action: 'DELIVER_SO',
    referenceType: 'Sales Order',
    referenceId: salesOrder.orderNumber,
    message: `Delivery posted for ${salesOrder.orderNumber}.`,
    performedBy: user._id,
    metadata: {
      deliveredLines,
      status: salesOrder.status
    },
    companyId: getUserCompanyId(user)
  });

  return salesOrder;
};
