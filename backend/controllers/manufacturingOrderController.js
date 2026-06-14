import ManufacturingOrder from '../models/ManufacturingOrder.js';
import WorkOrder from '../models/WorkOrder.js';
import asyncHandler from '../utils/asyncHandler.js';
import { AUDIT_ACTIONS } from '../utils/constants.js';
import { buildCompanyFilter } from '../utils/tenantUtils.js';
import {
  buildManufacturingOrderPayload,
  completeManufacturingOrder,
  confirmManufacturingOrder,
  createEntityAudit,
  getManufacturingLookups,
  listManufacturingOrders,
  manufacturingOrderPopulate,
  snapshotForAudit,
  startManufacturingOrder,
  cancelManufacturingOrder,
  workOrderPopulate
} from '../services/manufacturingService.js';

const fetchManufacturingOrderDetails = async (orderId, user) => {
  const manufacturingOrder = await ManufacturingOrder.findOne(
    buildCompanyFilter(user, { _id: orderId })
  ).populate(
    manufacturingOrderPopulate
  );

  if (!manufacturingOrder) {
    return null;
  }

  const workOrders = await WorkOrder.find(buildCompanyFilter(user, { manufacturingOrder: orderId }))
    .populate(workOrderPopulate)
    .sort({ sequence: 1 });

  return {
    ...manufacturingOrder.toObject(),
    workOrders
  };
};

export const getManufacturingLookupsController = asyncHandler(async (req, res) => {
  const response = await getManufacturingLookups(req.user);
  res.json(response);
});

export const getManufacturingOrders = asyncHandler(async (req, res) => {
  const response = await listManufacturingOrders(req.query, req.user);
  res.json(response);
});

export const getManufacturingOrderById = asyncHandler(async (req, res) => {
  const response = await fetchManufacturingOrderDetails(req.params.id, req.user);

  if (!response) {
    res.status(404);
    throw new Error('Manufacturing order not found.');
  }

  res.json(response);
});

export const createManufacturingOrder = asyncHandler(async (req, res) => {
  const payload = await buildManufacturingOrderPayload(req.body, req.user);
  const manufacturingOrder = await ManufacturingOrder.create(payload);
  const response = await fetchManufacturingOrderDetails(manufacturingOrder._id, req.user);

  await createEntityAudit({
    userId: req.user._id,
    module: 'Manufacturing',
    action: AUDIT_ACTIONS.CREATE,
    referenceType: 'Manufacturing Order',
    referenceId: manufacturingOrder.moNumber,
    message: `Manufacturing order ${manufacturingOrder.moNumber} created.`,
    afterData: snapshotForAudit(response),
    companyId: req.user.companyId._id
  });

  res.status(201).json(response);
});

export const updateManufacturingOrder = asyncHandler(async (req, res) => {
  const manufacturingOrder = await ManufacturingOrder.findOne(
    buildCompanyFilter(req.user, { _id: req.params.id })
  );

  if (!manufacturingOrder) {
    res.status(404);
    throw new Error('Manufacturing order not found.');
  }

  if (manufacturingOrder.status !== 'Draft') {
    res.status(400);
    throw new Error('Only draft manufacturing orders can be updated.');
  }

  const beforeData = snapshotForAudit(
    await fetchManufacturingOrderDetails(manufacturingOrder._id, req.user)
  );
  const payload = await buildManufacturingOrderPayload(req.body, req.user, manufacturingOrder._id);

  Object.assign(manufacturingOrder, {
    product: payload.product,
    quantity: payload.quantity,
    bom: payload.bom,
    assignedTo: payload.assignedTo,
    reservedComponents: payload.reservedComponents,
    sourceType: payload.sourceType,
    sourceId: payload.sourceId,
    remarks: payload.remarks
  });

  await manufacturingOrder.save();

  const response = await fetchManufacturingOrderDetails(manufacturingOrder._id, req.user);

  await createEntityAudit({
    userId: req.user._id,
    module: 'Manufacturing',
    action: AUDIT_ACTIONS.UPDATE,
    referenceType: 'Manufacturing Order',
    referenceId: manufacturingOrder.moNumber,
    message: `Manufacturing order ${manufacturingOrder.moNumber} updated.`,
    beforeData,
    afterData: snapshotForAudit(response),
    companyId: req.user.companyId._id
  });

  res.json(response);
});

export const confirmManufacturingOrderById = asyncHandler(async (req, res) => {
  const manufacturingOrder = await ManufacturingOrder.findOne(
    buildCompanyFilter(req.user, { _id: req.params.id })
  );

  if (!manufacturingOrder) {
    res.status(404);
    throw new Error('Manufacturing order not found.');
  }

  await confirmManufacturingOrder(manufacturingOrder, req.user);
  const response = await fetchManufacturingOrderDetails(manufacturingOrder._id, req.user);

  res.json(response);
});

export const startManufacturingOrderById = asyncHandler(async (req, res) => {
  const manufacturingOrder = await ManufacturingOrder.findOne(
    buildCompanyFilter(req.user, { _id: req.params.id })
  );

  if (!manufacturingOrder) {
    res.status(404);
    throw new Error('Manufacturing order not found.');
  }

  await startManufacturingOrder(manufacturingOrder, req.user);
  const response = await fetchManufacturingOrderDetails(manufacturingOrder._id, req.user);

  res.json(response);
});

export const completeManufacturingOrderById = asyncHandler(async (req, res) => {
  const manufacturingOrder = await ManufacturingOrder.findOne(
    buildCompanyFilter(req.user, { _id: req.params.id })
  );

  if (!manufacturingOrder) {
    res.status(404);
    throw new Error('Manufacturing order not found.');
  }

  await completeManufacturingOrder(manufacturingOrder, req.user);
  const response = await fetchManufacturingOrderDetails(manufacturingOrder._id, req.user);

  res.json(response);
});

export const cancelManufacturingOrderById = asyncHandler(async (req, res) => {
  const manufacturingOrder = await ManufacturingOrder.findOne(
    buildCompanyFilter(req.user, { _id: req.params.id })
  );

  if (!manufacturingOrder) {
    res.status(404);
    throw new Error('Manufacturing order not found.');
  }

  await cancelManufacturingOrder(manufacturingOrder, req.user);
  const response = await fetchManufacturingOrderDetails(manufacturingOrder._id, req.user);

  res.json(response);
});
