import BoM from '../models/BoM.js';
import ManufacturingOrder from '../models/ManufacturingOrder.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import WorkCenter from '../models/WorkCenter.js';
import WorkOrder from '../models/WorkOrder.js';
import { AUDIT_ACTIONS, ROLES } from '../utils/constants.js';
import { buildNextOrderNumber } from '../utils/numberGenerator.js';
import { getUserCompanyId } from '../utils/tenantUtils.js';
import { createAuditLog } from './auditService.js';
import {
  consumeReservedProductStock,
  receiveProductStock,
  releaseProductReservation,
  reserveProductStock
} from './inventoryService.js';
import { buildPagedResponse, escapeRegex, parsePagination } from './queryService.js';

export const bomPopulate = [
  { path: 'product', select: 'productName sku procurementType procurementStrategy active' },
  {
    path: 'components.componentProduct',
    select: 'productName sku onHandQty reservedQty freeToUseQty active'
  },
  { path: 'operations.workCenter', select: 'name description active' }
];

export const manufacturingOrderPopulate = [
  { path: 'product', select: 'productName sku onHandQty reservedQty freeToUseQty active' },
  { path: 'bom', populate: bomPopulate },
  {
    path: 'reservedComponents.componentProduct',
    select: 'productName sku onHandQty reservedQty freeToUseQty active'
  },
  { path: 'assignedTo', select: 'name email role active' },
  { path: 'createdBy', select: 'name email role active' }
];

export const workOrderPopulate = [
  {
    path: 'manufacturingOrder',
    select: 'moNumber status quantity startedAt completedAt',
    populate: { path: 'product', select: 'productName sku' }
  },
  { path: 'workCenter', select: 'name description active' },
  { path: 'assignedTo', select: 'name email role active' }
];

const serializeDocument = (document) => (document ? JSON.parse(JSON.stringify(document)) : null);

const ensurePositiveNumber = (value, label) => {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    throw new Error(`${label} must be greater than zero.`);
  }

  return numericValue;
};

const ensureActiveUser = async (userId, companyId, label = 'Assigned user') => {
  if (!userId) {
    return null;
  }

  const user = await User.findOne({
    _id: userId,
    companyId,
    role: { $ne: ROLES.SUPER_ADMIN }
  });

  if (!user || !user.active) {
    throw new Error(`${label} was not found.`);
  }

  return user;
};

const ensureManufacturingProduct = async (productId, companyId) => {
  const product = await Product.findOne({ _id: productId, companyId });

  if (!product || !product.active) {
    throw new Error('Product was not found.');
  }

  if (product.procurementType !== 'Manufacturing') {
    throw new Error('Only products with Manufacturing procurement type can be used here.');
  }

  return product;
};

const buildReservedComponentsSnapshot = (bom, quantity) =>
  bom.components.map((component) => ({
    componentProduct: component.componentProduct._id || component.componentProduct,
    productName: component.componentProduct.productName,
    sku: component.componentProduct.sku,
    quantity: Number(component.quantity) * Number(quantity),
    reservedQty: 0,
    consumedQty: 0
  }));

const generateSearchProductIds = async (search, companyId) => {
  if (!search) {
    return null;
  }

  const regex = new RegExp(escapeRegex(search), 'i');
  const products = await Product.find({
    companyId,
    $or: [{ productName: regex }, { sku: regex }]
  }).select('_id');

  return products.map((product) => product._id);
};

const generateSearchWorkCenterIds = async (search, companyId) => {
  if (!search) {
    return null;
  }

  const regex = new RegExp(escapeRegex(search), 'i');
  const workCenters = await WorkCenter.find({
    companyId,
    $or: [{ name: regex }, { description: regex }]
  }).select('_id');

  return workCenters.map((workCenter) => workCenter._id);
};

export const findActiveBomForProduct = async (productId, companyId) =>
  BoM.findOne({ companyId, product: productId, active: true }).populate(bomPopulate);

