const HttpError = require('./httpError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The field must exist and be a non-empty text. Returns the text.
function requireString(source, field) {
  const value = source[field];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(422, `${field} is required`);
  }
  return value;
}

// Same, and it must look like an email.
function requireEmail(source, field = 'email') {
  const value = requireString(source, field);
  if (!EMAIL_RE.test(value)) {
    throw new HttpError(422, `${field} must be a valid email`);
  }
  return value;
}

// Optional whole number with a default value.
function optionalInt(value, fallback, field) {
  if (value === undefined) return fallback;
  const n = Number(value);
  if (!Number.isInteger(n)) {
    throw new HttpError(422, `${field} must be an integer`);
  }
  return n;
}

module.exports = { requireString, requireEmail, optionalInt };