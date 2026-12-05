const jwt = require('jsonwebtoken');
const config = require('../config');
const HttpError = require('../utils/httpError');

function requireHr(req, res, next) {
  const header = req.headers.authorization;
  if (!header) {
    throw new HttpError(401, 'Authorization header missing');
  }

  const token = header.replace('Bearer ', '');

  let payload;
  try {
    payload = jwt.verify(token, config.jwt.secret, {
      algorithms: [config.jwt.algorithm],
    });
  } catch (err) {
    throw new HttpError(401, 'Invalid or expired token');
  }

  if (!['hr', 'admin'].includes(payload.role)) {
    throw new HttpError(403, 'HR access required');
  }

  req.user = payload; // remember who is calling for later handlers
  next();             // badge OK → continue to the real route
}

module.exports = { requireHr };