export const getManufacturingLookups = async (user) => {
  const companyId = getUserCompanyId(user);
  const [products, componentProducts, boms, workCenters, users] = await Promise.all([
    Product.find({ companyId, active: true, procurementType: 'Manufacturing' })
      .select('productName sku procurementStrategy procurementType onHandQty freeToUseQty')
      .sort({ productName: 1 }),
    Product.find({ companyId, active: true })
      .select('productName sku procurementType onHandQty freeToUseQty')
      .sort({ productName: 1 }),
    BoM.find({ companyId, active: true }).populate({ path: 'product', select: 'productName sku' }).sort({
      createdAt: -1
    }),
    WorkCenter.find({ companyId, active: true }).sort({ name: 1 }),
    User.find({
      companyId,
      active: true,
      role: {
        $in: [
          ROLES.COMPANY_ADMIN,
          ROLES.MANUFACTURING_USER,
          ROLES.INVENTORY_MANAGER,
          ROLES.BUSINESS_OWNER
        ]
      }
    })
      .select('name email role')
      .sort({ name: 1 })
  ]);

  return {
    products,
    componentProducts,
    boms,
    workCenters,
    users
  };
};

export const listBoMs = async (query = {}, user) => {
  const { page, limit, skip } = parsePagination(query);
  const companyId = getUserCompanyId(user);
  const filters = { companyId, active: query.active === 'false' ? false : true };

  if (query.product) {
    filters.product = query.product;
  }

  if (query.search) {
    const productIds = await generateSearchProductIds(query.search, companyId);

    if (!productIds?.length) {
      return buildPagedResponse({ items: [], total: 0, page, limit });
    }

    filters.product = filters.product
      ? { $in: productIds.filter((id) => String(id) === String(filters.product)) }
      : { $in: productIds };

    if (Array.isArray(filters.product.$in) && filters.product.$in.length === 0) {
      return buildPagedResponse({ items: [], total: 0, page, limit });
    }
  }

  const total = await BoM.countDocuments(filters);
  const items = await BoM.find(filters)
    .populate(bomPopulate)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  return buildPagedResponse({ items, total, page, limit });
};

export const buildBoMPayload = async (payload, user, bomId = null) => {
  const companyId = getUserCompanyId(user);
  const product = await ensureManufacturingProduct(payload.product, companyId);
  const components = Array.isArray(payload.components) ? payload.components : [];
  const operations = Array.isArray(payload.operations) ? payload.operations : [];

  if (components.length === 0) {
    throw new Error('At least one component is required.');
  }

  if (operations.length === 0) {
    throw new Error('At least one operation is required.');
  }

  const existingBom = await BoM.findOne({
    companyId,
    product: product._id,
    ...(bomId ? { _id: { $ne: bomId } } : {})
  });

  if (existingBom) {
    throw new Error('A BoM already exists for this product.');
  }

  const componentIds = [...new Set(components.map((component) => component.componentProduct))];
  const workCenterIds = [...new Set(operations.map((operation) => operation.workCenter))];

  const [componentProducts, workCenters] = await Promise.all([
    Product.find({ companyId, _id: { $in: componentIds }, active: true }).select('productName sku active'),
    WorkCenter.find({ companyId, _id: { $in: workCenterIds }, active: true }).select('name active')
  ]);

  if (componentProducts.length !== componentIds.length) {
    throw new Error('One or more component products are invalid.');
  }

  if (workCenters.length !== workCenterIds.length) {
    throw new Error('One or more work centers are invalid.');
  }

  const componentMap = new Map(componentProducts.map((item) => [item._id.toString(), item]));

  const sanitizedComponents = components.map((component) => {
    const quantity = ensurePositiveNumber(component.quantity, 'Component quantity');
    const componentProduct = componentMap.get(String(component.componentProduct));

    if (!componentProduct) {
      throw new Error('One or more component products are invalid.');
    }

    if (componentProduct._id.toString() === product._id.toString()) {
      throw new Error('A BoM component cannot be the same as the finished product.');
    }

    return {
      componentProduct: componentProduct._id,
      quantity
    };
  });

  const workCenterMap = new Map(workCenters.map((item) => [item._id.toString(), item]));

  const sanitizedOperations = operations.map((operation) => {
    const durationMinutes = ensurePositiveNumber(operation.durationMinutes, 'Operation duration');
    const workCenter = workCenterMap.get(String(operation.workCenter));

    if (!operation.operationName?.trim()) {
      throw new Error('Operation name is required.');
    }

    if (!workCenter) {
      throw new Error('One or more work centers are invalid.');
    }

    return {
      operationName: operation.operationName.trim(),
      durationMinutes,
      workCenter: workCenter._id
    };
  });

  return {
    companyId,
    product: product._id,
    components: sanitizedComponents,
    operations: sanitizedOperations,
    active: payload.active === false || payload.active === 'false' ? false : true
  };
};

