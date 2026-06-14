const SEVEN_DAYS_IN_MS = 7 * 24 * 60 * 60 * 1000;

const parseCookieHeader = (cookieHeader = '') =>
  cookieHeader.split(';').reduce((accumulator, entry) => {
    const [name, ...rest] = entry.trim().split('=');

    if (!name) {
      return accumulator;
    }

    accumulator[name] = decodeURIComponent(rest.join('=') || '');
    return accumulator;
  }, {});

export const getAuthCookieName = () => process.env.AUTH_COOKIE_NAME || 'erp_token';

export const readAuthTokenFromRequest = (req) => {
  const cookies = parseCookieHeader(req.headers.cookie);
  return cookies[getAuthCookieName()] || null;
};

export const setAuthCookie = (res, token) => {
  res.cookie(getAuthCookieName(), token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SEVEN_DAYS_IN_MS
  });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(getAuthCookieName(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  });
};
