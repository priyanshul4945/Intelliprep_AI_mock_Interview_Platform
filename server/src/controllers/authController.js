import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError, requireDatabase } from '../utils/httpError.js';
import { clearAuthCookie, createAuthCookie } from '../middleware/authMiddleware.js';

const emailPattern = /^\S+@\S+\.\S+$/;

export const register = asyncHandler(async (req, res) => {
  await requireDatabase();
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32 || secret.includes('replace_this')) throw httpError(500, 'Set a private JWT_SECRET of at least 32 characters in server/.env.');
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (name.length < 2 || name.length > 80) throw httpError(400, 'Name must contain between 2 and 80 characters.');
  if (!emailPattern.test(email) || email.length > 254) throw httpError(400, 'Enter a valid email address.');
  if (password.length < 8 || password.length > 128) throw httpError(400, 'Password must contain between 8 and 128 characters.');

  const existingUser = await User.findOne({ email }).select('_id');
  if (existingUser) throw httpError(409, 'An account with this email already exists.');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash, tokenVersion: 0 });
  createAuthCookie(res, user);

  res.status(201).json({ success: true, message: 'Account created successfully.', user: user.toSafeJSON() });
});

export const login = asyncHandler(async (req, res) => {
  await requireDatabase();
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32 || secret.includes('replace_this')) throw httpError(500, 'Set a private JWT_SECRET of at least 32 characters in server/.env.');
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!emailPattern.test(email) || !password || password.length > 128) throw httpError(400, 'Enter a valid email address and password (up to 128 characters).');

  const user = await User.findOne({ email }).select('+passwordHash +tokenVersion');
  const passwordMatches = user ? await user.comparePassword(password) : false;
  if (!passwordMatches) throw httpError(401, 'Email or password is incorrect.');

  createAuthCookie(res, user);
  res.json({ success: true, message: 'Signed in successfully.', user: user.toSafeJSON() });
});

export const changePassword = asyncHandler(async (req, res) => {
  await requireDatabase();
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');
  if (!currentPassword || currentPassword.length > 128) throw httpError(400, 'Enter your current password (up to 128 characters).');
  if (newPassword.length < 8 || newPassword.length > 128) throw httpError(400, 'New password must contain between 8 and 128 characters.');
  if (currentPassword === newPassword) throw httpError(400, 'Choose a new password that is different from your current password.');

  const user = await User.findById(req.user.id).select('+passwordHash +tokenVersion');
  if (!user) throw httpError(404, 'Account not found.');
  if (!(await user.comparePassword(currentPassword))) throw httpError(401, 'Current password is incorrect.');

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();
  createAuthCookie(res, user);
  res.json({ success: true, message: 'Password changed. Other active sessions have been signed out.', user: user.toSafeJSON() });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Signed out successfully.' });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  await requireDatabase();
  const user = await User.findById(req.user.id);
  if (!user) throw httpError(404, 'Account not found.');
  res.json({ success: true, user: user.toSafeJSON() });
});
