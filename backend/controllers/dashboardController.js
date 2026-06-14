import asyncHandler from '../utils/asyncHandler.js';
import { getDashboardMetrics } from '../services/dashboardService.js';

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const summary = await getDashboardMetrics(req.user);
  res.json(summary);
});
