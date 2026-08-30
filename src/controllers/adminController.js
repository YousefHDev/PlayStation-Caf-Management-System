import User from '../models/User.js';
import Setting from '../models/Setting.js';
import Session from '../models/Session.js';
import Room from '../models/Room.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { success } from '../utils/apiResponse.js';
import { requireFields, positiveNumber } from '../utils/validation.js';

export const listEmployees = asyncHandler(async (_req, res) => { const users = await User.find().select('-password').sort({ role: 1, name: 1 }); success(res, 'Employees retrieved', { users: users.map((user) => user.toSafeObject()) }); });
export const createEmployee = asyncHandler(async (req, res) => { requireFields(req.body, ['name', 'email', 'password']); const role = req.body.role || 'employee'; if (!['admin', 'employee'].includes(role)) throw new AppError('Invalid role', 400); const user = await User.create({ name: req.body.name, email: req.body.email, password: req.body.password, role }); success(res, 'Employee created', { user: user.toSafeObject() }, 201); });
export const getSettings = asyncHandler(async (_req, res) => { const settings = await Setting.findOneAndUpdate({ key: 'cafe' }, { $setOnInsert: { defaultHourlyRate: 30 } }, { upsert: true, new: true }); success(res, 'Settings retrieved', { settings }); });
export const updateSettings = asyncHandler(async (req, res) => { requireFields(req.body, ['defaultHourlyRate']); positiveNumber(req.body.defaultHourlyRate, 'defaultHourlyRate'); const settings = await Setting.findOneAndUpdate({ key: 'cafe' }, { defaultHourlyRate: req.body.defaultHourlyRate }, { upsert: true, new: true, runValidators: true }); success(res, 'Settings updated', { settings }); });

export async function report(period) {
  const now = new Date(); const start = new Date(now);
  if (period === 'daily') start.setHours(0, 0, 0, 0);
  if (period === 'weekly') { start.setDate(now.getDate() - ((now.getDay() + 6) % 7)); start.setHours(0, 0, 0, 0); }
  if (period === 'monthly') { start.setDate(1); start.setHours(0, 0, 0, 0); }
  const match = { status: 'completed', endTime: { $gte: start, $lte: now } };
  const [aggregate, activeRooms, availableRooms] = await Promise.all([
    Session.aggregate([{ $match: match }, { $group: { _id: null, totalRevenue: { $sum: '$totalCost' }, numberOfSessions: { $sum: 1 }, averageSessionDuration: { $avg: '$duration' } } }]),
    Room.countDocuments({ status: 'active' }), Room.countDocuments({ status: 'available' })
  ]);
  const metrics = aggregate[0] || { totalRevenue: 0, numberOfSessions: 0, averageSessionDuration: 0 };
  return { period, startDate: start, endDate: now, totalRevenue: Number(metrics.totalRevenue.toFixed(2)), numberOfSessions: metrics.numberOfSessions, activeRooms, availableRooms, averageSessionDuration: Number((metrics.averageSessionDuration || 0).toFixed(2)) };
}
export const getReport = (period) => asyncHandler(async (_req, res) => success(res, `${period} report retrieved`, { report: await report(period) }));