export const listWorkCenters = async (query = {}, user) => {
  const { page, limit, skip } = parsePagination(query);
  const filters = {
    companyId: getUserCompanyId(user),
    active: query.active === 'false' ? false : true
  };

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filters.$or = [{ name: regex }, { description: regex }];
  }

  const total = await WorkCenter.countDocuments(filters);
  const items = await WorkCenter.find(filters)
    .sort({ name: 1 })
    .skip(skip)
    .limit(limit);

  return buildPagedResponse({ items, total, page, limit });
};

export const buildWorkCenterPayload = (payload, user) => {
  if (!payload.name?.trim()) {
    throw new Error('Work center name is required.');
  }

  return {
    companyId: getUserCompanyId(user),
    name: payload.name.trim(),
    description: payload.description?.trim() || '',
    active: payload.active === false || payload.active === 'false' ? false : true
  };
};

export const listManufacturingOrders = async (query = {}, user) => {
  const { page, limit, skip } = parsePagination(query);
  const companyId = getUserCompanyId(user);
  const filters = { companyId };

  if (query.status) {
    filters.status = query.status;
  }

  if (query.assignedTo) {
    filters.assignedTo = query.assignedTo;
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    const productIds = await generateSearchProductIds(query.search, companyId);

    filters.$or = [{ moNumber: regex }];

    if (productIds?.length) {
      filters.$or.push({ product: { $in: productIds } });
    }
  }

  const total = await ManufacturingOrder.countDocuments(filters);
  const items = await ManufacturingOrder.find(filters)
    .populate(manufacturingOrderPopulate)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  return buildPagedResponse({ items, total, page, limit });
};

export const buildManufacturingOrderPayload = async (payload, user, orderId = null) => {
  const companyId = getUserCompanyId(user);
  const quantity = ensurePositiveNumber(payload.quantity ?? payload.qty, 'Manufacturing quantity');
  const product = await ensureManufacturingProduct(payload.product, companyId);
  const assignedUser = await ensureActiveUser(payload.assignedTo, companyId);

  let bom = null;

  if (payload.bom) {
    bom = await BoM.findOne({ _id: payload.bom, companyId, active: true }).populate(bomPopulate);
  } else {
    bom = await findActiveBomForProduct(product._id, companyId);
  }

  if (!bom) {
    throw new Error('An active BoM is required for this product.');
  }

  if (String(bom.product._id) !== String(product._id)) {
    throw new Error('Selected BoM does not belong to the chosen product.');
  }

  const reservedComponents = buildReservedComponentsSnapshot(bom, quantity);

  return {
    moNumber:
      orderId
        ? undefined
        : await buildNextOrderNumber(ManufacturingOrder, 'moNumber', 'MO', { companyId }),
    companyId,
    product: product._id,
    quantity,
    bom: bom._id,
    status: 'Draft',
    assignedTo: assignedUser?._id || null,
    reservedComponents,
    sourceType: payload.sourceType || 'Manual',
    sourceId: payload.sourceId || '',
    createdBy: user._id,
    remarks: payload.remarks?.trim() || ''
  };
};

const createWorkOrdersForManufacturingOrder = async (manufacturingOrder, bom) => {
  const existingWorkOrders = await WorkOrder.countDocuments({
    companyId: manufacturingOrder.companyId,
    manufacturingOrder: manufacturingOrder._id
  });

  if (existingWorkOrders > 0) {
    return;
  }

  const workOrders = bom.operations.map((operation, index) => ({
    companyId: manufacturingOrder.companyId,
    manufacturingOrder: manufacturingOrder._id,
    operationName: operation.operationName,
    workCenter: operation.workCenter._id || operation.workCenter,
    duration: operation.durationMinutes,
    sequence: index + 1,
    status: index === 0 ? 'Ready' : 'Draft',
    assignedTo: manufacturingOrder.assignedTo || null
  }));

  await WorkOrder.insertMany(workOrders);
};

