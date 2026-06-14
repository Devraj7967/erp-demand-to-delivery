import WorkCenter from '../models/WorkCenter.js';
import asyncHandler from '../utils/asyncHandler.js';
import { AUDIT_ACTIONS } from '../utils/constants.js';
import { buildCompanyFilter } from '../utils/tenantUtils.js';
import {
  buildWorkCenterPayload,
  createEntityAudit,
  listWorkCenters,
  snapshotForAudit
} from '../services/manufacturingService.js';

export const getWorkCenters = asyncHandler(async (req, res) => {
  const response = await listWorkCenters(req.query, req.user);
  res.json(response);
});

export const getWorkCenterById = asyncHandler(async (req, res) => {
  const workCenter = await WorkCenter.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!workCenter) {
    res.status(404);
    throw new Error('Work center not found.');
  }

  res.json(workCenter);
});

export const createWorkCenter = asyncHandler(async (req, res) => {
  const payload = buildWorkCenterPayload(req.body, req.user);
  const workCenter = await WorkCenter.create(payload);

  await createEntityAudit({
    userId: req.user._id,
    module: 'Work Center',
    action: AUDIT_ACTIONS.CREATE,
    referenceType: 'Work Center',
    referenceId: workCenter._id.toString(),
    message: `Work center ${workCenter.name} created.`,
    afterData: snapshotForAudit(workCenter),
    companyId: req.user.companyId._id
  });

  res.status(201).json(workCenter);
});

export const updateWorkCenter = asyncHandler(async (req, res) => {
  const workCenter = await WorkCenter.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!workCenter) {
    res.status(404);
    throw new Error('Work center not found.');
  }

  const beforeData = snapshotForAudit(workCenter);
  Object.assign(workCenter, buildWorkCenterPayload(req.body, req.user));
  await workCenter.save();

  await createEntityAudit({
    userId: req.user._id,
    module: 'Work Center',
    action: AUDIT_ACTIONS.UPDATE,
    referenceType: 'Work Center',
    referenceId: workCenter._id.toString(),
    message: `Work center ${workCenter.name} updated.`,
    beforeData,
    afterData: snapshotForAudit(workCenter),
    companyId: req.user.companyId._id
  });

  res.json(workCenter);
});

export const deleteWorkCenter = asyncHandler(async (req, res) => {
  const workCenter = await WorkCenter.findOne(buildCompanyFilter(req.user, { _id: req.params.id }));

  if (!workCenter) {
    res.status(404);
    throw new Error('Work center not found.');
  }

  const beforeData = snapshotForAudit(workCenter);
  workCenter.active = false;
  await workCenter.save();

  await createEntityAudit({
    userId: req.user._id,
    module: 'Work Center',
    action: AUDIT_ACTIONS.DELETE,
    referenceType: 'Work Center',
    referenceId: workCenter._id.toString(),
    message: `Work center ${workCenter.name} archived.`,
    beforeData,
    afterData: snapshotForAudit(workCenter),
    companyId: req.user.companyId._id
  });

  res.json({ message: 'Work center archived successfully.' });
});
