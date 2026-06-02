const express = require('express');
const Doctor = require('../models/Doctor');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { validateBody } = require('../middleware/validate');
const { HttpError } = require('../utils/helpers');

const router = express.Router();

const doctorRules = [
  { field: 'first_name', required: true, type: 'string', label: 'First name' },
  { field: 'last_name', required: true, type: 'string', label: 'Last name' },
  { field: 'specialization', required: true, type: 'string' },
  { field: 'department', required: true, type: 'string' },
  { field: 'phone', required: false, type: 'string' },
  { field: 'email', required: false, type: 'email' },
];

// All routes require authentication
router.use(authenticate);

// GET /api/doctors  (all roles can list)
router.get('/', (req, res, next) => {
  try {
    const { search, department } = req.query;
    const doctors = Doctor.list({ search, department });
    res.json({ data: doctors });
  } catch (err) {
    next(err);
  }
});

// GET /api/doctors/:id
router.get('/:id', (req, res, next) => {
  try {
    const doctor = Doctor.findById(req.params.id);
    if (!doctor) throw new HttpError(404, 'Doctor not found.');
    res.json({ data: doctor });
  } catch (err) {
    next(err);
  }
});

// POST /api/doctors  [admin only]
router.post(
  '/',
  requireRole('admin'),
  validateBody(doctorRules),
  (req, res, next) => {
    try {
      const { email } = req.body;
      if (email && Doctor.findByEmail(email)) {
        throw new HttpError(409, 'A doctor with this email already exists.');
      }
      const doctor = Doctor.create(req.body);
      res.status(201).json({ data: doctor });
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/doctors/:id  [admin only]
router.put(
  '/:id',
  requireRole('admin'),
  validateBody(doctorRules),
  (req, res, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      const existing = Doctor.findById(id);
      if (!existing) throw new HttpError(404, 'Doctor not found.');

      const { email } = req.body;
      if (email && email !== existing.email) {
        const dupe = Doctor.findByEmail(email);
        if (dupe && dupe.id !== id) {
          throw new HttpError(409, 'Another doctor already uses this email.');
        }
      }

      const doctor = Doctor.update(id, req.body);
      res.json({ data: doctor });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/doctors/:id  [admin only]
router.delete('/:id', requireRole('admin'), (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const ok = Doctor.remove(id);
    if (!ok) throw new HttpError(404, 'Doctor not found.');
    res.json({ message: 'Doctor deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