export const confirmManufacturingOrder = async (manufacturingOrder, user) => {
  if (manufacturingOrder.status !== 'Draft') {
    throw new Error('Only draft manufacturing orders can be confirmed.');
  }

  const bom = await BoM.findOne({
    _id: manufacturingOrder.bom,
    companyId: getUserCompanyId(user)
  }).populate(bomPopulate);

  if (!bom || !bom.active) {
    throw new Error('The linked BoM is no longer active.');
  }

  const componentIds = manufacturingOrder.reservedComponents.map(
    (component) => component.componentProduct
  );
  const componentProducts = await Product.find({
    companyId: getUserCompanyId(user),
    _id: { $in: componentIds },
    active: true
  });
  const componentMap = new Map(componentProducts.map((product) => [product._id.toString(), product]));

  for (const component of manufacturingOrder.reservedComponents) {
    const product = componentMap.get(String(component.componentProduct));

    if (!product) {
      throw new Error(`Component ${component.productName} is no longer available.`);
    }

    if (product.freeToUseQty < component.quantity) {
      throw new Error(`Insufficient free stock for component ${product.productName}.`);
    }
  }

  for (const component of manufacturingOrder.reservedComponents) {
    const product = componentMap.get(String(component.componentProduct));

    await reserveProductStock(product, component.quantity, {
      strict: true,
      referenceType: 'Manufacturing Order',
      referenceId: manufacturingOrder.moNumber,
      remarks: `Reserved for ${manufacturingOrder.moNumber}`,
      performedBy: user._id,
      module: 'Manufacturing',
      companyId: getUserCompanyId(user)
    });

    component.reservedQty = component.quantity;
  }

  await createWorkOrdersForManufacturingOrder(manufacturingOrder, bom);

  const beforeData = {
    status: manufacturingOrder.status
  };

  manufacturingOrder.status = 'Confirmed';
  await manufacturingOrder.save();

  await createAuditLog({
    user: user._id,
    module: 'Manufacturing',
    action: AUDIT_ACTIONS.STATUS_CHANGE,
    referenceType: 'Manufacturing Order',
    referenceId: manufacturingOrder.moNumber,
    message: `Manufacturing order ${manufacturingOrder.moNumber} confirmed.`,
    beforeData,
    afterData: {
      status: manufacturingOrder.status
    },
    companyId: getUserCompanyId(user)
  });

  return manufacturingOrder;
};

export const startManufacturingOrder = async (manufacturingOrder, user) => {
  if (manufacturingOrder.status !== 'Confirmed') {
    throw new Error('Only confirmed manufacturing orders can be started.');
  }

  const firstOpenWorkOrder = await WorkOrder.findOne({
    companyId: getUserCompanyId(user),
    manufacturingOrder: manufacturingOrder._id,
    status: { $in: ['Ready', 'Draft'] }
  }).sort({ sequence: 1 });

  if (!firstOpenWorkOrder) {
    throw new Error('No open work orders are available to start production.');
  }

  const beforeData = {
    status: manufacturingOrder.status,
    startedAt: manufacturingOrder.startedAt
  };

  manufacturingOrder.status = 'In Progress';
  manufacturingOrder.startedAt = manufacturingOrder.startedAt || new Date();
  await manufacturingOrder.save();

  firstOpenWorkOrder.status = 'In Progress';
  firstOpenWorkOrder.startedAt = firstOpenWorkOrder.startedAt || new Date();
  await firstOpenWorkOrder.save();

  await createAuditLog({
    user: user._id,
    module: 'Manufacturing',
    action: AUDIT_ACTIONS.STATUS_CHANGE,
    referenceType: 'Manufacturing Order',
    referenceId: manufacturingOrder.moNumber,
    message: `Production started for ${manufacturingOrder.moNumber}.`,
    beforeData,
    afterData: {
      status: manufacturingOrder.status,
      startedAt: manufacturingOrder.startedAt
    },
    companyId: getUserCompanyId(user)
  });

  return manufacturingOrder;
};

