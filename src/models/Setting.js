import mongoose from 'mongoose';
const settingSchema = new mongoose.Schema({ key: { type: String, unique: true, required: true }, defaultHourlyRate: { type: Number, required: true, default: 30, min: 0 } }, { timestamps: true });
export default mongoose.model('Setting', settingSchema);
