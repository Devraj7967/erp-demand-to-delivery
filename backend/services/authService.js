import Company from '../models/Company.js';
import User from '../models/User.js';
import { ROLES } from '../utils/constants.js';

export const authenticateUser = async (email, password) => {
  const user = await User.findOne({ email: email.toLowerCase().trim() }).populate('companyId');

  if (!user || !user.active) {
    throw new Error('Invalid email or password.');
  }

  if (user.role !== ROLES.SUPER_ADMIN && (!user.companyId || user.companyId.status !== 'ACTIVE')) {
    throw new Error('This company account is not active.');
  }

  const passwordMatches = await user.matchPassword(password);

  if (!passwordMatches) {
    throw new Error('Invalid email or password.');
  }

  return user;
};

export const buildUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  active: user.active,
  companyId:
    typeof user.companyId === 'object' && user.companyId?._id ? user.companyId._id : user.companyId,
  company:
    user.companyId && typeof user.companyId === 'object' && user.companyId.name
      ? {
          _id: user.companyId._id,
          name: user.companyId.name,
          email: user.companyId.email,
          phone: user.companyId.phone,
          status: user.companyId.status
        }
      : null
});

export const registerCompanyWithAdmin = async ({
  companyName,
  companyEmail,
  companyPhone,
  adminName,
  adminEmail,
  password
}) => {
  const normalizedCompanyEmail = companyEmail.trim().toLowerCase();
  const normalizedAdminEmail = adminEmail.trim().toLowerCase();

  const [existingCompany, existingUser] = await Promise.all([
    Company.findOne({ email: normalizedCompanyEmail }),
    User.findOne({ email: normalizedAdminEmail })
  ]);

  if (existingCompany) {
    throw new Error('A company with this email already exists.');
  }

  if (existingUser) {
    throw new Error('A user with this email already exists.');
  }

  const company = await Company.create({
    name: companyName.trim(),
    email: normalizedCompanyEmail,
    phone: companyPhone?.trim() || '',
    status: 'ACTIVE',
    subscriptionStatus: 'TRIAL'
  });

  const user = await User.create({
    name: adminName.trim(),
    email: normalizedAdminEmail,
    password,
    role: ROLES.COMPANY_ADMIN,
    active: true,
    companyId: company._id
  });

  await user.populate('companyId');

  return {
    company,
    user
  };
};