export const completeManufacturingOrder = async (manufacturingOrder, user) => {
  if (manufacturingOrder.status !== 'In Progress') {
    throw new Error('Only manufacturing orders in progress can be completed.');
  }

  const workOrders = await WorkOrder.find({
    companyId: getUserCompanyId(user),
    manufacturingOrder: manufacturingOrder._id
  }).sort({ sequence: 1 });

  if (!workOrders.length) {
    throw new Error('Manufacturing order does not have any work orders.');
  }

  if (workOrders.some((workOrder) => workOrder.status !== 'Completed')) {
    throw new Error('Complete all work orders before finishing the manufacturing order.');
  }

  const [finishedProduct, componentProducts] = await Promise.all([
    Product.findOne({ _id: manufacturingOrder.product, companyId: getUserCompanyId(user) }),
    Product.find({
      companyId: getUserCompanyId(user),
      _id: { $in: manufacturingOrder.reservedComponents.map((item) => item.componentProduct) }
    })
  ]);

  if (!finishedProduct) {
    throw new Error('Finished product was not found.');
  }

  const componentMap = new Map(componentProducts.map((product) => [product._id.toString(), product]));

  for (const component of manufacturingOrder.reservedComponents) {
    const product = componentMap.get(String(component.componentProduct));

    if (!product) {
      throw new Error(`Component ${component.productName} was not found.`);
    }

    await consumeReservedProductStock(product, component.quantity, {
      referenceType: 'Manufacturing Order',
      referenceId: manufacturingOrder.moNumber,
      remarks: `Consumed in ${manufacturingOrder.moNumber}`,
      releaseRemarks: `Reservation cleared for ${manufacturingOrder.moNumber}`,
      performedBy: user._id,
      module: 'Manufacturing',
      companyId: getUserCompanyId(user)
    });

    component.consumedQty = component.quantity;
    component.reservedQty = 0;
  }

  await receiveProductStock(finishedProduct, manufacturingOrder.quantity, {
    referenceType: 'Manufacturing Order',
    referenceId: manufacturingOrder.moNumber,
    remarks: `Finished goods received for ${manufacturingOrder.moNumber}`,
    performedBy: user._id,
    module: 'Manufacturing',
    companyId: getUserCompanyId(user)
  });

  const beforeData = {
    status: manufacturingOrder.status,
    completedAt: manufacturingOrder.completedAt
  };

  manufacturingOrder.status = 'Completed';
  manufacturingOrder.completedAt = new Date();
  await manufacturingOrder.save();

  await createAuditLog({
    user: user._id,
    module: 'Manufacturing',
    action: AUDIT_ACTIONS.STATUS_CHANGE,
    referenceType: 'Manufacturing Order',
    referenceId: manufacturingOrder.moNumber,
    message: `Manufacturing order ${manufacturingOrder.moNumber} completed.`,
    beforeData,
    afterData: {
      status: manufacturingOrder.status,
      completedAt: manufacturingOrder.completedAt
    },
    metadata: {
      producedQty: manufacturingOrder.quantity
    },
    companyId: getUserCompanyId(user)
  });

  return manufacturingOrder;
};

export const cancelManufacturingOrder = async (manufacturingOrder, user) => {
  if (!['Draft', 'Confirmed'].includes(manufacturingOrder.status)) {
    throw new Error('Only draft or confirmed manufacturing orders can be cancelled.');
  }

  if (manufacturingOrder.status === 'Confirmed') {
    const componentProducts = await Product.find({
      companyId: getUserCompanyId(user),
      _id: { $in: manufacturingOrder.reservedComponents.map((item) => item.componentProduct) }
    });
    const componentMap = new Map(componentProducts.map((product) => [product._id.toString(), product]));

    for (const component of manufacturingOrder.reservedComponents) {
      if (component.reservedQty <= 0) {
        continue;
      }

      const product = componentMap.get(String(component.componentProduct));

      if (!product) {
        continue;
      }

      await releaseProductReservation(product, component.reservedQty, {
        referenceType: 'Manufacturing Order',
        referenceId: manufacturingOrder.moNumber,
        remarks: `Reservation released for cancelled order ${manufacturingOrder.moNumber}`,
        performedBy: user._id,
        module: 'Manufacturing',
        companyId: getUserCompanyId(user)
      });

      component.reservedQty = 0;
    }

    await WorkOrder.updateMany(
      {
        companyId: getUserCompanyId(user),
        manufacturingOrder: manufacturingOrder._id,
        status: { $in: ['Draft', 'Ready', 'In Progress'] }
      },
      { $set: { status: 'Cancelled' } }
    );
  }

  const beforeData = {
    status: manufacturingOrder.status
  };

  manufacturingOrder.status = 'Cancelled';
  await manufacturingOrder.save();

  await createAuditLog({
    user: user._id,
    module: 'Manufacturing',
    action: AUDIT_ACTIONS.STATUS_CHANGE,
    referenceType: 'Manufacturing Order',
    referenceId: manufacturingOrder.moNumber,
    message: `Manufacturing order ${manufacturingOrder.moNumber} cancelled.`,
    beforeData,
    afterData: {
      status: manufacturingOrder.status
    },
    companyId: getUserCompanyId(user)
  });

  return manufacturingOrder;
};

