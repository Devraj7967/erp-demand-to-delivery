import SalesOrder from '../models/SalesOrder.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildCompanyFilter } from '../utils/tenantUtils.js';
import {
  buildSalesOrderPayload,
  confirmSalesOrder,
  deliverSalesOrder
} from '../services/salesOrderService.js';

const salesOrderPopulate = [
  { path: 'customer', select: 'name phone email' },
  { path: 'items.product', select: 'productName sku salesPrice costPrice onHandQty freeToUseQty' },
  { path: 'createdBy', select: 'name email role' }
];

export const getSalesOrders = asyncHandler(async (req, res) => {
  const salesOrders = await SalesOrder.find(buildCompanyFilter(req.user))
    .populate(salesOrderPopulate)
    .sort({ createdAt: -1 });

  res.json(salesOrders);
});

export const createSalesOrder = asyncHandler(async (req, res) => {
  const payload = await buildSalesOrderPayload(req.body, req.user);
  const salesOrder = await SalesOrder.create(payload);

  const populatedOrder = await SalesOrder.findOne(
    buildCompanyFilter(req.user, { _id: salesOrder._id })
  ).populate(salesOrderPopulate);
  res.status(201).json(populatedOrder);
});

export const confirmSalesOrderById = asyncHandler(async (req, res) => {
  const salesOrder = await SalesOrder.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!salesOrder) {
    res.status(404);
    throw new Error('Sales order not found.');
  }

  await confirmSalesOrder(salesOrder, req.user);
  const populatedOrder = await SalesOrder.findOne(
    buildCompanyFilter(req.user, { _id: salesOrder._id })
  ).populate(salesOrderPopulate);

  res.json(populatedOrder);
});

export const deliverSalesOrderById = asyncHandler(async (req, res) => {
  const salesOrder = await SalesOrder.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!salesOrder) {
    res.status(404);
    throw new Error('Sales order not found.');
  }

  await deliverSalesOrder(salesOrder, req.user);
  const populatedOrder = await SalesOrder.findOne(
    buildCompanyFilter(req.user, { _id: salesOrder._id })
  ).populate(salesOrderPopulate);

  res.json(populatedOrder);
});
