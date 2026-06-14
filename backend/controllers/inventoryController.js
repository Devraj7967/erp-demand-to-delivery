import StockLedger from '../models/StockLedger.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import { adjustInventory } from '../services/inventoryService.js';
import { buildCompanyFilter } from '../utils/tenantUtils.js';

export const getInventoryLedger = asyncHandler(async (req, res) => {
  const ledgerEntries = await StockLedger.find(buildCompanyFilter(req.user))
    .populate('product', 'productName sku')
    .sort({ createdAt: -1 });

  const products = await Product.find(buildCompanyFilter(req.user, { active: true }))
    .select('productName sku onHandQty reservedQty freeToUseQty')
    .sort({ productName: 1 });

  res.json({
    ledgerEntries,
    products
  });
});

export const createStockAdjustment = asyncHandler(async (req, res) => {
  const ledgerEntry = await adjustInventory(req.body, req.user);

  res.status(201).json({
    message: 'Inventory updated successfully.',
    ledgerEntry
  });
});
