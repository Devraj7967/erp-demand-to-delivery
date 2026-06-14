import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildProductPayload, buildProductQuery } from '../services/productService.js';
import { buildCompanyFilter } from '../utils/tenantUtils.js';

export const getProducts = asyncHandler(async (req, res) => {
  const filters = buildCompanyFilter(req.user, buildProductQuery(req.query));
  const products = await Product.find(filters).sort({ createdAt: -1 });

  res.json(products);
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  res.json(product);
});

export const createProduct = asyncHandler(async (req, res) => {
  const payload = {
    ...buildProductPayload(req.body),
    companyId: req.user.companyId._id
  };
  const product = await Product.create(payload);

  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  Object.assign(product, buildProductPayload(req.body));
  await product.save();

  res.json(product);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  // Soft delete keeps historical stock ledger references intact.
  product.active = false;
  await product.save();

  res.json({ message: 'Product deactivated successfully.' });
});
