import Session from '../models/Session.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { success } from '../utils/apiResponse.js';
import { requireFields } from '../utils/validation.js';
import { startSession, endSession } from '../services/sessionService.js';
const populated = (query) => query.populate('room', 'roomNumber consoleType').populate('employee', 'name email');
export const start = asyncHandler(async (req, res) => { requireFields(req.body, ['roomId']); const forbidden = ['startTime', 'hourlyRate', 'totalCost', 'endTime', 'duration', 'status'].filter((key) => key in req.body); if (forbidden.length) throw new AppError('Session time and pricing are controlled by the server', 400, forbidden.map((field) => ({ field, message: 'Client supplied values are not allowed' }))); const session = await startSession(req.body.roomId, req.user._id); await session.populate('room', 'roomNumber consoleType'); await session.populate('employee', 'name email'); return success(res, 'Session started', { session }, 201); });
export const end = asyncHandler(async (req, res) => { const session = await endSession(req.params.id); await session.populate('room', 'roomNumber consoleType'); await session.populate('employee', 'name email'); return success(res, 'Session completed', { receipt: session }); });
export const list = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, room, employee, status, dateFrom, dateTo } = req.query;
  const filter = {}; if (room) filter.room = room; if (employee) filter.employee = employee; if (status) filter.status = status;
  if (dateFrom || dateTo) { filter.startTime = {}; if (dateFrom) filter.startTime.$gte = new Date(dateFrom); if (dateTo) { const until = new Date(dateTo); until.setHours(23, 59, 59, 999); filter.startTime.$lte = until; } }
  if (req.user.role === 'employee') filter.employee = req.user._id;
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100), safePage = Math.max(Number(page) || 1, 1);
  const [sessions, total] = await Promise.all([populated(Session.find(filter).sort({ startTime: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit)), Session.countDocuments(filter)]);
  return success(res, 'Sessions retrieved', { sessions, pagination: { page: safePage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) } });
});
