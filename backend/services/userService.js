import User from '../models/User.js';
import { ROLES, USER_MANAGED_ROLE_OPTIONS } from '../utils/constants.js';
import { buildCompanyFilter, getUserCompanyId } from '../utils/tenantUtils.js';

const normalizeEmail = (email = '') => email.trim().toLowerCase();

const ensureManagedRole = (role) => {
  if (!USER_MANAGED_ROLE_OPTIONS.includes(role)) {
    throw new Error('Invalid role selected.');
  }
};

export const listCompanyUsers = async (requestUser) =>
  User.find(
    buildCompanyFilter(requestUser, {
      role: { $ne: ROLES.SUPER_ADMIN }
    })
  )
    .select('-password')
    .sort({ createdAt: -1 });

export const createCompanyUser = async (payload, requestUser) => {
  ensureManagedRole(payload.role);

  const email = normalizeEmail(payload.email);

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new Error('A user with this email already exists.');
  }

  return User.create({
    name: payload.name?.trim(),
    email,
    password: payload.password,
    role: payload.role,
    active: true,
    companyId: getUserCompanyId(requestUser)
  });
};

export const updateCompanyUser = async (userId, payload, requestUser) => {
  const user = await User.findOne(
    buildCompanyFilter(requestUser, {
      _id: userId,
      role: { $ne: ROLES.SUPER_ADMIN }
    })
  );

  if (!user) {
    throw new Error('User not found.');
  }

  if (String(user._id) === String(requestUser._id) && payload.role && payload.role !== user.role) {
    throw new Error('You cannot change your own role.');
  }

  if (payload.role) {
    ensureManagedRole(payload.role);
    user.role = payload.role;
  }

  if (payload.name?.trim()) {
    user.name = payload.name.trim();
  }

  if (payload.email?.trim()) {
    const nextEmail = normalizeEmail(payload.email);
    const emailInUse = await User.findOne({
      email: nextEmail,
      _id: { $ne: user._id }
    });

    if (emailInUse) {
      throw new Error('A user with this email already exists.');
    }

    user.email = nextEmail;
  }

  await user.save();
  return user;
};

export const setCompanyUserStatus = async (userId, active, requestUser) => {
  const user = await User.findOne(
    buildCompanyFilter(requestUser, {
      _id: userId,
      role: { $ne: ROLES.SUPER_ADMIN }
    })
  );

  if (!user) {
    throw new Error('User not found.');
  }

  if (String(user._id) === String(requestUser._id) && active === false) {
    throw new Error('You cannot deactivate your own account.');
  }

  user.active = Boolean(active);
  await user.save();
  return user;
};

export const resetCompanyUserPassword = async (userId, password, requestUser) => {
  const user = await User.findOne(
    buildCompanyFilter(requestUser, {
      _id: userId,
      role: { $ne: ROLES.SUPER_ADMIN }
    })
  );

  if (!user) {
    throw new Error('User not found.');
  }

  user.password = password;
  await user.save();
  return user;
};
