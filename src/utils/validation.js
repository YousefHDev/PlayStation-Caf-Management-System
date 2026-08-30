import AppError from './AppError.js';
export function requireFields(body, fields) { const missing = fields.filter((key) => body[key] === undefined || body[key] === null || body[key] === ''); if (missing.length) throw new AppError('Validation failed', 400, missing.map((field) => ({ field, message: 'This field is required' }))); }
export function positiveNumber(value, field) { if (!Number.isFinite(Number(value)) || Number(value) < 0) throw new AppError('Validation failed', 400, [{ field, message: 'Must be a non-negative number' }]); }
