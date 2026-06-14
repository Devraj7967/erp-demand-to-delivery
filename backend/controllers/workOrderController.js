import WorkOrder from '../models/WorkOrder.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildCompanyFilter } from '../utils/tenantUtils.js';
import {
  completeWorkOrder,
  listWorkOrders,
  startWorkOrder,
  workOrderPopulate
} from '../services/manufacturingService.js';

export const getWorkOrders = asyncHandler(async (req, res) => {
  const response = await listWorkOrders(req.query, req.user);
  res.json(response);
});

export const getWorkOrderById = asyncHandler(async (req, res) => {
  const workOrder = await WorkOrder.findOne(buildCompanyFilter(req.user, { _id: req.params.id })).populate(workOrderPopulate);

  if (!workOrder) {
    res.status(404);
    throw new Error('Work order not found.');
  }

  res.json(workOrder);
});

export const startWorkOrderById = asyncHandler(async (req, res) => {
  const workOrder = await WorkOrder.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!workOrder) {
    res.status(404);
    throw new Error('Work order not found.');
  }

  await startWorkOrder(workOrder, req.user);
  const response = await WorkOrder.findOne(
    buildCompanyFilter(req.user, { _id: workOrder._id })
  ).populate(workOrderPopulate);

  res.json(response);
});

export const completeWorkOrderById = asyncHandler(async (req, res) => {
  const workOrder = await WorkOrder.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!workOrder) {
    res.status(404);
    throw new Error('Work order not found.');
  }

  await completeWorkOrder(workOrder, req.user);
  const response = await WorkOrder.findOne(
    buildCompanyFilter(req.user, { _id: workOrder._id })
  ).populate(workOrderPopulate);

  res.json(response);
});
