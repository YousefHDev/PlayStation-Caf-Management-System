import mongoose from 'mongoose';
const sessionSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  startTime: { type: Date, required: true, index: true },
  endTime: { type: Date },
  duration: { type: Number, default: 0, min: 0 },
  hourlyRate: { type: Number, required: true, min: 0 },
  totalCost: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active', index: true }
}, { timestamps: true });
sessionSchema.index({ room: 1, status: 1 });
sessionSchema.index({ employee: 1, startTime: -1 });
export default mongoose.model('Session', sessionSchema);
