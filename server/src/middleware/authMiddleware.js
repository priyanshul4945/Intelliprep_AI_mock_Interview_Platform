import jwt from 'jsonwebtoken';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError, requireDatabase } from '../utils/httpError.js';
import User from '../models/User.js';

export function getCookieName() {
  return process.env.COOKIE_NAME || 'interviewai_token';
}

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[getCookieName()];
  if (!token) throw httpError(401, 'Please sign in to continue.');

  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32 || secret.includes('replace_this')) {
    throw httpError(500, 'Authentication is not configured. Set a private JWT_SECRET of at least 32 characters in server/.env.');
  }

  let payload;
  try {
    payload = jwt.verify(token, secret);
  } catch {
    throw httpError(401, 'Your session has expired. Please sign in again.');
  }

  await requireDatabase();
  const user = await User.findById(payload.sub).select('+tokenVersion');
  if (!user) throw httpError(401, 'Account no longer exists. Please sign in again.');
  if ((payload.ver ?? 0) !== (user.tokenVersion ?? 0)) throw httpError(401, 'Your session is no longer valid. Please sign in again.');
  req.user = { id: payload.sub };
  next();
});

export function createAuthCookie(res, user) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32 || secret.includes('replace_this')) {
    throw httpError(500, 'JWT_SECRET must be configured with at least 32 characters.');
  }

  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  const token = jwt.sign({ ver: user.tokenVersion ?? 0 }, secret, { subject: user._id.toString(), expiresIn });
  const match = /^(\d+)(s|m|h|d)$/.exec(expiresIn);
  const units = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  const maxAge = match ? Number(match[1]) * units[match[2]] : 7 * 24 * 60 * 60 * 1000;

  res.cookie(getCookieName(), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(getCookieName(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
}
