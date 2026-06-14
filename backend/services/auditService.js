import AuditLog from '../models/AuditLog.js';
import User from '../models/User.js';

export const createAuditLog = async ({
  user,
  module,
  action,
  beforeData = null,
  afterData = null,
  referenceType = '',
  referenceId = '',
  message = '',
  performedBy,
  timestamp = new Date(),
  metadata = {},
  companyId = null
}) => {
  const actor = user || performedBy;

  if (!actor) {
    throw new Error('Audit log user is required.');
  }

  let resolvedCompanyId = companyId;

  if (!resolvedCompanyId) {
    const actorUser =
      typeof actor === 'object' && actor?.companyId
        ? actor
        : await User.findById(actor).select('companyId');

    resolvedCompanyId =
      typeof actorUser?.companyId === 'object' && actorUser.companyId?._id
        ? actorUser.companyId._id
        : actorUser?.companyId || null;
  }

  if (!resolvedCompanyId) {
    throw new Error('Audit log company is required.');
  }

  return AuditLog.create({
    companyId: resolvedCompanyId,
    user: actor,
    module,
    action,
    beforeData,
    afterData,
    timestamp,
    referenceType,
    referenceId,
    message,
    performedBy: actor,
    metadata
  });
};
