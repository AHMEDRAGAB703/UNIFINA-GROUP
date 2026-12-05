const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const pool = require('../database');
const config = require('../config');
const HttpError = require('../utils/httpError');
const { requireString, requireEmail } = require('../utils/validate');

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const body = req.body ?? {};
  const email = requireEmail(body);
  const password = requireString(body, 'password');

  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  const user = rows[0];

  if (!user) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const stored = user.password_hash;
  let ok;

  if (stored.startsWith('$2')) {
    // Already hashed: compare the scrambles
    ok = await bcrypt.compare(password, stored);
  } else {
    // Old plain-text account: compare directly, then upgrade it to a hash
    ok = stored === password;
    if (ok) {
      const newHash = await bcrypt.hash(password, 10);
      await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, user.id]);
    }
  }

  if (!ok) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const token = jwt.sign(
    { sub: String(user.id), role: user.role },
    config.jwt.secret,
    { algorithm: config.jwt.algorithm, expiresIn: config.jwt.expiresInSeconds }
  );

  res.json({ access_token: token, role: user.role });
});

// POST /api/auth/signup?admin_code=...
router.post('/signup', async (req, res) => {
  // Fix A: the admin code is now REQUIRED (no default fallback)
  if (req.query.admin_code !== config.adminSignupCode) {
    throw new HttpError(403, 'Invalid admin code');
  }

  const body = req.body ?? {};
  const email = requireEmail(body);
  const password = requireString(body, 'password');
  const fullName = requireString(body, 'full_name');

  // Fix B: store a hash, never the real password
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    await pool.query(
      "INSERT INTO users (email, password_hash, full_name, role) VALUES (?, ?, ?, 'hr')",
      [email, passwordHash, fullName]
    );
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new HttpError(400, 'Email already exists');
    }
    throw err;
  }

  res.json({ message: 'HR account created successfully' });
});

module.exports = router;