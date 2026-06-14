import Product from '../models/Product.js';
import StockLedger from '../models/StockLedger.js';
import { AUDIT_ACTIONS } from '../utils/constants.js';
import { buildCompanyFilter, getUserCompanyId } from '../utils/tenantUtils.js';
import { createAuditLog } from './auditService.js';

const resolveSignedQuantity = (movementType, qty) => {
  const numericQty = Number(qty);

  if (!numericQty) {
    throw new Error('Quantity must be greater than zero.');
  }

  if (movementType === 'IN') {
    return Math.abs(numericQty);
  }

  if (movementType === 'OUT') {
    return -Math.abs(numericQty);
  }

  return numericQty;
};

const createLedgerEntry = async ({
  product,
  movementType,
  qty,
  beforeQty,
  afterQty,
  referenceType,
  referenceId,
  remarks,
  balanceType = 'OnHand',
  performedBy,
  module = 'Inventory',
  companyId
}) => {
  const ledgerEntry = await StockLedger.create({
    companyId: companyId || product.companyId,
    product: product._id,
    movementType,
    qty,
    beforeQty,
    afterQty,
    referenceType,
    referenceId,
    remarks,
    balanceType
  });

  if (performedBy) {
    await createAuditLog({
      user: performedBy,
      module,
      action: AUDIT_ACTIONS.STOCK_MOVEMENT,
      referenceType,
      referenceId,
      message: remarks || `${movementType} stock posted for ${product.productName}.`,
      beforeData: {
        product: product._id,
        balanceType,
        beforeQty
      },
      afterData: {
        product: product._id,
        movementType,
        qty,
        balanceType,
        afterQty
      },
      metadata: {
        productName: product.productName,
        sku: product.sku
      },
      companyId: companyId || product.companyId
    });
  }

  return ledgerEntry;
};

export const reserveProductStock = async (product, qty, context = {}) => {
  const requestedQty = Number(qty || 0);
  const reserveQty = Math.min(requestedQty, product.freeToUseQty);

  if (requestedQty <= 0) {
    throw new Error('Reserve quantity must be greater than zero.');
  }

  if (context.strict && reserveQty < requestedQty) {
    throw new Error(`Insufficient free stock to reserve ${requestedQty} units of ${product.productName}.`);
  }

  if (reserveQty <= 0) {
    return 0;
  }

  const beforeQty = product.reservedQty;
  product.reservedQty += reserveQty;
  await product.save();

  await createLedgerEntry({
    product,
    movementType: 'RESERVE',
    qty: reserveQty,
    beforeQty,
    afterQty: product.reservedQty,
    referenceType: context.referenceType || 'Sales Order',
    referenceId: context.referenceId || '',
    remarks: context.remarks || 'Stock reserved for sales order.',
    balanceType: 'Reserved',
    performedBy: context.performedBy,
    module: context.module,
    companyId: context.companyId || product.companyId
  });

  return reserveQty;
};

export const releaseProductReservation = async (product, qty, context = {}) => {
  const releaseQty = Math.min(Number(qty || 0), product.reservedQty);

  if (releaseQty <= 0) {
    return 0;
  }

  const beforeQty = product.reservedQty;
  product.reservedQty -= releaseQty;
  await product.save();

  await createLedgerEntry({
    product,
    movementType: 'RELEASE',
    qty: -releaseQty,
    beforeQty,
    afterQty: product.reservedQty,
    referenceType: context.referenceType || 'Sales Order',
    referenceId: context.referenceId || '',
    remarks: context.remarks || 'Reserved stock released.',
    balanceType: 'Reserved',
    performedBy: context.performedBy,
    module: context.module,
    companyId: context.companyId || product.companyId
  });

  return releaseQty;
};

