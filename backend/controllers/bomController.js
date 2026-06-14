import BoM from '../models/BoM.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  AUDIT_ACTIONS
} from '../utils/constants.js';
import { buildCompanyFilter } from '../utils/tenantUtils.js';
import {
  bomPopulate,
  buildBoMPayload,
  createEntityAudit,
  listBoMs,
  snapshotForAudit
} from '../services/manufacturingService.js';

export const getBoMs = asyncHandler(async (req, res) => {
  const response = await listBoMs(req.query, req.user);
  res.json(response);
});

export const getBoMById = asyncHandler(async (req, res) => {
  const bom = await BoM.findOne(buildCompanyFilter(req.user, { _id: req.params.id })).populate(bomPopulate);

  if (!bom) {
    res.status(404);
    throw new Error('BoM not found.');
  }

  res.json(bom);
});

export const createBoM = asyncHandler(async (req, res) => {
  const payload = await buildBoMPayload(req.body, req.user);
  const bom = await BoM.create(payload);
  const populatedBom = await BoM.findOne(buildCompanyFilter(req.user, { _id: bom._id })).populate(bomPopulate);

  await createEntityAudit({
    userId: req.user._id,
    module: 'BoM',
    action: AUDIT_ACTIONS.CREATE,
    referenceType: 'BoM',
    referenceId: bom._id.toString(),
    message: `BoM created for ${populatedBom.product?.productName || 'product'}.`,
    afterData: snapshotForAudit(populatedBom),
    companyId: req.user.companyId._id
  });

  res.status(201).json(populatedBom);
});

export const updateBoM = asyncHandler(async (req, res) => {
  const bom = await BoM.findOne(buildCompanyFilter(req.user, { _id: req.params.id })).populate(bomPopulate);

  if (!bom) {
    res.status(404);
    throw new Error('BoM not found.');
  }

  const beforeData = snapshotForAudit(bom);
  const payload = await buildBoMPayload(req.body, req.user, bom._id);

  Object.assign(bom, payload);
  await bom.save();

  const populatedBom = await BoM.findOne(buildCompanyFilter(req.user, { _id: bom._id })).populate(bomPopulate);

  await createEntityAudit({
    userId: req.user._id,
    module: 'BoM',
    action: AUDIT_ACTIONS.UPDATE,
    referenceType: 'BoM',
    referenceId: bom._id.toString(),
    message: `BoM updated for ${populatedBom.product?.productName || 'product'}.`,
    beforeData,
    afterData: snapshotForAudit(populatedBom),
    companyId: req.user.companyId._id
  });

  res.json(populatedBom);
});

export const deleteBoM = asyncHandler(async (req, res) => {
  const bom = await BoM.findOne(buildCompanyFilter(req.user, { _id: req.params.id })).populate(bomPopulate);

  if (!bom) {
    res.status(404);
    throw new Error('BoM not found.');
  }

  const beforeData = snapshotForAudit(bom);
  bom.active = false;
  await bom.save();

  await createEntityAudit({
    userId: req.user._id,
    module: 'BoM',
    action: AUDIT_ACTIONS.DELETE,
    referenceType: 'BoM',
    referenceId: bom._id.toString(),
    message: `BoM archived for ${bom.product?.productName || 'product'}.`,
    beforeData,
    afterData: snapshotForAudit(bom),
    companyId: req.user.companyId._id
  });

  res.json({ message: 'BoM archived successfully.' });
});
