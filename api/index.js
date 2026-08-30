import app from '../src/app.js';
import { connectDatabase } from '../src/config/database.js';

// Vercel invokes this function for every /api/* request. Do not call app.listen
// here: Vercel owns the HTTP server and reuses this module for warm requests.
export default async function handler(req, res) {
  try {
    await connectDatabase();
    return app(req, res);
  } catch (error) {
    console.error('Database connection failed', error);
    return res.status(503).json({
      success: false,
      message: 'Service is temporarily unavailable',
      errors: []
    });
  }
}
