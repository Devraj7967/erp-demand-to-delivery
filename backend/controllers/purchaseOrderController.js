import PurchaseOrder from '../models/PurchaseOrder.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildCompanyFilter } from '../utils/tenantUtils.js';
import {
  buildPurchaseOrderPayload,
  confirmPurchaseOrder,
  receivePurchaseOrder
} from '../services/purchaseOrderService.js';

const purchaseOrderPopulate = [
  { path: 'vendor', select: 'vendorName contactPerson phone email' },
  { path: 'items.product', select: 'productName sku costPrice onHandQty freeToUseQty' },
  { path: 'createdBy', select: 'name email role' }
];

export const getPurchaseOrders = asyncHandler(async (req, res) => {
  const purchaseOrders = await PurchaseOrder.find(buildCompanyFilter(req.user))
    .populate(purchaseOrderPopulate)
    .sort({ createdAt: -1 });

  res.json(purchaseOrders);
});

export const createPurchaseOrder = asyncHandler(async (req, res) => {
  const payload = await buildPurchaseOrderPayload(req.body, req.user);
  const purchaseOrder = await PurchaseOrder.create(payload);

  const populatedOrder = await PurchaseOrder.findOne(buildCompanyFilter(req.user, { _id: purchaseOrder._id })).populate(
    purchaseOrderPopulate
  );
  res.status(201).json(populatedOrder);
});

export const confirmPurchaseOrderById = asyncHandler(async (req, res) => {
  const purchaseOrder = await PurchaseOrder.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!purchaseOrder) {
    res.status(404);
    throw new Error('Purchase order not found.');
  }

  await confirmPurchaseOrder(purchaseOrder, req.user);
  const populatedOrder = await PurchaseOrder.findOne(buildCompanyFilter(req.user, { _id: purchaseOrder._id })).populate(
    purchaseOrderPopulate
  );

  res.json(populatedOrder);
});

export const receivePurchaseOrderById = asyncHandler(async (req, res) => {
  const purchaseOrder = await PurchaseOrder.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!purchaseOrder) {
    res.status(404);
    throw new Error('Purchase order not found.');
  }

  await receivePurchaseOrder(purchaseOrder, req.user);
  const populatedOrder = await PurchaseOrder.findOne(buildCompanyFilter(req.user, { _id: purchaseOrder._id })).populate(
    purchaseOrderPopulate
  );

  res.json(populatedOrder);
});
