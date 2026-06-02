const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { HttpError } = require('../utils/helpers');

const router = express.Router();

const ALLOWED_ROLES = ['admin', 'clinician', 'receptionist'];

function signToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

// POST /api/auth/register
router.post(
  '/register',
  validateBody([
    { field: 'name', required: true, type: 'string' },
    { field: 'email', required: true, type: 'email' },
    {
      field: 'password',
      required: true,
      validator: (v) => (typeof v === 'string' && v.length >= 6) || 'Password must be at least 6 characters.',
    },
    { field: 'role', required: true, enum: ALLOWED_ROLES },
  ]),
  async (req, res, next) => {
    try {
      const { name, email, password, role } = req.body;

      if (User.findByEmail(email)) {
        throw new HttpError(409, 'Email already registered.');
      }

      const password_hash = await bcrypt.hash(password, 10);
      const user = User.create({ name, email, password_hash, role });
      const token = signToken(user);

      res.status(201).json({ token, user });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/login
router.post(
  '/login',
  validateBody([
    { field: 'email', required: true, type: 'email' },
    { field: 'password', required: true, type: 'string' },
  ]),
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = User.findByEmail(email);

      if (!user) {
        throw new HttpError(401, 'Invalid email or password.');
      }

      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) {
        throw new HttpError(401, 'Invalid email or password.');
      }

      const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
      };
      const token = signToken(safeUser);

      res.json({ token, user: safeUser });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/auth/me
router.get('/me', authenticate, (req, res, next) => {
  try {
    const user = User.findById(req.user.id);
    if (!user) {
      throw new HttpError(404, 'User not found.');
    }
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
