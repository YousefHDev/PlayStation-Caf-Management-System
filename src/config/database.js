import mongoose from 'mongoose';
import { env } from './env.js';

let connectionPromise;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!env.mongoUri) throw new Error('MONGODB_URI is not configured');
  // Vercel functions are reused when warm. Keep one promise per runtime to avoid
  // opening a new MongoDB connection for every request.
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 })
      .then((connection) => { console.log('MongoDB connected'); return connection; })
      .catch((error) => { connectionPromise = undefined; throw error; });
  }
  return connectionPromise;
}
