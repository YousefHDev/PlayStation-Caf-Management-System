import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const token = req.cookies.token;
  if (!token) throw new AppError('Authentication required', 401);
  let payload; try { payload = jwt.verify(token, env.jwtSecret); } catch { throw new AppError('Your session has expired. Please sign in again.', 401); }
  const user = await User.findById(payload.id);
  if (!user || !user.active) throw new AppError('Authentication required', 401);
  req.user = user; next();
});
export const authorize = (...roles) => (req, _res, next) => { if (!roles.includes(req.user.role)) return next(new AppError('You are not authorized to perform this action', 403)); next(); };
