import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { success } from '../utils/apiResponse.js';
import { requireFields } from '../utils/validation.js';
const cookieOptions = { httpOnly: true, secure: env.cookieSecure, sameSite: 'lax', maxAge: 8 * 60 * 60 * 1000, path: '/' };

export const login = asyncHandler(async (req, res) => {
  requireFields(req.body, ['email', 'password']);
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() }).select('+password');
  if (!user || !user.active || !(await user.comparePassword(req.body.password))) throw new AppError('Invalid email or password', 401);
  const token = jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  res.cookie('token', token, cookieOptions);
  return success(res, 'Signed in successfully', { user: user.toSafeObject() });
});
export const logout = (_req, res) => { res.clearCookie('token', { httpOnly: true, secure: env.cookieSecure, sameSite: 'lax', path: '/' }); return success(res, 'Signed out successfully'); };
export const me = asyncHandler(async (req, res) => success(res, 'Current user retrieved', { user: req.user.toSafeObject() }));
