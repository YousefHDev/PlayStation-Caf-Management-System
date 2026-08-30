import Room from '../models/Room.js';
import Session from '../models/Session.js';
import AppError from '../utils/AppError.js';

const roundMoney = (number) => Math.round((number + Number.EPSILON) * 100) / 100;

export async function startSession(roomId, employeeId) {
  // The conditional update is the concurrency guard: only one request can flip available -> active.
  const room = await Room.findOneAndUpdate({ _id: roomId, status: 'available' }, { $set: { status: 'active' } }, { new: true });
  if (!room) throw new AppError('Room is unavailable or does not exist', 409);
  try {
    return await Session.create({ room: room._id, employee: employeeId, startTime: new Date(), hourlyRate: room.hourlyRate, status: 'active' });
  } catch (error) {
    await Room.findByIdAndUpdate(roomId, { $set: { status: 'available' } });
    throw error;
  }
}

export async function endSession(id) {
  const now = new Date();
  // This condition ensures a session can only be finalized once.
  const active = await Session.findOne({ _id: id, status: 'active' });
  if (!active) throw new AppError('Active session not found', 404);
  const elapsedMinutes = Math.max(0, (now.getTime() - active.startTime.getTime()) / 60000);
  const duration = roundMoney(elapsedMinutes);
  const totalCost = roundMoney(elapsedMinutes * active.hourlyRate / 60);
  const session = await Session.findOneAndUpdate({ _id: id, status: 'active' }, { $set: { endTime: now, duration, totalCost, status: 'completed' } }, { new: true });
  if (!session) throw new AppError('Session was already finalized', 409);
  await Room.findByIdAndUpdate(session.room, { $set: { status: 'available' } });
  return session;
}
