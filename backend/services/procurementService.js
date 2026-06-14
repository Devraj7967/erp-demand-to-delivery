import Product from '../models/Product.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import ManufacturingOrder from '../models/ManufacturingOrder.js';
import Vendor from '../models/Vendor.js';
import { buildNextOrderNumber } from '../utils/numberGenerator.js';
import { buildCompanyFilter, getUserCompanyId } from '../utils/tenantUtils.js';
import { createAuditLog } from './auditService.js';
import { buildManufacturingOrderPayload } from './manufacturingService.js';

const ensureVendorForProduct = async (product, user) => {
  if (product.vendor?.trim()) {
    const existingVendor = await Vendor.findOne({
      companyId: getUserCompanyId(user),
      vendorName: { $regex: `^${product.vendor.trim()}$`, $options: 'i' }
    });

    if (existingVendor) {
      return existingVendor;
    }

    return Vendor.create({
      companyId: getUserCompanyId(user),
      vendorName: product.vendor.trim(),
      contactPerson: 'Auto Generated',
      phone: '',
      email: '',
      address: ''
    });
  }

  return Vendor.create({
    companyId: getUserCompanyId(user),
    vendorName: `Auto Vendor for ${product.productName}`,
    contactPerson: 'Auto Generated',
    phone: '',
    email: '',
    address: ''
  });
};

export const checkAndCreateProcurement = async ({
  productId,
  shortageQty,
  salesOrder,
  item,
  user
}) => {
  const product =
    productId && typeof productId === 'object' && productId._id
      ? productId
      : await Product.findOne(buildCompanyFilter(user, { _id: productId }));

  if (!product || shortageQty <= 0 || product.procurementStrategy !== 'MTO') {
    return null;
  }

  if (product.procurementType === 'Manufacturing') {
    const manufacturingPayload = await buildManufacturingOrderPayload(
      {
        product: product._id,
        quantity: shortageQty,
        sourceType: 'Sales Order',
        sourceId: salesOrder._id.toString(),
        remarks: `Auto created from ${salesOrder.orderNumber}`
      },
      user
    );
    const manufacturingOrder = await ManufacturingOrder.create(manufacturingPayload);

    await createAuditLog({
      user: user._id,
      module: 'Procurement',
      action: 'Create',
      referenceType: 'Manufacturing Order',
      referenceId: manufacturingOrder.moNumber,
      message: `Auto manufacturing order created for ${product.productName}`,
      metadata: {
        salesOrder: salesOrder.orderNumber,
        qty: shortageQty
      },
      companyId: getUserCompanyId(user)
    });

    item.procurementRefs.push({
      referenceType: 'Manufacturing Order',
      referenceId: manufacturingOrder._id.toString(),
      documentNumber: manufacturingOrder.moNumber,
      qty: shortageQty
    });

    return manufacturingOrder;
  }

  const vendor = await ensureVendorForProduct(product, user);
  const poNumber = await buildNextOrderNumber(PurchaseOrder, 'poNumber', 'PO', {
    companyId: getUserCompanyId(user)
  });
  const purchaseOrder = await PurchaseOrder.create({
    companyId: getUserCompanyId(user),
    poNumber,
    vendor: vendor._id,
    items: [
      {
        product: product._id,
        qty: shortageQty,
        price: product.costPrice
      }
    ],
    status: 'Confirmed',
    totalAmount: shortageQty * product.costPrice,
    expectedDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    createdBy: user._id,
    sourceType: 'Sales Order',
    sourceId: salesOrder._id.toString()
  });

  await createAuditLog({
    user: user._id,
    module: 'Procurement',
    action: 'Create',
    referenceType: 'Purchase Order',
    referenceId: purchaseOrder.poNumber,
    message: `Auto purchase order created for ${product.productName}`,
    metadata: {
      salesOrder: salesOrder.orderNumber,
      qty: shortageQty
    },
    companyId: getUserCompanyId(user)
  });

  item.procurementRefs.push({
    referenceType: 'Purchase Order',
    referenceId: purchaseOrder._id.toString(),
    documentNumber: purchaseOrder.poNumber,
    qty: shortageQty
  });

  return purchaseOrder;
};
