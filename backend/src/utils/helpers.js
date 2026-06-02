/**
 * Shared utility helpers used across the backend.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ICD_RE = /^[A-TV-Z][0-9][A-Z0-9](?:\.[A-Z0-9]{1,4})?$/i;

function isValidEmail(value) {
  if (typeof value !== 'string') return false;
  return EMAIL_RE.test(value.trim());
}

function isValidIcdCode(value) {
  if (typeof value !== 'string') return false;
  return ICD_RE.test(value.trim());
}

function isValidDate(value) {
  if (typeof value !== 'string') return false;
  // Accept YYYY-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value);
  return !Number.isNaN(d.getTime());
}

function sanitizeString(value, maxLength = 255) {
  if (value === null || value === undefined) return null;
  return String(value).trim().slice(0, maxLength);
}

function pick(obj, keys) {
  const out = {};
  for (const k of keys) {
    if (obj[k] !== undefined) out[k] = obj[k];
  }
  return out;
}

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

module.exports = {
  isValidEmail,
  isValidIcdCode,
  isValidDate,
  sanitizeString,
  pick,
  HttpError,
};
