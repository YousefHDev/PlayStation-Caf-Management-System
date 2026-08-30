import mongoose from 'mongoose';
const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, trim: true, unique: true, maxlength: 30 },
  consoleType: { type: String, required: true, trim: true, maxlength: 50 },
  status: { type: String, enum: ['available', 'active'], default: 'available', index: true },
  hourlyRate: { type: Number, required: true, min: 0 }
}, { timestamps: true });
export default mongoose.model('Room', roomSchema);
