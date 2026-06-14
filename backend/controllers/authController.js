import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';
import { clearAuthCookie, setAuthCookie } from '../utils/cookieUtils.js';
import {
  authenticateUser,
  buildUserResponse,
  registerCompanyWithAdmin
} from '../services/authService.js';

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required.');
  }

  const user = await authenticateUser(email, password);
  const token = generateToken(user);

  setAuthCookie(res, token);

  res.json({
    message: 'Login successful',
    token,
    user: buildUserResponse(user)
  });
});

export const registerCompany = asyncHandler(async (req, res) => {
  const {
    companyName,
    companyEmail,
    companyPhone,
    adminName,
    adminEmail,
    password,
    confirmPassword
  } = req.body;

  if (
    !companyName?.trim() ||
    !companyEmail?.trim() ||
    !adminName?.trim() ||
    !adminEmail?.trim() ||
    !password
  ) {
    res.status(400);
    throw new Error('Company and admin details are required.');
  }

  if (password !== confirmPassword) {
    res.status(400);
    throw new Error('Passwords do not match.');
  }

  const { company, user } = await registerCompanyWithAdmin({
    companyName,
    companyEmail,
    companyPhone,
    adminName,
    adminEmail,
    password
  });

  // Registration creates the tenant and first admin account, but does not log the user in.
  clearAuthCookie(res);

  res.status(201).json({
    message: 'Company registered successfully. Please sign in to continue.',
    company: {
      _id: company._id,
      name: company.name,
      email: company.email
    },
    user: buildUserResponse(user)
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({
    user: buildUserResponse(req.user)
  });
});

export const logoutUser = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logout successful' });
});
