import jwt from 'jsonwebtoken';
import Company from '../models/Company.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { readAuthTokenFromRequest } from '../utils/cookieUtils.js';
import { ROLES } from '../utils/constants.js';

export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  const token = bearerToken || readAuthTokenFromRequest(req);

  if (!token) {
    res.status(401);
    throw new Error('Not authorized. Token missing.');
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    res.status(401);
    throw new Error('Not authorized. Token invalid.');
  }

  const user = await User.findById(decoded.id).select('-password').populate('companyId');

  if (!user || !user.active) {
    res.status(401);
    throw new Error('Not authorized. User is inactive or missing.');
  }

  if (user.role !== ROLES.SUPER_ADMIN) {
    const company =
      user.companyId && user.companyId._id ? user.companyId : await Company.findById(user.companyId);

    if (!company) {
      res.status(403);
      throw new Error('Your company account is unavailable.');
    }

    if (company.status !== 'ACTIVE') {
      res.status(403);
      throw new Error('Your company has been suspended. Please contact support.');
    }

    req.company = company;
  }

  req.user = user;
  next();
});

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authorized.');
  }

  if (roles.length && !roles.includes(req.user.role)) {
    res.status(403);
    throw new Error('You do not have permission to access this resource.');
  }

  next();
};