export const dispatchProductStock = async (product, qty, context = {}) => {
  const dispatchQty = Number(qty || 0);

  if (dispatchQty <= 0) {
    throw new Error('Dispatch quantity must be greater than zero.');
  }

  if (product.onHandQty < dispatchQty) {
    throw new Error(`Insufficient stock for ${product.productName}.`);
  }

  const reservedReleaseQty = Math.min(Number(context.reservedReleaseQty || 0), product.reservedQty);

  if (reservedReleaseQty > 0) {
    await releaseProductReservation(product, reservedReleaseQty, {
      referenceType: context.referenceType,
      referenceId: context.referenceId,
      remarks: context.reserveRemarks || `Reservation released for ${context.referenceId || 'dispatch'}.`,
      companyId: context.companyId || product.companyId
    });
  }

  const beforeQty = product.onHandQty;
  product.onHandQty -= dispatchQty;
  await product.save();

  await createLedgerEntry({
    product,
    movementType: 'OUT',
    qty: -dispatchQty,
    beforeQty,
    afterQty: product.onHandQty,
    referenceType: context.referenceType || 'Sales Order',
    referenceId: context.referenceId || '',
    remarks: context.remarks || 'Stock delivered to customer.',
    balanceType: 'OnHand',
    performedBy: context.performedBy,
    module: context.module,
    companyId: context.companyId || product.companyId
  });

  return product;
};

export const receiveProductStock = async (product, qty, context = {}) => {
  const receiveQty = Number(qty || 0);

  if (receiveQty <= 0) {
    throw new Error('Receive quantity must be greater than zero.');
  }

  const beforeQty = product.onHandQty;
  product.onHandQty += receiveQty;
  await product.save();

  await createLedgerEntry({
    product,
    movementType: 'IN',
    qty: receiveQty,
    beforeQty,
    afterQty: product.onHandQty,
    referenceType: context.referenceType || 'Purchase Order',
    referenceId: context.referenceId || '',
    remarks: context.remarks || 'Stock received into inventory.',
    balanceType: 'OnHand',
    performedBy: context.performedBy,
    module: context.module,
    companyId: context.companyId || product.companyId
  });

  return product;
};

export const consumeReservedProductStock = async (product, qty, context = {}) => {
  const consumeQty = Number(qty || 0);

  if (consumeQty <= 0) {
    throw new Error('Consumption quantity must be greater than zero.');
  }

  if (product.reservedQty < consumeQty) {
    throw new Error(`Reserved stock is not sufficient for ${product.productName}.`);
  }

  if (product.onHandQty < consumeQty) {
    throw new Error(`On-hand stock is not sufficient for ${product.productName}.`);
  }

  const beforeReservedQty = product.reservedQty;
  const beforeOnHandQty = product.onHandQty;

  product.reservedQty -= consumeQty;
  product.onHandQty -= consumeQty;
  await product.save();

  await createLedgerEntry({
    product,
    movementType: 'RELEASE',
    qty: -consumeQty,
    beforeQty: beforeReservedQty,
    afterQty: product.reservedQty,
    referenceType: context.referenceType || 'Manufacturing Order',
    referenceId: context.referenceId || '',
    remarks: context.releaseRemarks || 'Reserved stock released for production.',
    balanceType: 'Reserved',
    performedBy: context.performedBy,
    module: context.module,
    companyId: context.companyId || product.companyId
  });

  await createLedgerEntry({
    product,
    movementType: 'OUT',
    qty: -consumeQty,
    beforeQty: beforeOnHandQty,
    afterQty: product.onHandQty,
    referenceType: context.referenceType || 'Manufacturing Order',
    referenceId: context.referenceId || '',
    remarks: context.remarks || 'Components consumed in production.',
    balanceType: 'OnHand',
    performedBy: context.performedBy,
    module: context.module,
    companyId: context.companyId || product.companyId
  });

  return product;
};

export const adjustInventory = async (payload, user) => {
  const product = await Product.findOne(buildCompanyFilter(user, { _id: payload.product }));

  if (!product) {
    throw new Error('Product not found.');
  }

  const signedQty = resolveSignedQuantity(payload.movementType, payload.qty);
  const beforeQty = product.onHandQty;
  const afterQty = beforeQty + signedQty;

  if (afterQty < 0) {
    throw new Error('Stock cannot go below zero.');
  }

  product.onHandQty = afterQty;
  await product.save();

  const ledgerEntry = await createLedgerEntry({
    product,
    movementType: payload.movementType,
    qty: signedQty,
    beforeQty,
    afterQty,
    referenceType: payload.referenceType || 'Manual',
    referenceId: payload.referenceId || '',
    remarks: payload.remarks || `Manual stock update by ${user.name}`,
    balanceType: 'OnHand',
    performedBy: user._id,
    module: 'Inventory',
    companyId: getUserCompanyId(user)
  });

  return ledgerEntry.populate('product', 'productName sku');
};