export const listWorkOrders = async (query = {}, user) => {
  const { page, limit, skip } = parsePagination(query);
  const companyId = getUserCompanyId(user);
  const filters = { companyId };

  if (query.status) {
    filters.status = query.status;
  }

  if (query.manufacturingOrder) {
    filters.manufacturingOrder = query.manufacturingOrder;
  }

  if (query.workCenter) {
    filters.workCenter = query.workCenter;
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    const [matchingWorkCenters, matchingManufacturingOrders] = await Promise.all([
      generateSearchWorkCenterIds(query.search, companyId),
      ManufacturingOrder.find({ companyId, moNumber: regex }).select('_id')
    ]);

    filters.$or = [{ operationName: regex }];

    if (matchingWorkCenters?.length) {
      filters.$or.push({ workCenter: { $in: matchingWorkCenters } });
    }

    if (matchingManufacturingOrders.length) {
      filters.$or.push({
        manufacturingOrder: { $in: matchingManufacturingOrders.map((item) => item._id) }
      });
    }
  }

  const total = await WorkOrder.countDocuments(filters);
  const items = await WorkOrder.find(filters)
    .populate(workOrderPopulate)
    .sort({ createdAt: -1, sequence: 1 })
    .skip(skip)
    .limit(limit);

  return buildPagedResponse({ items, total, page, limit });
};

export const startWorkOrder = async (workOrder, user) => {
  if (workOrder.status !== 'Ready') {
    throw new Error('Only ready work orders can be started.');
  }

  const parentOrder = await ManufacturingOrder.findOne({
    _id: workOrder.manufacturingOrder,
    companyId: getUserCompanyId(user)
  });

  if (!parentOrder || parentOrder.status !== 'In Progress') {
    throw new Error('The related manufacturing order must be in progress.');
  }

  const previousOpenWorkOrder = await WorkOrder.findOne({
    companyId: getUserCompanyId(user),
    manufacturingOrder: workOrder.manufacturingOrder,
    sequence: { $lt: workOrder.sequence },
    status: { $ne: 'Completed' }
  });

  if (previousOpenWorkOrder) {
    throw new Error('Complete previous work orders before starting this one.');
  }

  const beforeData = {
    status: workOrder.status,
    startedAt: workOrder.startedAt
  };

  workOrder.status = 'In Progress';
  workOrder.startedAt = workOrder.startedAt || new Date();
  await workOrder.save();

  await createAuditLog({
    user: user._id,
    module: 'Manufacturing',
    action: AUDIT_ACTIONS.STATUS_CHANGE,
    referenceType: 'Work Order',
    referenceId: workOrder._id.toString(),
    message: `Work order ${workOrder.operationName} started.`,
    beforeData,
    afterData: {
      status: workOrder.status,
      startedAt: workOrder.startedAt
    },
    metadata: {
      manufacturingOrder: parentOrder.moNumber
    },
    companyId: getUserCompanyId(user)
  });

  return workOrder;
};

export const completeWorkOrder = async (workOrder, user) => {
  if (workOrder.status !== 'In Progress') {
    throw new Error('Only work orders in progress can be completed.');
  }

  const parentOrder = await ManufacturingOrder.findOne({
    _id: workOrder.manufacturingOrder,
    companyId: getUserCompanyId(user)
  });

  if (!parentOrder) {
    throw new Error('Related manufacturing order was not found.');
  }

  const beforeData = {
    status: workOrder.status,
    completedAt: workOrder.completedAt
  };

  workOrder.status = 'Completed';
  workOrder.completedAt = new Date();
  await workOrder.save();

  const nextWorkOrder = await WorkOrder.findOne({
    companyId: getUserCompanyId(user),
    manufacturingOrder: workOrder.manufacturingOrder,
    sequence: { $gt: workOrder.sequence },
    status: 'Draft'
  }).sort({ sequence: 1 });

  if (nextWorkOrder) {
    nextWorkOrder.status = 'Ready';
    await nextWorkOrder.save();
  }

  await createAuditLog({
    user: user._id,
    module: 'Manufacturing',
    action: AUDIT_ACTIONS.STATUS_CHANGE,
    referenceType: 'Work Order',
    referenceId: workOrder._id.toString(),
    message: `Work order ${workOrder.operationName} completed.`,
    beforeData,
    afterData: {
      status: workOrder.status,
      completedAt: workOrder.completedAt
    },
    metadata: {
      manufacturingOrder: parentOrder.moNumber,
      nextWorkOrder: nextWorkOrder?.operationName || null
    },
    companyId: getUserCompanyId(user)
  });

  return workOrder;
};

export const createEntityAudit = async ({
  userId,
  module,
  action,
  referenceType,
  referenceId,
  message,
  beforeData = null,
  afterData = null,
  metadata = {},
  companyId
}) =>
  createAuditLog({
    user: userId,
    module,
    action,
    referenceType,
    referenceId,
    message,
    beforeData,
    afterData,
    metadata,
    companyId
  });

export const snapshotForAudit = (document) => serializeDocument(document);
