import AuditLog from '../models/AuditLog.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildPagedResponse, escapeRegex, parsePagination } from '../services/queryService.js';
import { buildCompanyFilter } from '../utils/tenantUtils.js';

export const getAuditLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filters = buildCompanyFilter(req.user);

  if (req.query.module) {
    filters.module = req.query.module;
  }

  if (req.query.action) {
    filters.action = req.query.action;
  }

  if (req.query.user) {
    filters.user = req.query.user;
  }

  if (req.query.search) {
    const regex = new RegExp(escapeRegex(req.query.search), 'i');
    const matchingUsers = await User.find({
      companyId: req.user.companyId._id,
      $or: [{ name: regex }, { email: regex }]
    }).select('_id');

    filters.$or = [
      { module: regex },
      { action: regex },
      { referenceType: regex },
      { referenceId: regex },
      { message: regex }
    ];

    if (matchingUsers.length) {
      filters.$or.push({ user: { $in: matchingUsers.map((user) => user._id) } });
    }
  }

  const total = await AuditLog.countDocuments(filters);
  const items = await AuditLog.find(filters)
    .populate('user', 'name email role')
    .sort({ timestamp: -1, createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.json(buildPagedResponse({ items, total, page, limit }));
});
