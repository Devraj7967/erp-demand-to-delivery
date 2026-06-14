import { ROLES } from './constants.js';

export const isSuperAdmin = (user) => user?.role === ROLES.SUPER_ADMIN;

export const getUserCompanyId = (user) => {
  if (!user?.companyId) {
    return null;
  }

  return typeof user.companyId === 'object' && user.companyId._id ? user.companyId._id : user.companyId;
};

export const buildCompanyFilter = (user, filters = {}) => {
  if (isSuperAdmin(user)) {
    return filters;
  }

  return {
    ...filters,
    companyId: getUserCompanyId(user)
  };
};

export const assertCompanyAccess = (document, user, message = 'Resource not found.') => {
  if (!document) {
    const error = new Error(message);
    error.statusCode = 404;
    throw error;
  }

  if (isSuperAdmin(user)) {
    return document;
  }

  const documentCompanyId =
    typeof document.companyId === 'object' && document.companyId?._id
      ? document.companyId._id
      : document.companyId;

  if (!documentCompanyId || String(documentCompanyId) !== String(getUserCompanyId(user))) {
    const error = new Error(message);
    error.statusCode = 404;
    throw error;
  }

  return document;
};
