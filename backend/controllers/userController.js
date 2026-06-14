import asyncHandler from '../utils/asyncHandler.js';
import {
  createCompanyUser,
  listCompanyUsers,
  resetCompanyUserPassword,
  setCompanyUserStatus,
  updateCompanyUser
} from '../services/userService.js';
import { buildUserResponse } from '../services/authService.js';

export const getUsers = asyncHandler(async (req, res) => {
  const users = await listCompanyUsers(req.user);
  res.json(users.map((user) => buildUserResponse(user)));
});

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name?.trim() || !email?.trim() || !password || !role) {
    res.status(400);
    throw new Error('Name, email, password, and role are required.');
  }

  const user = await createCompanyUser({ name, email, password, role }, req.user);
  res.status(201).json(buildUserResponse(user));
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await updateCompanyUser(req.params.id, req.body, req.user);
  res.json(buildUserResponse(user));
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  if (typeof req.body.active !== 'boolean') {
    res.status(400);
    throw new Error('Active status is required.');
  }

  const user = await setCompanyUserStatus(req.params.id, req.body.active, req.user);
  res.json(buildUserResponse(user));
});

export const resetUserPassword = asyncHandler(async (req, res) => {
  if (!req.body.password) {
    res.status(400);
    throw new Error('Password is required.');
  }

  const user = await resetCompanyUserPassword(req.params.id, req.body.password, req.user);
  res.json({
    message: `Password reset for ${user.name}.`
  });
});
