import jwt from 'jsonwebtoken';

const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Generates a signed JWT for the given user.
 */
export const generateToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured in environment variables');
  }

  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

/**
 * Sets an HTTP-only authentication cookie on the response.
 * 
 * For cross-origin hosting (Netlify frontend + Render backend with different domains),
 * we need: sameSite: 'none' + secure: true in production.
 * 
 * In development: sameSite: 'lax' + secure: false (HTTP is fine locally).
 */
export const setAuthCookie = (res, token) => {
  const isProduction = process.env.NODE_ENV === 'production';

  // In production with cross-origin hosting (Netlify + Render different domains):
  // - secure: true (cookie only sent over HTTPS)
  // - sameSite: 'none' (allows cross-site cookies)
  // 
  // In development: sameSite: 'lax' + secure: false works with HTTP localhost
  res.cookie('token', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: COOKIE_MAX_AGE_MS,
    path: '/',
  });
};

/**
 * Clears the HTTP-only authentication cookie on logout.
 */
export const clearAuthCookie = (res) => {
  const isProduction = process.env.NODE_ENV === 'production';

  res.clearCookie('token', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  });
};
