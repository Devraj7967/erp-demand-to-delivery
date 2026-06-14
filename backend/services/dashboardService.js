import Product from '../models/Product.js';
import StockLedger from '../models/StockLedger.js';
import SalesOrder from '../models/SalesOrder.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import ManufacturingOrder from '../models/ManufacturingOrder.js';
import {
  LOW_STOCK_THRESHOLD,
  PROCUREMENT_OPEN_STATUSES
} from '../utils/constants.js';
import { buildCompanyFilter, getUserCompanyId } from '../utils/tenantUtils.js';

const buildRecentMonthBuckets = (monthsBack = 6) => {
  const buckets = [];
  const currentDate = new Date();

  for (let offset = monthsBack - 1; offset >= 0; offset -= 1) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - offset, 1);

    buckets.push({
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
      label: date.toLocaleString('en-US', { month: 'short' }),
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      value: 0
    });
  }

  return buckets;
};

export const getDashboardMetrics = async (user) => {
  const now = new Date();
  const delayedManufacturingCutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthBuckets = buildRecentMonthBuckets(6);
  const companyId = getUserCompanyId(user);

  const [
    totalProducts,
    lowStockProducts,
    inventoryValueResult,
    recentMovements,
    totalSalesOrders,
    pendingDeliveries,
    openPurchaseOrders,
    openManufacturingOrders,
    delayedPurchaseOrders,
    delayedManufacturingOrders,
    monthlySalesResult,
    manufacturingStatusResult
  ] = await Promise.all([
    Product.countDocuments(buildCompanyFilter(user, { active: true })),
    Product.countDocuments(buildCompanyFilter(user, {
      active: true,
      freeToUseQty: { $lte: LOW_STOCK_THRESHOLD }
    })),
    Product.aggregate([
      { $match: buildCompanyFilter(user, { active: true }) },
      {
        $group: {
          _id: '$productType',
          totalValue: {
            $sum: { $multiply: ['$onHandQty', '$costPrice'] }
          }
        }
      },
      {
        $project: {
          _id: 0,
          name: '$_id',
          value: '$totalValue'
        }
      }
    ]),
    StockLedger.find(buildCompanyFilter(user))
      .populate('product', 'productName sku')
      .sort({ createdAt: -1 })
      .limit(5),
    SalesOrder.countDocuments(buildCompanyFilter(user)),
    SalesOrder.countDocuments(buildCompanyFilter(user, {
      status: { $in: ['Confirmed', 'Partially Delivered'] }
    })),
    PurchaseOrder.countDocuments(buildCompanyFilter(user, {
      status: { $in: PROCUREMENT_OPEN_STATUSES }
    })),
    ManufacturingOrder.countDocuments(buildCompanyFilter(user, {
      status: { $in: ['Draft', 'Confirmed', 'In Progress'] }
    })),
    PurchaseOrder.countDocuments(buildCompanyFilter(user, {
      status: { $in: PROCUREMENT_OPEN_STATUSES },
      expectedDate: { $lt: now }
    })),
    ManufacturingOrder.countDocuments(buildCompanyFilter(user, {
      status: { $in: ['Draft', 'Confirmed', 'In Progress'] },
      createdAt: { $lt: delayedManufacturingCutoff }
    })),
    SalesOrder.aggregate([
      {
        $match: buildCompanyFilter(user, {
          status: { $in: ['Confirmed', 'Partially Delivered', 'Fully Delivered'] },
          createdAt: { $gte: new Date(monthBuckets[0].year, monthBuckets[0].month - 1, 1) }
        })
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          totalSales: { $sum: '$totalAmount' }
        }
      }
    ]),
    ManufacturingOrder.aggregate([
      {
        $match: companyId ? { companyId } : {}
      },
      {
        $group: {
          _id: '$status',
          value: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          name: '$_id',
          value: 1
        }
      }
    ])
  ]);

  const monthlySales = monthBuckets.map((bucket) => {
    const matchingMonth = monthlySalesResult.find(
      (entry) => entry._id.year === bucket.year && entry._id.month === bucket.month
    );

    return {
      name: bucket.label,
      value: matchingMonth?.totalSales || 0
    };
  });

  const totalInventoryValue = inventoryValueResult.reduce((sum, item) => sum + Number(item.value || 0), 0);

  return {
    totalProducts,
    totalSalesOrders,
    pendingDeliveries,
    openPurchaseOrders,
    manufacturingOrders: openManufacturingOrders,
    delayedOrders: delayedPurchaseOrders + delayedManufacturingOrders,
    lowStockAlerts: lowStockProducts,
    totalInventoryValue,
    lowStockThreshold: LOW_STOCK_THRESHOLD,
    monthlySales,
    inventoryValue: inventoryValueResult,
    manufacturingStatus: manufacturingStatusResult,
    recentMovements
  };
};
